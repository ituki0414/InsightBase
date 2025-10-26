/**
 * Customer Psychology & Selection Motive Analyzer
 *
 * Analyzes Google reviews to extract:
 * - Why customers choose this store
 * - Customer selection motives
 * - Psychological keywords for differentiation strategy
 */

import Anthropic from '@anthropic-ai/sdk';
import { PlaceReview } from './place-enrichment';

export interface CustomerPsychologyAnalysis {
  customer_motives: string[];
  selection_keywords: string[];
  emotional_drivers: string[];
  unique_value_propositions: string[];
  confidence: 'high' | 'medium' | 'low';
}

/**
 * Analyze customer psychology from reviews using claude-haiku-4-5-20251001
 */
export async function analyzeCustomerPsychology(
  storeName: string,
  reviews: PlaceReview[]
): Promise<CustomerPsychologyAnalysis> {
  // Filter reviews with text content
  const validReviews = reviews.filter(r => r.text && r.text.trim().length > 10);

  if (validReviews.length === 0) {
    return {
      customer_motives: [],
      selection_keywords: [],
      emotional_drivers: [],
      unique_value_propositions: [],
      confidence: 'low'
    };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.warn('⚠️  ANTHROPIC_API_KEY not configured, skipping psychology analysis');
    return {
      customer_motives: [],
      selection_keywords: [],
      emotional_drivers: [],
      unique_value_propositions: [],
      confidence: 'low'
    };
  }

  try {
    // Take top 10 most recent reviews (Google Places API returns max 5, but just in case)
    const recentReviews = validReviews.slice(0, 10);

    const reviewTexts = recentReviews.map((r, i) =>
      `[評価${r.rating}★] ${r.text}`
    ).join('\n\n');

    const prompt = `あなたは店舗マーケティングの専門家です。以下の口コミを分析し、「なぜお客様がこの店を選んでいるのか」を抽出してください。

店舗名: ${storeName}

口コミ:
${reviewTexts}

以下の形式でJSON出力してください:

{
  "customer_motives": [
    "お客様がこの店を選ぶ理由1",
    "お客様がこの店を選ぶ理由2",
    "お客様がこの店を選ぶ理由3"
  ],
  "selection_keywords": [
    "選択時のキーワード1（例: 地元感、居心地の良さ、SNS映え）",
    "選択時のキーワード2",
    "選択時のキーワード3"
  ],
  "emotional_drivers": [
    "感情的な訴求ポイント1（例: 親しみやすさ、特別感、安心感）",
    "感情的な訴求ポイント2"
  ],
  "unique_value_propositions": [
    "この店ならではの価値1",
    "この店ならではの価値2"
  ]
}

【重要な分析観点】
- 表面的な「美味しい」「良い」ではなく、**なぜ選ばれているのか**の深層心理を抽出
- 口コミから繰り返し言及される「体験価値」「雰囲気」「人的サービス」などに注目
- 競合との差別化に使える「訴求軸」となるキーワードを優先
- 各項目は3〜5個程度に絞り込む（多すぎない）

必ずJSONのみを出力してください。説明文は不要です。`;

    const anthropic = new Anthropic({ apiKey });

    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      messages: [
        {
          role: 'system',
          content: 'あなたは店舗マーケティングと顧客心理分析の専門家です。口コミから顧客の選択動機を深く分析します。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 1500,
    });

    const textContent = message.content.filter((block) => block.type === 'text').map((block: any) => block.text).join('');

    if (!textContent || textContent.trim().length === 0) {
      console.warn('⚠️  claude-haiku-4-5-20251001 returned empty response for psychology analysis');
      return {
        customer_motives: [],
        selection_keywords: [],
        emotional_drivers: [],
        unique_value_propositions: [],
        confidence: 'low'
      };
    }

    // Parse JSON
    let result;
    try {
      result = JSON.parse(textContent);
    } catch (parseError) {
      console.warn('⚠️  Failed to parse claude-haiku-4-5-20251001 JSON response:', textContent.substring(0, 200));
      return {
        customer_motives: [],
        selection_keywords: [],
        emotional_drivers: [],
        unique_value_propositions: [],
        confidence: 'low'
      };
    }

    // Validate result structure
    const analysis: CustomerPsychologyAnalysis = {
      customer_motives: Array.isArray(result.customer_motives) ? result.customer_motives : [],
      selection_keywords: Array.isArray(result.selection_keywords) ? result.selection_keywords : [],
      emotional_drivers: Array.isArray(result.emotional_drivers) ? result.emotional_drivers : [],
      unique_value_propositions: Array.isArray(result.unique_value_propositions) ? result.unique_value_propositions : [],
      confidence: (analysis.customer_motives?.length || 0) > 0 ? 'high' : 'low'
    };

    return analysis;

  } catch (error: any) {
    console.error('❌ Customer psychology analysis error:', error.message || error);
    return {
      customer_motives: [],
      selection_keywords: [],
      emotional_drivers: [],
      unique_value_propositions: [],
      confidence: 'low'
    };
  }
}
