// app/api/analyze/timeseries/route.ts - Time Series Analysis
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
  relative_time_description?: string;
}

interface TimeSeriesDataPoint {
  date: string;
  month: string;
  year: number;
  review_count: number;
  average_rating: number;
  sentiment_score: number;
  reviews: Review[];
}

export async function POST(request: NextRequest) {
  try {
    const { reviews, store_name } = await request.json();

    if (!reviews || !Array.isArray(reviews) || reviews.length === 0) {
      return NextResponse.json(
        { error: 'Reviews array is required' },
        { status: 400 }
      );
    }

    // 💰 Check cache first (7 days, skip in development)
    const reviewHash = JSON.stringify(reviews.map((r: Review) => r.time));
    const cacheKey = `timeseries_analysis_${store_name}_${reviewHash}`;
    const isDevelopment = process.env.NODE_ENV === 'development';

    if (!isDevelopment) {
      const cached = await getCache(cacheKey);
      if (cached) {
        console.log(`✅ Cache hit for timeseries analysis: "${store_name}" (API cost: ¥0)`);
        return NextResponse.json(cached);
      }
    }

    console.log(`🤖 Claude Haiku 4.5 API call for timeseries analysis: "${store_name}" (API cost: ~¥1.20)`);

    // レビューを時系列でグループ化
    const timeSeriesMap = new Map<string, TimeSeriesDataPoint>();

    reviews.forEach((review: Review) => {
      const date = new Date(review.time * 1000);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      if (!timeSeriesMap.has(monthKey)) {
        timeSeriesMap.set(monthKey, {
          date: monthKey,
          month: date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long' }),
          year: date.getFullYear(),
          review_count: 0,
          average_rating: 0,
          sentiment_score: 0,
          reviews: [],
        });
      }

      const dataPoint = timeSeriesMap.get(monthKey)!;
      dataPoint.reviews.push(review);
      dataPoint.review_count++;
    });

    // 各月の平均評価を計算
    const timeSeriesData = Array.from(timeSeriesMap.values())
      .map(dataPoint => ({
        ...dataPoint,
        average_rating: dataPoint.reviews.reduce((sum, r) => sum + r.rating, 0) / dataPoint.review_count,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // 最近6ヶ月のデータのみ取得（データが多い場合）
    const recentData = timeSeriesData.slice(-12);

    // AIでトレンド分析
    const prompt = `以下は「${store_name}」の時系列レビューデータです。トレンドを分析してください。

時系列データ:
${recentData.map(d => `- ${d.month}: レビュー数 ${d.review_count}件, 平均評価 ${d.average_rating.toFixed(1)}⭐`).join('\n')}

以下のJSON形式で分析結果を返してください:
\`\`\`json
{
  "trend_direction": "improving" | "stable" | "declining",
  "trend_description": "トレンドの説明（1-2文）",
  "key_observations": ["観察された主要なパターン1", "観察された主要なパターン2", "観察された主要なパターン3"],
  "seasonal_patterns": "季節性やパターンの説明",
  "recommendations": ["トレンドに基づく推奨アクション1", "トレンドに基づく推奨アクション2"],
  "forecast": "今後の予測（1-2文）"
}
\`\`\``;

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
    let trendAnalysis;

    if (jsonMatch) {
      trendAnalysis = JSON.parse(jsonMatch[1]);
    } else {
      // JSONブロックがない場合、全体をパース試行
      trendAnalysis = JSON.parse(responseText);
    }

    // レスポンスを返す
    const result = {
      success: true,
      timeseries: recentData.map(d => ({
        date: d.date,
        month: d.month,
        year: d.year,
        review_count: d.review_count,
        average_rating: Number(d.average_rating.toFixed(2)),
      })),
      trend_analysis: trendAnalysis,
      metadata: {
        total_reviews: reviews.length,
        date_range: {
          start: recentData[0]?.month,
          end: recentData[recentData.length - 1]?.month,
        },
        analyzed_at: new Date().toISOString(),
      },
    };

    // Save to cache (7 days)
    if (!isDevelopment) {
      await setCache(cacheKey, result);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Time series analysis error:', error);
    return NextResponse.json(
      {
        error: 'Failed to analyze time series',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
