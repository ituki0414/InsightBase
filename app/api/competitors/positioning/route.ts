import { NextRequest, NextResponse } from 'next/server';
import { analyzePositioning } from '@/lib/competitor-detection/services/positioning-analyzer';

export const maxDuration = 60;

interface CompetitorInput {
  place_id: string;
  name: string;
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
  types?: string[];
  distance_m: number;
}

interface RequestBody {
  target_store: CompetitorInput;
  competitors: CompetitorInput[];
  category: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: RequestBody = await request.json();
    const { target_store, competitors, category } = body;

    // Validation
    if (!target_store || !competitors || !category) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: target_store, competitors, category' },
        { status: 400 }
      );
    }

    if (competitors.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No competitors provided' },
        { status: 400 }
      );
    }

    console.log(`\n📊 POSITIONING ANALYSIS REQUEST`);
    console.log(`  Target: ${target_store.name}`);
    console.log(`  Category: ${category}`);
    console.log(`  Competitors: ${competitors.length}`);

    // Execute positioning analysis
    const positioningAnalysis = await analyzePositioning(
      target_store,
      competitors,
      category
    );

    if (!positioningAnalysis) {
      return NextResponse.json(
        { success: false, error: 'Failed to generate positioning analysis' },
        { status: 500 }
      );
    }

    console.log(`✅ Positioning analysis complete`);
    console.log(`  - ${positioningAnalysis.competitors.length} competitors positioned`);
    console.log(`  - ${positioningAnalysis.clusters.length} clusters identified`);
    console.log(`  - ${positioningAnalysis.white_spaces.length} white spaces found`);

    return NextResponse.json({
      success: true,
      positioning_analysis: positioningAnalysis
    });

  } catch (error: any) {
    console.error('❌ Positioning analysis error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
