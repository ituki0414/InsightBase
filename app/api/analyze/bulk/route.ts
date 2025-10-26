// app/api/analyze/bulk/route.ts - Bulk Store Analysis API

import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const GOOGLE_PLACES_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;

interface StoreInput {
  place_id: string;
  custom_name?: string;
}

export async function POST(request: NextRequest) {
  try {
    const { stores } = await request.json();

    if (!stores || !Array.isArray(stores) || stores.length === 0) {
      return NextResponse.json(
        { error: 'Stores array is required' },
        { status: 400 }
      );
    }

    if (stores.length > 10) {
      return NextResponse.json(
        { error: 'Maximum 10 stores allowed per batch' },
        { status: 400 }
      );
    }

    const results = [];
    const errors = [];

    // 各店舗を順次分析
    for (const store of stores) {
      try {
        // 1. Google Places APIで店舗詳細を取得
        const detailsResponse = await fetch(
          `https://maps.googleapis.com/maps/api/place/details/json?place_id=${store.place_id}&fields=name,formatted_address,rating,user_ratings_total,reviews&reviews_sort=most_relevant&key=${GOOGLE_PLACES_API_KEY}&language=ja`
        );

        if (!detailsResponse.ok) {
          throw new Error('Failed to fetch place details');
        }

        const detailsData = await detailsResponse.json();
        const place = detailsData.result;

        if (!place.reviews || place.reviews.length === 0) {
          errors.push({
            place_id: store.place_id,
            name: store.custom_name || 'Unknown',
            error: 'No reviews found',
          });
          continue;
        }

        // 2. レビューを分析
        const reviewTexts = place.reviews
          .map((r: any) => `- ⭐${r.rating}: ${r.text}`)
          .slice(0, 10)
          .join('\n');

        const analysisPrompt = `以下のレビューを6つの評価軸で分析してください。

店舗名: ${place.name}
平均評価: ${place.rating}
レビュー数: ${place.user_ratings_total}

レビュー（抜粋）:
${reviewTexts}

以下のJSON形式で返してください:
\`\`\`json
{
  "scores": {
    "taste_quality": 0-100の数値,
    "service": 0-100の数値,
    "atmosphere": 0-100の数値,
    "cleanliness": 0-100の数値,
    "value_for_money": 0-100の数値,
    "location_accessibility": 0-100の数値
  },
  "summary": {
    "overall_impression": "全体的な印象（2-3文）",
    "strengths": ["強み1", "強み2", "強み3"],
    "weaknesses": ["弱み1", "弱み2"]
  },
  "keywords": [
    {"word": "キーワード1", "count": 頻度},
    {"word": "キーワード2", "count": 頻度}
  ],
  "average_rating": ${place.rating},
  "review_count": ${place.user_ratings_total}
}
\`\`\``;

        const message = await anthropic.messages.create({
          model: 'claude-3-7-sonnet-20250219',
          max_tokens: 2000,
          temperature: 0.3,
          messages: [{ role: 'user', content: analysisPrompt }],
        });

        const responseText = message.content
          .filter((block) => block.type === 'text')
          .map((block: any) => block.text)
          .join('');

        const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
        const analysis = jsonMatch ? JSON.parse(jsonMatch[1]) : JSON.parse(responseText);

        // 結果を追加
        results.push({
          place_id: store.place_id,
          custom_name: store.custom_name,
          name: place.name,
          address: place.formatted_address,
          rating: place.rating,
          ratings_total: place.user_ratings_total,
          analysis,
          analyzed_at: new Date().toISOString(),
        });

        // APIレート制限対策（各リクエスト間に1秒待機）
        await new Promise((resolve) => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Error analyzing store ${store.place_id}:`, error);
        errors.push({
          place_id: store.place_id,
          name: store.custom_name || 'Unknown',
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    // 比較分析を生成
    let comparison = null;
    if (results.length >= 2) {
      const comparisonPrompt = `以下の${results.length}店舗の分析結果を比較してください。

${results.map((r, i) => `
【店舗${i + 1}】${r.name}
- 総合評価: ${r.rating}⭐ (${r.ratings_total}件)
- 味・品質: ${r.analysis.scores.taste_quality}
- サービス: ${r.analysis.scores.service}
- 雰囲気: ${r.analysis.scores.atmosphere}
- 清潔さ: ${r.analysis.scores.cleanliness}
- コスパ: ${r.analysis.scores.value_for_money}
- 立地: ${r.analysis.scores.location_accessibility}
`).join('\n')}

以下のJSON形式で返してください:
\`\`\`json
{
  "top_performer": "最も評価が高い店舗名",
  "key_differentiators": ["店舗間の主な差別化要因1", "店舗間の主な差別化要因2"],
  "best_practices": ["トップパフォーマーのベストプラクティス1", "ベストプラクティス2"],
  "improvement_opportunities": ["業界全体の改善機会1", "改善機会2"],
  "market_insights": "市場全体のインサイト（2-3文）"
}
\`\`\``;

      const compMessage = await anthropic.messages.create({
        model: 'claude-3-7-sonnet-20250219',
        max_tokens: 1500,
        temperature: 0.4,
        messages: [{ role: 'user', content: comparisonPrompt }],
      });

      const compText = compMessage.content
        .filter((block) => block.type === 'text')
        .map((block: any) => block.text)
        .join('');

      const compMatch = compText.match(/```json\n([\s\S]*?)\n```/);
      comparison = compMatch ? JSON.parse(compMatch[1]) : JSON.parse(compText);
    }

    return NextResponse.json({
      success: true,
      results,
      errors,
      comparison,
      metadata: {
        total_requested: stores.length,
        successful: results.length,
        failed: errors.length,
        analyzed_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Bulk analysis error:', error);
    return NextResponse.json(
      {
        error: 'Failed to perform bulk analysis',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
