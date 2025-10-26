// 3-way competitor classification: direct / regional / experiential
// Based on access patterns and distance characteristics

import { RankedCompetitor } from './ranking';
import { StoreAccessProfile } from './access-nodes';
import { distanceToWalkMinutes } from '../utils/distance';

export type CompetitionClass = 'direct' | 'regional' | 'experiential';

export interface ClassifiedCompetitor extends RankedCompetitor {
  competition_class: CompetitionClass;
  classification_reason: string;
}

export interface ClassificationResult {
  direct: ClassifiedCompetitor[]; // Same station, 5-10 min walk
  regional: ClassifiedCompetitor[]; // Nearby stations, 10-20 min
  experiential: ClassifiedCompetitor[]; // Destination stores, >20 min or special
  stats: {
    total: number;
    direct_count: number;
    regional_count: number;
    experiential_count: number;
  };
}

export function classifyCompetitors(
  targetStore: {
    place_id: string;
    name: string;
    location: { lat: number; lng: number };
    access_profile: StoreAccessProfile;
  },
  rankedCompetitors: RankedCompetitor[],
  candidateAccessProfiles: Map<string, StoreAccessProfile>,
  geminiAnalysis?: Array<{ place_id: string; category: 'ultra_direct' | 'regional' | 'experiential'; reasoning: string }>
): ClassificationResult {
  console.log(`\n🎯 Classifying ${rankedCompetitors.length} competitors...`);

  // Create Gemini analysis lookup map
  const geminiMap = new Map<string, { category: string; reasoning: string }>();
  if (geminiAnalysis) {
    for (const item of geminiAnalysis) {
      geminiMap.set(item.place_id, { category: item.category, reasoning: item.reasoning });
    }
    console.log(`🤖 Using Gemini analysis for ${geminiMap.size} competitors`);
  }

  const direct: ClassifiedCompetitor[] = [];
  const regional: ClassifiedCompetitor[] = [];
  const experiential: ClassifiedCompetitor[] = [];

  // Extract target's primary access nodes (top 80%)
  const targetPrimaryNodes = new Set(
    targetStore.access_profile.primary_nodes.map(pn => pn.node.node_id)
  );

  for (const competitor of rankedCompetitors) {
    const candidateProfile = candidateAccessProfiles.get(competitor.place_id);
    if (!candidateProfile) continue;

    // Check if Gemini analysis is available for this competitor
    const geminiResult = geminiMap.get(competitor.place_id);

    if (geminiResult) {
      // Use Gemini's classification
      const categoryMap: Record<string, CompetitionClass> = {
        'ultra_direct': 'direct',
        'regional': 'regional',
        'experiential': 'experiential'
      };

      const competitionClass = categoryMap[geminiResult.category] || 'regional';
      const reason = `🤖 Gemini分析: ${geminiResult.reasoning}`;

      const classified = {
        ...competitor,
        competition_class: competitionClass,
        classification_reason: reason
      };

      if (competitionClass === 'direct') {
        direct.push(classified);
      } else if (competitionClass === 'regional') {
        regional.push(classified);
      } else {
        experiential.push(classified);
      }
      continue; // Skip rule-based classification
    }

    // Fallback to rule-based classification
    // Check shared access nodes
    const candidatePrimaryNodes = new Set(
      candidateProfile.primary_nodes.map(pn => pn.node.node_id)
    );

    const sharedNodes = [...targetPrimaryNodes].filter(nodeId =>
      candidatePrimaryNodes.has(nodeId)
    );
    const sharedNodeRatio = sharedNodes.length / Math.max(targetPrimaryNodes.size, 1);

    // Calculate walk time from target store
    const walkMinutes = distanceToWalkMinutes(competitor.distance_m || 0);

    // Classification logic
    let competitionClass: CompetitionClass;
    let reason: string;

    // Direct competitors: Same primary station + close walk
    if (sharedNodeRatio >= 0.5 && walkMinutes <= 12) {
      competitionClass = 'direct';
      reason = `同じ主要駅 (${sharedNodes.length}駅共通) + 徒歩${Math.round(walkMinutes)}分`;
      direct.push({
        ...competitor,
        competition_class: competitionClass,
        classification_reason: reason
      });
    }
    // Regional competitors: Nearby stations or medium walk
    else if (
      (sharedNodeRatio >= 0.2 && walkMinutes <= 20) ||
      (sharedNodeRatio < 0.2 && walkMinutes <= 15)
    ) {
      competitionClass = 'regional';
      reason = `近隣エリア (${sharedNodes.length}駅共通) + 徒歩${Math.round(walkMinutes)}分`;
      regional.push({
        ...competitor,
        competition_class: competitionClass,
        classification_reason: reason
      });
    }
    // Experiential competitors: Destination stores or high reputation
    else {
      competitionClass = 'experiential';

      // Check if it's a destination store (high rating + many reviews)
      const isDestination =
        (competitor.rating || 0) >= 4.5 && (competitor.user_ratings_total || 0) >= 500;

      if (isDestination) {
        reason = `目的地型店舗 (★${competitor.rating?.toFixed(1)} ${competitor.user_ratings_total}件)`;
      } else {
        reason = `遠方エリア (徒歩${Math.round(walkMinutes)}分)`;
      }

      experiential.push({
        ...competitor,
        competition_class: competitionClass,
        classification_reason: reason
      });
    }
  }

  console.log(`✅ Classification Complete:`);
  console.log(`   Direct: ${direct.length} (同じ駅圏内)`);
  console.log(`   Regional: ${regional.length} (近隣エリア)`);
  console.log(`   Experiential: ${experiential.length} (目的地型)`);

  console.log(`\nTop Direct Competitors:`);
  direct.slice(0, 3).forEach((c, i) => {
    console.log(`   ${i + 1}. ${c.name} - ${c.classification_reason}`);
  });

  console.log(`\nTop Regional Competitors:`);
  regional.slice(0, 3).forEach((c, i) => {
    console.log(`   ${i + 1}. ${c.name} - ${c.classification_reason}`);
  });

  return {
    direct,
    regional,
    experiential,
    stats: {
      total: rankedCompetitors.length,
      direct_count: direct.length,
      regional_count: regional.length,
      experiential_count: experiential.length
    }
  };
}
