// app/api/analyze/improvements/route.ts - AI-Powered Improvement Action Plan
import { getCache, setCache } from '@/lib/cache/file-cache';

import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface Review {
  author_name: string;
  rating: number;
  text: string;
  time: number;
}

export async function POST(request: NextRequest) {
  try {
    const { reviews, store_name, analysis } = await request.json();

    if (!reviews || !Array.isArray(reviews) || reviews.length === 0) {
      return NextResponse.json(
        { error: 'Reviews array is required' },
        { status: 400 }
      );
    }

    // 💰 Check cache first (7 days, skip in development)
    const analysisHash = JSON.stringify(analysis?.scores || {});
    const reviewHash = JSON.stringify(reviews.map((r: Review) => ({ rating: r.rating, text: r.text?.slice(0, 50) })));
    const cacheKey = `improvements_analysis_${store_name}_${analysisHash}_${reviewHash}`;
    const isDevelopment = process.env.NODE_ENV === 'development';

    if (!isDevelopment) {
      const cached = await getCache(cacheKey);
      if (cached) {
        console.log(`✅ Cache hit for improvements analysis: "${store_name}" (API cost: ¥0)`);
        return NextResponse.json(cached);
      }
    }

    console.log(`🤖 Claude Haiku 4.5 API call for improvements analysis: "${store_name}" (API cost: ~¥1.56)`);

    // 低評価レビュー（3つ星以下）を抽出
    const negativeReviews = reviews.filter((r: Review) => r.rating <= 3);
    const negativeReviewTexts = negativeReviews
      .map((r: Review) => `- (⭐${r.rating}) ${r.text}`)
      .slice(0, 20) // 最大20件
      .join('\n');

    // 分析データから弱点を取得
    const weaknesses = analysis?.summary?.weaknesses || [];
    const scores = analysis?.scores || {};

    const prompt = `あなたは店舗経営コンサルタントのAIアシスタントです。以下の「${store_name}」のレビューデータと分析結果から、具体的で実行可能な改善施策を提案してください。

# 6評価軸スコア
${Object.entries(scores).map(([key, value]) => `- ${key}: ${value}/100`).join('\n')}

# 検出された弱点
${weaknesses.map((w: string) => `- ${w}`).join('\n')}

# 低評価レビュー（抜粋）
${negativeReviewTexts || '低評価レビューはありません'}

**重要: 必ず以下のJSON形式でのみ回答してください。説明文やマークダウンは不要です。純粋なJSONオブジェクトのみを返してください。**

優先度の高い改善施策を3-5つ提案してください:

{
  "improvement_actions": [
    {
      "title": "改善施策のタイトル（簡潔に）",
      "category": "service" | "quality" | "atmosphere" | "cleanliness" | "value" | "operations",
      "priority": "high" | "medium" | "low",
      "issue": "解決すべき課題の説明",
      "action_plan": "具体的な実行手順（箇条書き3-5項目）",
      "expected_impact": "期待される効果",
      "implementation_difficulty": "easy" | "medium" | "hard",
      "estimated_cost": "low" | "medium" | "high",
      "estimated_timeframe": "短期（1-2週間）" | "中期（1-3ヶ月）" | "長期（3ヶ月以上）",
      "kpi": "改善を測定する指標"
    }
  ],
  "quick_wins": ["すぐに実行できる簡単な改善策1", "すぐに実行できる簡単な改善策2", "すぐに実行できる簡単な改善策3"],
  "strategic_recommendations": "長期的な戦略的提言（2-3文）",
  "priority_matrix": {
    "urgent_important": ["緊急かつ重要な施策"],
    "important_not_urgent": ["重要だが緊急ではない施策"],
    "urgent_not_important": ["緊急だが重要ではない施策"]
  }
}

注意:
- 実行可能で具体的な施策を提案してください
- コスト対効果を考慮してください
- 優先順位は明確な根拠に基づいてください
- action_planは実際に実行できる具体的な手順にしてください
- レビューがない場合や分析データが少ない場合でも、一般的なベストプラクティスに基づいた改善提案を行ってください`;

    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 3000,
      temperature: 0.4,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      
    });

    const responseText = message.content.filter((block) => block.type === 'text').map((block: any) => block.text).join('');

    console.log('📝 Claude Haiku 4.5 response (first 200 chars):', responseText.substring(0, 200));

    // JSONを抽出（複数のパターンを試す）
    let improvements;

    try {
      // パターン1: マークダウンコードブロック内のJSON
      const jsonMatch = responseText.match(/```(?:json)?\n([\s\S]*?)\n```/);
      if (jsonMatch) {
        improvements = JSON.parse(jsonMatch[1]);
        console.log('✅ Parsed JSON from markdown code block');
      } else {
        // パターン2: 純粋なJSONオブジェクト
        // 最初の { から最後の } までを抽出
        const jsonStart = responseText.indexOf('{');
        const jsonEnd = responseText.lastIndexOf('}');

        if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
          const jsonStr = responseText.substring(jsonStart, jsonEnd + 1);
          improvements = JSON.parse(jsonStr);
          console.log('✅ Parsed JSON from extracted object');
        } else {
          throw new Error('No JSON object found in response');
        }
      }
    } catch (parseError) {
      console.error('❌ JSON parsing failed:', parseError);
      console.error('Response text:', responseText);

      // フォールバック: デフォルトの改善提案を返す
      improvements = {
        improvement_actions: [
          {
            title: "顧客満足度の向上",
            category: "service",
            priority: "high",
            issue: "分析データが不足しているため、詳細な改善提案を生成できませんでした",
            action_plan: "1. より多くのレビューデータを収集してください\n2. 顧客アンケートを実施してください\n3. スタッフからのフィードバックを集めてください",
            expected_impact: "データ収集により、より具体的な改善提案が可能になります",
            implementation_difficulty: "easy",
            estimated_cost: "low",
            estimated_timeframe: "短期（1-2週間）",
            kpi: "レビュー数、アンケート回答数"
          }
        ],
        quick_wins: [
          "スタッフ教育の実施",
          "店内清掃の強化",
          "顧客対応マニュアルの作成"
        ],
        strategic_recommendations: "より詳細な分析のため、定期的なレビュー収集とデータ分析を行うことをお勧めします。",
        priority_matrix: {
          urgent_important: ["データ収集体制の構築"],
          important_not_urgent: ["顧客満足度調査の実施"],
          urgent_not_important: []
        }
      };
    }

    const result = {
      success: true,
      improvements,
      metadata: {
        total_reviews: reviews.length,
        negative_reviews: negativeReviews.length,
        analyzed_at: new Date().toISOString(),
      },
    };

    // Save to cache (7 days)
    if (!isDevelopment) {
      await setCache(cacheKey, result);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Improvement analysis error:', error);
    return NextResponse.json(
      {
        error: 'Failed to generate improvement plan',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
