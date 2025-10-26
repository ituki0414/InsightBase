/**
 * GEMINI STRATEGIC PIPELINE
 *
 * Gemini 2.5 Flash's systematic 4-step competitor detection process.
 * Works for ALL store genres with AI-powered category detection.
 *
 * STEP 0: AI-powered category detection from reviews (口コミから真のジャンルを特定)
 * STEP 1: Analyze target store & define 3-tier commercial zones
 * STEP 2: Generate & execute category-specific search queries via Places API
 * STEP 3: Classify competitors with detailed reasoning
 */

import {
  runGeminiStrategicSearch,
  TargetStoreInput,
  GeminiStrategicSearchResult,
  ClassifiedCompetitor
} from './services/gemini-strategic-search';
import { enrichPlaceIds, EnrichedPlace } from './services/place-enrichment';
import { analyzeCustomerPsychology, CustomerPsychologyAnalysis } from './services/customer-psychology-analyzer';
import { analyzePositioning, PositioningAnalysisResult } from './services/positioning-analyzer';

export interface GeminiStrategicPipelineInput {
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

export interface EnrichedStrategicCompetitor extends EnrichedPlace {
  category: 'ultra_direct' | 'regional' | 'experiential';
  reasoning: string;
  zone: 'primary' | 'secondary' | 'tertiary';
  distance_m: number;
  customer_psychology?: CustomerPsychologyAnalysis;
}

export interface GeminiStrategicPipelineOutput {
  detection_strategy: 'gemini_strategic';
  target_store: {
    place_id: string;
    name: string;
    location: { lat: number; lng: number };
  };
  step0_category_detection: {
    detected_category: string;
    concept: string;
    keywords: string[];
    confidence: 'high' | 'medium' | 'low';
    reasoning: string;
  };
  step1_analysis: {
    business_model: string;
    target_customers: string;
    zones_defined: number;
  };
  step2_search: {
    queries_generated: number;
    queries_executed: number;
    candidates_found: number;
  };
  step3_classification: {
    total_classified: number;
    ultra_direct_count: number;
    regional_count: number;
    experiential_count: number;
  };
  enrichment: {
    requested: number;
    enriched: number;
    failed: number;
  };
  positioning_analysis?: PositioningAnalysisResult;
  competitors: {
    ultra_direct: EnrichedStrategicCompetitor[];
    regional: EnrichedStrategicCompetitor[];
    experiential: EnrichedStrategicCompetitor[];
  };
}

/**
 * Run Gemini Strategic Pipeline
 *
 * This pipeline replicates Gemini 2.5 Flash's systematic approach:
 * 1. Deep analysis of target store → Define commercial zones
 * 2. Generate smart queries → Execute via Places API (reliable!)
 * 3. Classify with reasoning → High-quality categorization
 */
export async function runGeminiStrategicPipeline(
  input: GeminiStrategicPipelineInput
): Promise<GeminiStrategicPipelineOutput> {
  console.log('\n' + '='.repeat(80));
  console.log('🎯 GEMINI STRATEGIC COMPETITOR DETECTION PIPELINE');
  console.log('='.repeat(80));
  console.log(`Target: ${input.name}`);
  console.log(`Category: ${input.category}`);
  console.log(`Location: ${input.formatted_address || input.location}`);
  console.log('='.repeat(80));

  const maxResults = input.maxResults || 30;

  // Get API keys
  const placesApiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (!placesApiKey) {
    throw new Error('GOOGLE_PLACES_API_KEY not configured');
  }
  if (!geminiApiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  // ========================================
  // PHASE 1: Strategic Search (3 steps)
  // ========================================
  const storeInput: TargetStoreInput = {
    place_id: input.place_id,
    name: input.name,
    formatted_address: input.formatted_address || '',
    location: input.location,
    types: input.types,
    rating: input.rating,
    user_ratings_total: input.user_ratings_total,
    price_level: input.price_level,
    category: input.category
  };

  const strategicResult = await runGeminiStrategicSearch(
    storeInput,
    geminiApiKey,
    placesApiKey,
    maxResults
  );

  // ========================================
  // PHASE 2: Enrich with full Place Details
  // ========================================
  console.log('\n📍 ENRICHMENT PHASE: Fetching full Place Details...');

  // Collect all classified competitors
  const allClassified: ClassifiedCompetitor[] = [
    ...strategicResult.step3_classification.ultra_direct,
    ...strategicResult.step3_classification.regional,
    ...strategicResult.step3_classification.experiential
  ];

  const placeIds = allClassified.map(c => c.place_id);
  console.log(`Enriching ${placeIds.length} competitors with Places API...`);

  const enrichmentResult = await enrichPlaceIds(placeIds, placesApiKey, 5, 100);

  console.log(`✅ Enrichment complete: ${enrichmentResult.enriched.length}/${placeIds.length}`);

  // ========================================
  // PHASE 3: Merge enrichment with classification
  // ========================================
  console.log('\n🔄 MERGE PHASE: Combining enrichment with Gemini classification...');

  const enrichmentMap = new Map<string, EnrichedPlace>();
  for (const place of enrichmentResult.enriched) {
    enrichmentMap.set(place.place_id, place);
  }

  const enrichedCompetitors: EnrichedStrategicCompetitor[] = [];

  for (const classified of allClassified) {
    const enriched = enrichmentMap.get(classified.place_id);
    if (enriched) {
      enrichedCompetitors.push({
        ...enriched,
        category: classified.category,
        reasoning: classified.reasoning,
        zone: classified.zone,
        distance_m: classified.distance_m
      });
    }
  }

  // ========================================
  // PHASE 4: Customer Psychology Analysis
  // ========================================
  console.log('\n🧠 PSYCHOLOGY PHASE: Analyzing customer selection motives from reviews...');
  console.log(`  Using gpt-5-nano (ultra-fast, cost-effective, no quota limits)`);

  let psychologyAnalyzed = 0;

  for (const competitor of enrichedCompetitors) {
    if (competitor.reviews && competitor.reviews.length > 0) {
      console.log(`  Analyzing ${competitor.name} (${competitor.reviews.length} reviews)...`);
      const psychology = await analyzeCustomerPsychology(competitor.name, competitor.reviews);
      competitor.customer_psychology = psychology;

      if (psychology.customer_motives.length > 0) {
        psychologyAnalyzed++;
      }
    }
  }

  console.log(`✅ Psychology analysis complete: ${psychologyAnalyzed}/${enrichedCompetitors.length} competitors analyzed`);

  // ========================================
  // PHASE 5: Positioning Analysis (ON-DEMAND ONLY)
  // ========================================
  // Positioning analysis is now executed on-demand via /api/competitors/positioning
  // This avoids rate limit issues by separating it from the main pipeline
  console.log('\n📊 Positioning analysis: Available on-demand (click "📊 ポジショニング分析" button)');
  const positioningAnalysis = null; // Will be fetched separately via API

  // Split by category
  const ultra_direct = enrichedCompetitors.filter(c => c.category === 'ultra_direct');
  const regional = enrichedCompetitors.filter(c => c.category === 'regional');
  const experiential = enrichedCompetitors.filter(c => c.category === 'experiential');

  console.log(`✅ Merged: ${enrichedCompetitors.length} competitors`);
  console.log(`   Ultra Direct: ${ultra_direct.length}`);
  console.log(`   Regional: ${regional.length}`);
  console.log(`   Experiential: ${experiential.length}`);

  // ========================================
  // FINAL OUTPUT
  // ========================================
  console.log('\n' + '='.repeat(80));
  console.log('✅ GEMINI STRATEGIC PIPELINE COMPLETE');
  console.log('='.repeat(80));
  console.log('STEP 0 - AI Category Detection:');
  console.log(`  Detected Category: "${strategicResult.step0_category_detection.category}"`);
  console.log(`  Concept: ${strategicResult.step0_category_detection.concept}`);
  console.log(`  Keywords: ${strategicResult.step0_category_detection.search_keywords.join(', ')}`);
  console.log(`  Confidence: ${strategicResult.step0_category_detection.confidence}`);
  console.log('\nSTEP 1 - Analysis & Zone Definition:');
  console.log(`  Business Model: ${strategicResult.step1_analysis.target_store.business_model}`);
  console.log(`  Zones Defined: ${strategicResult.step1_analysis.commercial_zones.length}`);
  console.log('\nSTEP 2 - Query Generation & Search Execution:');
  console.log(`  Queries Generated: ${strategicResult.step2_search.queries_generated}`);
  console.log(`  Queries Executed: ${strategicResult.step2_search.queries_executed}`);
  console.log(`  Candidates Found: ${strategicResult.step2_search.total_candidates_found}`);
  console.log('\nSTEP 3 - Classification with Reasoning:');
  console.log(`  Total Classified: ${strategicResult.summary.total_competitors}`);
  console.log(`  - Ultra Direct: ${strategicResult.summary.ultra_direct_count}`);
  console.log(`  - Regional: ${strategicResult.summary.regional_count}`);
  console.log(`  - Experiential: ${strategicResult.summary.experiential_count}`);
  console.log('\nENRICHMENT:');
  console.log(`  Enriched: ${enrichmentResult.enriched.length}/${placeIds.length}`);
  console.log('\nFINAL OUTPUT:');
  console.log(`  Total Competitors: ${enrichedCompetitors.length}`);
  console.log(`  - Ultra Direct: ${ultra_direct.length}`);
  console.log(`  - Regional: ${regional.length}`);
  console.log(`  - Experiential: ${experiential.length}`);
  console.log('='.repeat(80) + '\n');

  return {
    detection_strategy: 'gemini_strategic',
    target_store: {
      place_id: input.place_id,
      name: input.name,
      location: input.location
    },
    step0_category_detection: {
      detected_category: strategicResult.step0_category_detection.category,
      concept: strategicResult.step0_category_detection.concept,
      keywords: strategicResult.step0_category_detection.search_keywords,
      confidence: strategicResult.step0_category_detection.confidence,
      reasoning: strategicResult.step0_category_detection.reasoning
    },
    step1_analysis: {
      business_model: strategicResult.step1_analysis.target_store.business_model,
      target_customers: strategicResult.step1_analysis.target_store.target_customers,
      zones_defined: strategicResult.step1_analysis.commercial_zones.length
    },
    step2_search: {
      queries_generated: strategicResult.step2_search.queries_generated,
      queries_executed: strategicResult.step2_search.queries_executed,
      candidates_found: strategicResult.step2_search.total_candidates_found
    },
    step3_classification: {
      total_classified: strategicResult.summary.total_competitors,
      ultra_direct_count: strategicResult.summary.ultra_direct_count,
      regional_count: strategicResult.summary.regional_count,
      experiential_count: strategicResult.summary.experiential_count
    },
    enrichment: {
      requested: placeIds.length,
      enriched: enrichmentResult.enriched.length,
      failed: enrichmentResult.failed.length
    },
    positioning_analysis: positioningAnalysis || undefined,
    competitors: {
      ultra_direct,
      regional,
      experiential
    }
  };
}
