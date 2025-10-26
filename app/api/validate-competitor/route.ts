// app/api/validate-competitor/route.ts - Gemini AIで競合店舗を検証

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { baseStoreName, baseStoreGenre, competitorName, competitorTypes } = await request.json();

    if (!baseStoreName || !baseStoreGenre || !competitorName) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Gemini APIを使用
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('GEMINI_API_KEY not configured');
      return NextResponse.json(
        { isCompetitor: true, confidence: 0.5, reason: 'AI validation unavailable' },
        { status: 200 }
      );
    }

    // Gemini APIで競合判定
    const prompt = `あなたは店舗ジャンル分類の専門家です。以下の2つの店舗が同じジャンルの競合店舗かどうかを判定してください。

【基準店舗】
- 店舗名: ${baseStoreName}
- ジャンル: ${baseStoreGenre}

【判定対象店舗】
- 店舗名: ${competitorName}
- Google Places タイプ: ${competitorTypes?.join(', ') || '不明'}

以下の基準で判定してください：
1. 同じジャンルの競合店舗である場合は true
2. 異なるジャンルの場合は false
3. 確信度を0.0〜1.0で評価
4. 判定理由を簡潔に説明

【重要な判定基準】
- サウナとジム・フィットネスは異なるジャンル
- ビアバーとカフェ・酒屋は異なるジャンル
- しゃぶしゃぶと吉野家（牛丼）・イタリアンは異なるジャンル
- ラーメン店とホテル・カフェは異なるジャンル
- 同じ料理ジャンルでも明らかに業態が違う場合は false

JSON形式で回答してください：
{
  "isCompetitor": boolean,
  "confidence": number,
  "reason": string
}`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 500,
        },
      }),
    });

    if (!response.ok) {
      console.error('Gemini API error:', await response.text());
      return NextResponse.json(
        { isCompetitor: true, confidence: 0.5, reason: 'AI validation failed' },
        { status: 200 }
      );
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

    // JSONを抽出
    let result;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        result = JSON.parse(content);
      }
    } catch (e) {
      console.error('Failed to parse AI response:', content);
      return NextResponse.json(
        { isCompetitor: true, confidence: 0.5, reason: 'Parse error' },
        { status: 200 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Validate competitor error:', error);
    return NextResponse.json(
      { isCompetitor: true, confidence: 0.5, reason: 'Validation error' },
      { status: 200 }
    );
  }
}
