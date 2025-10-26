// Blocking filters for precision (競合候補をフィルタリング)
// Implements strict filters to eliminate non-competitors

import { AccessNode, StoreAccessProfile, calculateAccessOverlap } from './access-nodes';
import { CategoryConfig } from '../config/loader';
import { isPriceBandWithinTolerance, priceToBand } from '../utils/pricing';
import { hoursJaccard, hoursToHexBitmap } from '../utils/hours';

export interface CompetitorCandidate {
  place_id: string;
  name: string;
  location: { lat: number; lng: number };
  types: string[];
  rating?: number;
  user_ratings_total?: number;
  formatted_address?: string;
  price_level?: number;
  opening_hours?: any;
  business_status?: string;
  distance_m?: number;
}

export interface BlockingResult {
  passed: CompetitorCandidate[];
  blocked: Array<{
    candidate: CompetitorCandidate;
    reason: string;
  }>;
  stats: {
    total_candidates: number;
    passed_count: number;
    blocked_by_access: number;
    blocked_by_category: number;
    blocked_by_price: number;
    blocked_by_hours: number;
    blocked_by_keywords: number;
    blocked_by_brand: number;
  };
}

export async function applyBlockingFilters(
  targetStore: {
    place_id: string;
    name: string;
    location: { lat: number; lng: number };
    types: string[];
    price_level?: number;
    opening_hours?: any;
    access_profile: StoreAccessProfile;
  },
  candidates: CompetitorCandidate[],
  candidateAccessProfiles: Map<string, StoreAccessProfile>,
  config: CategoryConfig
): Promise<BlockingResult> {
  const passed: CompetitorCandidate[] = [];
  const blocked: Array<{ candidate: CompetitorCandidate; reason: string }> = [];

  const stats = {
    total_candidates: candidates.length,
    passed_count: 0,
    blocked_by_access: 0,
    blocked_by_category: 0,
    blocked_by_price: 0,
    blocked_by_hours: 0,
    blocked_by_keywords: 0,
    blocked_by_brand: 0
  };

  // Precompute target store attributes
  const targetPriceBand = targetStore.price_level
    ? priceToBand(targetStore.price_level, config.price_band.bands)
    : null;
  const targetHoursBitmap = hoursToHexBitmap(targetStore.opening_hours?.periods);
  const targetBrandName = extractBrandName(targetStore.name);

  console.log(`\n🔍 Blocking Filters - Processing ${candidates.length} candidates`);

  for (const candidate of candidates) {
    // Skip self
    if (candidate.place_id === targetStore.place_id) {
      continue;
    }

    // Filter 1: Access overlap check
    const candidateAccessProfile = candidateAccessProfiles.get(candidate.place_id);
    if (!candidateAccessProfile) {
      blocked.push({ candidate, reason: 'No access profile' });
      continue;
    }

    const accessOverlap = calculateAccessOverlap(
      targetStore.access_profile,
      candidateAccessProfile
    );

    // Minimum access overlap threshold (0.05 = 5% overlap required)
    if (accessOverlap < 0.05) {
      blocked.push({
        candidate,
        reason: `Access overlap too low: ${(accessOverlap * 100).toFixed(1)}%`
      });
      stats.blocked_by_access++;
      continue;
    }

    // Filter 2: Category strict matching
    if (!passesCategotyFilter(candidate, config)) {
      blocked.push({
        candidate,
        reason: `Category mismatch: ${candidate.types.slice(0, 3).join(', ')}`
      });
      stats.blocked_by_category++;
      continue;
    }

    // Filter 3: Price band check (±1 tolerance)
    if (targetPriceBand !== null && candidate.price_level) {
      const candidatePriceBand = priceToBand(candidate.price_level, config.price_band.bands);

      if (!isPriceBandWithinTolerance(targetPriceBand, candidatePriceBand, 1)) {
        blocked.push({
          candidate,
          reason: `Price band too different: target=${targetPriceBand}, candidate=${candidatePriceBand}`
        });
        stats.blocked_by_price++;
        continue;
      }
    }

    // Filter 4: Hours Jaccard minimum threshold
    const candidateHoursBitmap = hoursToHexBitmap(candidate.opening_hours?.periods);
    const hoursOverlap = hoursJaccard(targetHoursBitmap, candidateHoursBitmap);

    if (hoursOverlap < config.hours_overlap_min) {
      blocked.push({
        candidate,
        reason: `Hours overlap too low: ${(hoursOverlap * 100).toFixed(1)}% (min: ${(config.hours_overlap_min * 100).toFixed(1)}%)`
      });
      stats.blocked_by_hours++;
      continue;
    }

    // Filter 5: Deny keywords
    if (containsDenyKeyword(candidate, config.deny_keywords)) {
      blocked.push({
        candidate,
        reason: `Contains deny keyword`
      });
      stats.blocked_by_keywords++;
      continue;
    }

    // Filter 6: Same brand detection (prevents self-cannibalization)
    const candidateBrandName = extractBrandName(candidate.name);
    if (targetBrandName && candidateBrandName === targetBrandName) {
      blocked.push({
        candidate,
        reason: `Same brand: ${candidateBrandName}`
      });
      stats.blocked_by_brand++;
      continue;
    }

    // Passed all filters
    passed.push(candidate);
    stats.passed_count++;
  }

  console.log(`✅ Blocking Complete:`);
  console.log(`   Total: ${stats.total_candidates}`);
  console.log(`   Passed: ${stats.passed_count} (${((stats.passed_count / stats.total_candidates) * 100).toFixed(1)}%)`);
  console.log(`   Blocked: ${blocked.length}`);
  console.log(`     - Access: ${stats.blocked_by_access}`);
  console.log(`     - Category: ${stats.blocked_by_category}`);
  console.log(`     - Price: ${stats.blocked_by_price}`);
  console.log(`     - Hours: ${stats.blocked_by_hours}`);
  console.log(`     - Keywords: ${stats.blocked_by_keywords}`);
  console.log(`     - Brand: ${stats.blocked_by_brand}`);

  return { passed, blocked, stats };
}

/**
 * Category filter: must_have OR nearby_ok subcategories
 */
function passesCategotyFilter(
  candidate: CompetitorCandidate,
  config: CategoryConfig
): boolean {
  const candidateTypes = new Set(candidate.types || []);

  // Check must_have subcategories (restaurant, bar, cafe, etc.)
  for (const mustHave of config.must_have_subcategories) {
    if (candidateTypes.has(mustHave)) {
      return true;
    }
  }

  // Check nearby_ok subcategories
  for (const nearbyOk of config.nearby_ok_subcategories) {
    if (candidateTypes.has(nearbyOk)) {
      return true;
    }
  }

  return false;
}

/**
 * Check if candidate contains any deny keywords
 */
function containsDenyKeyword(
  candidate: CompetitorCandidate,
  denyKeywords: string[]
): boolean {
  const searchText = [
    candidate.name,
    candidate.formatted_address || '',
    ...(candidate.types || [])
  ]
    .join(' ')
    .toLowerCase();

  for (const keyword of denyKeywords) {
    if (searchText.includes(keyword.toLowerCase())) {
      return true;
    }
  }

  return false;
}

/**
 * Extract brand name from store name
 * Examples:
 *   "スターバックス 渋谷店" -> "スターバックス"
 *   "McDonald's Shibuya" -> "McDonald's"
 *   "RIKRI BREWING" -> "RIKRI BREWING"
 */
function extractBrandName(name: string): string | null {
  // Remove common suffixes
  const cleaned = name
    .replace(/[\s\-_]+店$/i, '')
    .replace(/[\s\-_]+支店$/i, '')
    .replace(/[\s\-_]+(駅前|駅|本店|新宿|渋谷|池袋|銀座).*$/i, '')
    .trim();

  // If significantly shortened, return it as brand name
  if (cleaned.length < name.length * 0.7) {
    return cleaned;
  }

  return null;
}
