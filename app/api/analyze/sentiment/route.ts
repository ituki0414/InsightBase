// app/api/analyze/sentiment/route.ts - Individual Review Sentiment Analysis
import { getCache, setCache } from '@/lib/cache/file-cache';

import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { review_text } = await request.json();

    if (!review_text) {
      return NextResponse.json(
        { error: 'Review text is required' },
        { status: 400 }
      );
    }

    // 💰 Check cache first (7 days, skip in development)
    const cacheKey = `sentiment_analysis_${review_text}`;
    const isDevelopment = process.env.NODE_ENV === 'development';

    if (!isDevelopment) {
      const cached = await getCache(cacheKey);
      if (cached) {
        console.log(`✅ Cache hit for sentiment analysis (API cost: ¥0)`);
        return NextResponse.json(cached);
      }
    }

    console.log(`🤖 Claude Haiku 4.5 API call for sentiment analysis (API cost: ~¥0.17)`);

    // Claude Haiku 4.5でレビューの感情分析とキーワード抽出
    const prompt = `以下のレビューテキストを分析して、JSON形式で結果を返してください。

レビュー:
"""
${review_text}
"""

以下のJSON形式で返してください:
\`\`\`json
{
  "sentiment": "positive" | "neutral" | "negative",
  "sentiment_score": 0-100の数値（100が最もポジティブ）,
  "emotions": ["喜び", "満足", "失望", "怒り", "驚き"など、検出された感情のリスト],
  "keywords": {
    "positive": ["ポジティブなキーワード"],
    "negative": ["ネガティブなキーワード"],
    "neutral": ["中立的なキーワード"]
  },
  "aspects": {
    "food_quality": {"mentioned": true/false, "sentiment": "positive"/"neutral"/"negative", "phrases": ["関連フレーズ"]},
    "service": {"mentioned": true/false, "sentiment": "positive"/"neutral"/"negative", "phrases": ["関連フレーズ"]},
    "ambiance": {"mentioned": true/false, "sentiment": "positive"/"neutral"/"negative", "phrases": ["関連フレーズ"]},
    "value": {"mentioned": true/false, "sentiment": "positive"/"neutral"/"negative", "phrases": ["関連フレーズ"]},
    "cleanliness": {"mentioned": true/false, "sentiment": "positive"/"neutral"/"negative", "phrases": ["関連フレーズ"]},
    "location": {"mentioned": true/false, "sentiment": "positive"/"neutral"/"negative", "phrases": ["関連フレーズ"]}
  },
  "summary": "レビューの要約を1-2文で"
}
\`\`\`

注意:
- sentiment_scoreは客観的に評価してください
- keywordsは実際にレビューに含まれる重要な単語を抽出してください
- aspectsは言及されている項目のみmentioned: trueにしてください`;

    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1500,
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
    let sentimentAnalysis;

    if (jsonMatch) {
      sentimentAnalysis = JSON.parse(jsonMatch[1]);
    } else {
      sentimentAnalysis = JSON.parse(responseText);
    }

    const result = {
      success: true,
      analysis: sentimentAnalysis,
    };

    // Save to cache (7 days)
    if (!isDevelopment) {
      await setCache(cacheKey, result);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Sentiment analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze sentiment' },
      { status: 500 }
    );
  }
}
