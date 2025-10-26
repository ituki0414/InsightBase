/**
 * Positioning Analysis Service
 *
 * Analyzes competitor positioning on a 2-axis map to identify:
 * - Market positioning clusters
 * - Differentiation opportunities (white space)
 * - Competitive advantage areas
 */

import OpenAI from 'openai';
import { CustomerPsychologyAnalysis } from './customer-psychology-analyzer';

export interface CompetitorPositioning {
  place_id: string;
  name: string;
  price_tier: 'low' | 'medium' | 'high' | 'premium';
  price_score: number; // 0-100
  brand_experience_score: number; // 0-100 (世界観・体験価値)
  distance_m: number;
  position_label: string; // e.g., "地元密着×高品質"
  cluster: string; // e.g., "Premium Experience", "Value Oriented"
}

export interface PositioningAxis {
  name: string;
  description: string;
  low_label: string;
  high_label: string;
}

export interface PositioningAnalysisResult {
  x_axis: PositioningAxis; // Price
  y_axis: PositioningAxis; // Brand/Experience
  competitors: CompetitorPositioning[];
  clusters: {
    name: string;
    description: string;
    competitors: string[]; // place_ids
  }[];
  white_spaces: {
    area: string;
    description: string;
    opportunity: string;
  }[];
  strategic_recommendations: string[];
}

interface CompetitorInput {
  place_id: string;
  name: string;
  price_level?: number; // 0-4 from Google Places
  rating?: number;
  user_ratings_total?: number;
  distance_m: number;
  customer_psychology?: CustomerPsychologyAnalysis;
  types?: string[];
}

/**
 * Analyze positioning with GPT-5 mini (reasoning-focused model)
 */
export async function analyzePositioning(
  targetStore: CompetitorInput,
  competitors: CompetitorInput[],
  category: string
): Promise<PositioningAnalysisResult | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.warn('⚠️  OPENAI_API_KEY not configured, skipping positioning analysis');
    return null;
  }

  try {
    // Prepare competitor data for analysis
    const competitorData = competitors.map(c => ({
      place_id: c.place_id,
      name: c.name,
      price_level: c.price_level || 2,
      rating: c.rating || 0,
      review_count: c.user_ratings_total || 0,
      distance_m: c.distance_m,
      selection_keywords: c.customer_psychology?.selection_keywords || [],
      emotional_drivers: c.customer_psychology?.emotional_drivers || [],
      types: c.types || []
    }));

    const targetData = {
      place_id: targetStore.place_id,
      name: targetStore.name,
      price_level: targetStore.price_level || 2,
      rating: targetStore.rating || 0,
      review_count: targetStore.user_ratings_total || 0,
      distance_m: 0,
      selection_keywords: targetStore.customer_psychology?.selection_keywords || [],
      emotional_drivers: targetStore.customer_psychology?.emotional_drivers || [],
      types: targetStore.types || []
    };

    const prompt = `あなたは店舗マーケティングの専門家です。以下の競合店舗データを分析し、ポジショニングマップを作成してください。

業種カテゴリ: ${category}

対象店舗:
${JSON.stringify(targetData, null, 2)}

競合店舗:
${JSON.stringify(competitorData, null, 2)}

以下の形式でJSON出力してください:

{
  "x_axis": {
    "name": "価格帯",
    "description": "価格の高さ（0=低価格、100=高価格）",
    "low_label": "価格重視",
    "high_label": "高価格帯"
  },
  "y_axis": {
    "name": "ブランド体験",
    "description": "世界観・体験価値の強さ（0=実用的、100=体験重視）",
    "low_label": "実用的",
    "high_label": "体験価値"
  },
  "competitors": [
    {
      "place_id": "ChIJ...",
      "name": "店舗名",
      "price_tier": "medium",
      "price_score": 60,
      "brand_experience_score": 75,
      "distance_m": 800,
      "position_label": "地元密着×高品質",
      "cluster": "Premium Local"
    }
  ],
  "clusters": [
    {
      "name": "Premium Local",
      "description": "地域密着型の高品質店舗",
      "competitors": ["place_id1", "place_id2"]
    }
  ],
  "white_spaces": [
    {
      "area": "低価格×高体験",
      "description": "手頃な価格で特別な体験を提供するゾーン",
      "opportunity": "このエリアには競合が少なく、差別化の余地がある"
    }
  ],
  "strategic_recommendations": [
    "推奨戦略1",
    "推奨戦略2"
  ]
}

【重要な分析観点】
1. **価格スコア（0-100）の算出基準**:
   - Google price_level（0-4）を参考に、業種特性も考慮
   - 口コミや選択キーワードから価格感を推測
   - 0-30: 低価格、31-60: 中価格、61-85: 高価格、86-100: プレミアム

2. **ブランド体験スコア（0-100）の算出基準**:
   - 選択キーワードに「SNS映え」「雰囲気」「特別感」があれば高得点
   - 感情的訴求が多いほど高得点
   - レビュー数と評価の高さも考慮
   - 0-30: 実用重視、31-60: バランス型、61-85: 体験重視、86-100: ブランド型

3. **ポジションラベル**:
   - 各店舗の立ち位置を一言で表現（例: "地元密着×高品質"、"目的型高級体験"）

4. **クラスタリング**:
   - 似たポジションの店舗をグループ化
   - 各クラスタに分かりやすい名前をつける

5. **ホワイトスペース（差別化余地）**:
   - マップ上で競合が少ないエリアを特定
   - そのエリアの機会と戦略を提案

必ずJSONのみを出力してください。説明文は不要です。`;

    const openai = new OpenAI({ apiKey });

    const completion = await openai.chat.completions.create({
      model: 'gpt-5-mini',
      max_completion_tokens: 3000,
      messages: [
        {
          role: 'system',
          content: 'あなたはポジショニング戦略と市場分析の専門家です。競合店舗の2軸マップ分析を行います。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      response_format: { type: 'json_object' },
    });

    const textContent = completion.choices[0]?.message?.content;

    if (!textContent || textContent.trim().length === 0) {
      console.warn('⚠️  gpt-5-mini returned empty response for positioning analysis');
      return null;
    }

    // Parse JSON
    let result: PositioningAnalysisResult;
    try {
      result = JSON.parse(textContent);
    } catch (parseError) {
      console.warn('⚠️  Failed to parse gpt-5-mini JSON response:', textContent.substring(0, 200));
      return null;
    }

    return result;

  } catch (error: any) {
    console.error('❌ Positioning analysis error:', error.message);
    return null;
  }
}
