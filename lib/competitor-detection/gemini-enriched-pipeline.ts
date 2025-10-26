/**
 * GEMINI + ENRICHMENT PIPELINE (4-Step Process)
 *
 * STEP 1: Get target store details from Places API
 * STEP 2: Share details with Gemini 2.5 Flash → List up 20-30 competitors
 * STEP 3: Enrich competitor Place IDs with Places API details
 * STEP 4: Return high-resolution competitor data
 */

import { listupCompetitorsWithGemini, GeminiCompetitorCandidate } from './services/gemini-listup';
import { enrichPlaceIds, EnrichedPlace } from './services/place-enrichment';

export interface GeminiEnrichedPipelineInput {
  place_id: string;
  name: string;
  location: { lat: number; lng: number };
  types?: string[];
  formatted_address?: string;
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
  category: string;
  maxResults?: number;
}

export interface EnrichedCompetitor extends EnrichedPlace {
  category: 'ultra_direct' | 'regional' | 'experiential';
  reasoning: string;
  distance_m?: number;
}

export interface GeminiEnrichedPipelineOutput {
  detection_strategy: 'gemini_enriched';
  target_store: {
    place_id: string;
    name: string;
    location: { lat: number; lng: number };
  };
  gemini_listup: {
    total_candidates: number;
    ultra_direct_count: number;
    regional_count: number;
    experiential_count: number;
  };
  enrichment: {
    requested: number;
    enriched: number;
    failed: number;
  };
  competitors: {
    ultra_direct: EnrichedCompetitor[];
    regional: EnrichedCompetitor[];
    experiential: EnrichedCompetitor[];
  };
}

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
function calculateDistance(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (from.lat * Math.PI) / 180;
  const φ2 = (to.lat * Math.PI) / 180;
  const Δφ = ((to.lat - from.lat) * Math.PI) / 180;
  const Δλ = ((to.lng - from.lng) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

/**
 * Run Gemini + Enrichment Pipeline
 */
export async function runGeminiEnrichedPipeline(
  input: GeminiEnrichedPipelineInput
): Promise<GeminiEnrichedPipelineOutput> {
  console.log('\n' + '='.repeat(80));
  console.log('🤖 GEMINI + ENRICHMENT COMPETITOR DETECTION PIPELINE');
  console.log('='.repeat(80));
  console.log(`Target: ${input.name}`);
  console.log(`Category: ${input.category}`);
  console.log(`Location: ${input.formatted_address || input.location}`);
  console.log('='.repeat(80));

  const maxResults = input.maxResults || 30;

  // Get API key
  const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    throw new Error('GOOGLE_PLACES_API_KEY not configured');
  }

  // ========================================
  // STEP 1: Target store details (already provided by caller)
  // ========================================
  console.log('\n✅ STEP 1: Target store details received from caller');

  // ========================================
  // STEP 2: Gemini list-up competitors
  // ========================================
  console.log('\n🤖 STEP 2: Listing up competitors with Gemini 2.5 Flash...');

  const geminiResponse = await listupCompetitorsWithGemini({
    place_id: input.place_id,
    name: input.name,
    formatted_address: input.formatted_address || '',
    location: input.location,
    types: input.types,
    rating: input.rating,
    user_ratings_total: input.user_ratings_total,
    price_level: input.price_level,
    category: input.category
  });

  console.log(`✅ Gemini list-up complete: ${geminiResponse.candidates.length} candidates`);

  // Limit to maxResults
  const limitedCandidates = geminiResponse.candidates.slice(0, maxResults);
  console.log(`📊 Limited to ${limitedCandidates.length} candidates for enrichment`);

  // ========================================
  // STEP 3: Enrich Place IDs with details
  // ========================================
  console.log('\n📍 STEP 3: Enriching Place IDs with Places API...');

  const placeIds = limitedCandidates.map(c => c.place_id);
  const enrichmentResult = await enrichPlaceIds(placeIds, apiKey, 5, 100);

  console.log(`✅ Enrichment complete: ${enrichmentResult.enriched.length}/${placeIds.length} places`);

  // ========================================
  // STEP 4: Merge Gemini categorization with enriched data
  // ========================================
  console.log('\n🔄 STEP 4: Merging Gemini categories with enriched data...');

  // Create lookup map for Gemini data
  const geminiMap = new Map<string, GeminiCompetitorCandidate>();
  for (const candidate of limitedCandidates) {
    geminiMap.set(candidate.place_id, candidate);
  }

  // Merge data
  const enrichedCompetitors: EnrichedCompetitor[] = enrichmentResult.enriched.map(place => {
    const geminiData = geminiMap.get(place.place_id);
    if (!geminiData) {
      throw new Error(`Missing Gemini data for ${place.place_id}`);
    }

    const distance = calculateDistance(input.location, place.location);

    return {
      ...place,
      category: geminiData.category,
      reasoning: geminiData.reasoning,
      distance_m: Math.round(distance)
    };
  });

  // Categorize
  const ultraDirect = enrichedCompetitors.filter(c => c.category === 'ultra_direct');
  const regional = enrichedCompetitors.filter(c => c.category === 'regional');
  const experiential = enrichedCompetitors.filter(c => c.category === 'experiential');

  console.log(`✅ Merged: ${enrichedCompetitors.length} competitors`);
  console.log(`   Ultra Direct: ${ultraDirect.length}`);
  console.log(`   Regional: ${regional.length}`);
  console.log(`   Experiential: ${experiential.length}`);

  // ========================================
  // FINAL OUTPUT
  // ========================================
  console.log('\n' + '='.repeat(80));
  console.log('✅ GEMINI + ENRICHMENT PIPELINE COMPLETE');
  console.log('='.repeat(80));
  console.log(`Gemini list-up: ${geminiResponse.candidates.length} candidates`);
  console.log(`Enriched: ${enrichmentResult.enriched.length}/${placeIds.length}`);
  console.log(`Final competitors: ${enrichedCompetitors.length}`);
  console.log(`  - Ultra Direct: ${ultraDirect.length}`);
  console.log(`  - Regional: ${regional.length}`);
  console.log(`  - Experiential: ${experiential.length}`);
  console.log('='.repeat(80) + '\n');

  return {
    detection_strategy: 'gemini_enriched',
    target_store: {
      place_id: input.place_id,
      name: input.name,
      location: input.location
    },
    gemini_listup: {
      total_candidates: geminiResponse.candidates.length,
      ultra_direct_count: geminiResponse.candidates.filter(c => c.category === 'ultra_direct').length,
      regional_count: geminiResponse.candidates.filter(c => c.category === 'regional').length,
      experiential_count: geminiResponse.candidates.filter(c => c.category === 'experiential').length
    },
    enrichment: {
      requested: placeIds.length,
      enriched: enrichmentResult.enriched.length,
      failed: enrichmentResult.failed.length
    },
    competitors: {
      ultra_direct: ultraDirect,
      regional: regional,
      experiential: experiential
    }
  };
}
