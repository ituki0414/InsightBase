import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { storeName, storeTypes, storeAddress } = await request.json();

    if (!storeName) {
      return NextResponse.json(
        { error: 'Store name is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('GEMINI_API_KEY not configured');
      return NextResponse.json(
        { error: 'AI analysis unavailable' },
        { status: 500 }
      );
    }

    const prompt = `あなたは店舗分析の専門家です。以下の店舗情報から、詳細なジャンル分類と特徴を分析してください。

【店舗情報】
- 店舗名: ${storeName}
- Google Places タイプ: ${storeTypes?.join(', ') || '不明'}
- 住所: ${storeAddress || '不明'}

以下の情報を分析してJSON形式で回答してください：

1. **genreDefinition** (object): 詳細なジャンル定義
   - **japanese** (string): 日本語のジャンル名（例: "ブリューパブ", "クラフトビールバー", "高級寿司"）
   - **english** (string): 英語のジャンル名（例: "Brewpub", "Craft Beer Bar", "Premium Sushi"）
   - **detailedDefinition** (string): そのジャンルの詳細な定義と特徴を200-300文字で説明
   - **mainCategory** (string): メインカテゴリー（例: "飲食店（専門/各国）", "美容・ウェルネス"）
   - **subCategory** (string): サブカテゴリー（例: "バー/ナイト", "温浴/スパ"）

2. **businessModel** (object): ビジネスモデルの特徴
   - **uniqueValue** (string): この業態の独自価値（顧客にとっての最大のメリット）
   - **differentiators** (string[]): 競合との差別化ポイント（3-5個）
   - **targetSegment** (string): ターゲット顧客層の詳細

3. **atmosphere** (string): 店舗の雰囲気や特徴（例: "高級志向", "カジュアル", "ファストフード", "デート向け", "ファミリー向け", "ビジネス向け"など）

4. **priceRange** (string): 価格帯（"低価格", "中価格", "高価格", "超高級"のいずれか）

5. **targetCustomer** (string): 主要顧客層（例: "若年層", "ファミリー", "ビジネスマン", "女性客", "観光客"など）

6. **competitorSearchTypes** (string[]): 競合店舗を検索するためのGoogle Places APIタイプの配列（例: ["bar", "night_club"], ["spa"], ["cafe", "coffee_shop"]など）
   - 必ず具体的なGoogle Places APIタイプを指定してください
   - 汎用的すぎる型（"point_of_interest", "establishment"など）は避けてください

7. **competitorKeywords** (string[]): 競合店舗を見つけるためのキーワードの配列（例: ["ブリューパブ", "brewpub", "クラフトビール", "craft beer"]など）

8. **optimalRadius** (number): 競合商圏の最適な検索半径（メートル単位、都市部を想定）
   - 上記の参考ジャンルの半径を参考にしてください
   - near（徒歩1分以内）: 350m
   - daily（日常利用）: 700-1200m
   - visit（訪問型）: 1200-2000m
   - purpose（目的型）: 2000-5000m
   - dest（目的地型）: 5000-15000m

9. **reasoning** (string): 判定理由の簡潔な説明

JSON形式で回答してください（コードブロックなし、JSON のみ）：
{
  "genreDefinition": {
    "japanese": "...",
    "english": "...",
    "detailedDefinition": "...",
    "mainCategory": "...",
    "subCategory": "..."
  },
  "businessModel": {
    "uniqueValue": "...",
    "differentiators": ["...", "...", "..."],
    "targetSegment": "..."
  },
  "atmosphere": "...",
  "priceRange": "...",
  "targetCustomer": "...",
  "competitorSearchTypes": [...],
  "competitorKeywords": [...],
  "optimalRadius": 1000,
  "reasoning": "..."
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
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
            temperature: 0.3,
            maxOutputTokens: 4000,
          },
        }),
      }
    );

    if (!response.ok) {
      console.error('Gemini API error:', await response.text());
      return NextResponse.json(
        { error: 'AI analysis failed' },
        { status: 500 }
      );
    }

    const data = await response.json();
    console.log('🤖 Gemini raw response:', JSON.stringify(data, null, 2));
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    console.log('📝 Extracted content:', content);

    let result;
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        result = JSON.parse(content);
      }
      console.log('✅ Parsed result:', result);
    } catch (e) {
      console.error('Failed to parse AI response:', content);
      return NextResponse.json(
        { error: 'Failed to parse AI response' },
        { status: 500 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Analyze store error:', error);
    return NextResponse.json(
      { error: 'Analysis error' },
      { status: 500 }
    );
  }
}
