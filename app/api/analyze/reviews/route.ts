import { NextRequest, NextResponse } from 'next/server';
import { getCache, setCache } from '@/lib/cache/file-cache';
import Anthropic from '@anthropic-ai/sdk';

/**
 * レビュー分析API
 * Claude APIを使用してレビューを6評価軸で分析・スコアリング
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { reviews, store_name } = body;

    if (!reviews || !Array.isArray(reviews) || reviews.length === 0) {
      return NextResponse.json(
        { error: 'Reviews array is required and must not be empty' },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Anthropic API key not configured' },
        { status: 500 }
      );
    }

    // 💰 Check cache first (7 days, skip in development)
    const reviewHash = JSON.stringify(reviews.map((r: any) => ({ rating: r.rating, text: r.text })));
    const cacheKey = `review_analysis_${store_name}_${reviewHash}`;
    const isDevelopment = process.env.NODE_ENV === 'development';

    if (!isDevelopment) {
      const cached = await getCache(cacheKey);
      if (cached) {
        console.log(`✅ Cache hit for review analysis: "${store_name}" (API cost: ¥0)`);
        return NextResponse.json(cached);
      }
    }

    console.log(`🤖 Claude Haiku 4.5 API call for review analysis: "${store_name}" (API cost: ~¥0.84)`);

    // Claude Haiku 4.5 APIクライアント初期化
    const anthropic = new Anthropic({
      apiKey: apiKey,
    });

    // レビューテキストを結合
    const reviewTexts = reviews
      .map((review: any, index: number) => {
        return `【レビュー${index + 1}】
評価: ${review.rating || 'N/A'}/5
投稿者: ${review.author_name || '匿名'}
投稿日: ${review.relative_time_description || 'N/A'}
内容: ${review.text || ''}
---`;
      })
      .join('\n\n');

    // Claude APIに送信するプロンプト
    const prompt = `あなたはレストラン・店舗のレビュー分析の専門家です。
以下の店舗「${store_name || '対象店舗'}」のレビューを分析し、6つの評価軸でスコアリングしてください。

# レビュー内容
${reviewTexts}

# 分析タスク
上記のレビューを以下の6つの評価軸で分析し、それぞれ0〜100点でスコアリングしてください:

1. **味・品質 (taste_quality)**: 料理の味、食材の質、メニューの魅力
2. **サービス (service)**: 接客態度、オーダー対応、スタッフの親切さ
3. **雰囲気 (atmosphere)**: 店内の装飾、音楽、落ち着き具合、居心地
4. **清潔さ (cleanliness)**: 店内の清掃状態、トイレの清潔さ、テーブル・食器の清潔感
5. **コスパ (value_for_money)**: 価格に対する満足度、量と質のバランス
6. **立地・アクセス (location_accessibility)**: 駅からの距離、駐車場、見つけやすさ

# 出力形式
必ず以下のJSON形式で返答してください。スコアは整数で0〜100の範囲です:

\`\`\`json
{
  "scores": {
    "taste_quality": 85,
    "service": 78,
    "atmosphere": 82,
    "cleanliness": 90,
    "value_for_money": 75,
    "location_accessibility": 80
  },
  "summary": {
    "strengths": ["最も高評価な点を3つ箇条書き"],
    "weaknesses": ["改善点を3つ箇条書き"],
    "overall_impression": "全体的な印象を2-3文で"
  },
  "review_count": ${reviews.length},
  "average_rating": ${reviews.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) / reviews.length}
}
\`\`\`

注意:
- レビューに言及されていない評価軸は、平均的な60点を基準としてください
- ポジティブな表現が多い軸は高得点、ネガティブな表現が多い軸は低得点にしてください
- 数値は必ず整数で返してください`;

    // GPT-5 mini APIを呼び出し
    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 2000,
      temperature: 0.3,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      
    });

    const responseText = message.content.filter((block) => block.type === 'text').map((block: any) => block.text).join('');

    // JSONを抽出
    const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
    let analysisResult;

    if (jsonMatch) {
      analysisResult = JSON.parse(jsonMatch[1]);
    } else {
      // JSONブロックがない場合、全体をパース試行
      analysisResult = JSON.parse(responseText);
    }

    const result = {
      success: true,
      analysis: analysisResult,
      raw_response: responseText,
      metadata: {
        model: 'claude-haiku-4-5-20251001',
        tokens_used: message.usage,
        analyzed_at: new Date().toISOString(),
      },
    };

    // Save to cache (7 days)
    if (!isDevelopment) {
      await setCache(cacheKey, result);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Review analysis error:', error);
    return NextResponse.json(
      {
        error: 'Failed to analyze reviews',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
