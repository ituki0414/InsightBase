// Weighted ranking system for competitor prioritization
// Explainable scoring with configurable weights per industry

import { StoreAccessProfile, calculateAccessOverlap } from './access-nodes';
import { CategoryConfig } from '../config/loader';
import { hoursJaccard, hoursToHexBitmap } from '../utils/hours';
import { priceToBand } from '../utils/pricing';
import { wilsonAdjustedPopularity } from '../utils/wilson';
import { CompetitorCandidate } from './blocking';

export interface RankedCompetitor extends CompetitorCandidate {
  rank: number;
  total_score: number;
  feature_scores: {
    iso_overlap: number; // Access node overlap (0-1)
    topic_similarity: number; // Category/type similarity (0-1)
    price_distance: number; // Price band closeness (0-1, inverted)
    hours_overlap: number; // Hours Jaccard (0-1)
    pop_adj: number; // Wilson-adjusted popularity (0-1)
    brand_cannibal: number; // Penalty for same brand (0 or negative)
  };
  reason_badges: string[]; // Explanation badges: 🗺 🏷 🕘 💰 💬
}

export interface RankingResult {
  ranked: RankedCompetitor[];
  stats: {
    total_candidates: number;
    average_score: number;
    median_score: number;
    top_feature: string;
  };
}

export function rankCompetitors(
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
): RankingResult {
  console.log(`\n📊 Ranking ${candidates.length} competitors...`);

  // Precompute target attributes
  const targetPriceBand = targetStore.price_level
    ? priceToBand(targetStore.price_level, config.price_band.bands)
    : null;
  const targetHoursBitmap = hoursToHexBitmap(targetStore.opening_hours?.periods);
  const targetTypesSet = new Set(targetStore.types || []);

  const rankedCandidates: RankedCompetitor[] = [];

  for (const candidate of candidates) {
    const candidateAccessProfile = candidateAccessProfiles.get(candidate.place_id);
    if (!candidateAccessProfile) continue;

    // Feature 1: Access node overlap (iso_overlap)
    const isoOverlap = calculateAccessOverlap(
      targetStore.access_profile,
      candidateAccessProfile
    );

    // Feature 2: Topic/category similarity (topic_similarity)
    const candidateTypesSet = new Set(candidate.types || []);
    const typeIntersection = [...targetTypesSet].filter(t => candidateTypesSet.has(t)).length;
    const typeUnion = new Set([...targetTypesSet, ...candidateTypesSet]).size;
    const topicSimilarity = typeUnion > 0 ? typeIntersection / typeUnion : 0.0;

    // Feature 3: Price distance (inverted - closer is better)
    let priceDistance = 1.0; // Default: no penalty
    if (targetPriceBand !== null && candidate.price_level) {
      const candidatePriceBand = priceToBand(candidate.price_level, config.price_band.bands);
      const bandDiff = Math.abs(targetPriceBand - candidatePriceBand);
      priceDistance = Math.max(0, 1.0 - bandDiff / config.price_band.bands.length);
    }

    // Feature 4: Hours overlap (hours_overlap)
    const candidateHoursBitmap = hoursToHexBitmap(candidate.opening_hours?.periods);
    const hoursOverlap = hoursJaccard(targetHoursBitmap, candidateHoursBitmap);

    // Feature 5: Popularity adjustment (Wilson score)
    const popAdj = wilsonAdjustedPopularity(candidate.rating, candidate.user_ratings_total);

    // Feature 6: Brand cannibalization penalty
    const brandCannibal = 0; // Already filtered in blocking, so this is 0

    // Calculate weighted total score
    const weights = config.signals_weight;
    const totalScore =
      isoOverlap * weights.iso_overlap +
      topicSimilarity * weights.topic_similarity +
      priceDistance * weights.price_distance +
      hoursOverlap * weights.hours_overlap +
      popAdj * weights.pop_adj +
      brandCannibal * weights.brand_cannibal;

    // Generate reason badges
    const reasonBadges: string[] = [];
    if (isoOverlap > 0.3) reasonBadges.push('🗺 アクセス重複');
    if (topicSimilarity > 0.5) reasonBadges.push('🏷 カテゴリ類似');
    if (hoursOverlap > 0.7) reasonBadges.push('🕘 営業時間重複');
    if (priceDistance > 0.8) reasonBadges.push('💰 価格帯近い');
    if (popAdj > 0.7) reasonBadges.push('💬 高評価店');

    rankedCandidates.push({
      ...candidate,
      rank: 0, // Will be set after sorting
      total_score: totalScore,
      feature_scores: {
        iso_overlap: isoOverlap,
        topic_similarity: topicSimilarity,
        price_distance: priceDistance,
        hours_overlap: hoursOverlap,
        pop_adj: popAdj,
        brand_cannibal: brandCannibal
      },
      reason_badges: reasonBadges
    });
  }

  // Sort by total score descending
  rankedCandidates.sort((a, b) => b.total_score - a.total_score);

  // Assign ranks
  rankedCandidates.forEach((c, idx) => {
    c.rank = idx + 1;
  });

  // Calculate stats
  const scores = rankedCandidates.map(c => c.total_score);
  const averageScore = scores.reduce((sum, s) => sum + s, 0) / scores.length;
  const medianScore = scores.sort((a, b) => a - b)[Math.floor(scores.length / 2)] || 0;

  // Find top feature by average contribution
  const weights = config.signals_weight;
  const featureContributions = {
    iso_overlap: 0,
    topic_similarity: 0,
    price_distance: 0,
    hours_overlap: 0,
    pop_adj: 0
  };

  for (const candidate of rankedCandidates) {
    featureContributions.iso_overlap += candidate.feature_scores.iso_overlap * weights.iso_overlap;
    featureContributions.topic_similarity +=
      candidate.feature_scores.topic_similarity * weights.topic_similarity;
    featureContributions.price_distance +=
      candidate.feature_scores.price_distance * weights.price_distance;
    featureContributions.hours_overlap +=
      candidate.feature_scores.hours_overlap * weights.hours_overlap;
    featureContributions.pop_adj += candidate.feature_scores.pop_adj * weights.pop_adj;
  }

  const topFeature = Object.entries(featureContributions).sort((a, b) => b[1] - a[1])[0][0];

  console.log(`✅ Ranking Complete:`);
  console.log(`   Average Score: ${averageScore.toFixed(3)}`);
  console.log(`   Median Score: ${medianScore.toFixed(3)}`);
  console.log(`   Top Feature: ${topFeature}`);

  console.log(`\nTop 5 Competitors:`);
  rankedCandidates.slice(0, 5).forEach(c => {
    console.log(`   ${c.rank}. ${c.name} (Score: ${c.total_score.toFixed(3)})`);
    console.log(`      ${c.reason_badges.join(' ')}`);
  });

  return {
    ranked: rankedCandidates,
    stats: {
      total_candidates: rankedCandidates.length,
      average_score: averageScore,
      median_score: medianScore,
      top_feature: topFeature
    }
  };
}
