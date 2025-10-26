/**
 * Gemini-based Competitor Analysis Service
 * Analyzes Places API results and classifies competitors using Gemini 2.5 Flash
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// System instruction for competitor analysis
const SYSTEM_INSTRUCTION = `あなたは店舗経営と競合リサーチの最強のプロフェッショナルです。

与えられた対象店舗と競合候補リストを分析し、各候補を以下の3つのカテゴリーに分類してください：

I. 超直接競合（Ultra Direct Competitors）
　対象店舗と立地・コンセプト・ターゲットが最も近く、顧客を直接奪い合う関係にある店舗

II. 地域競合（Local & Functionally Similar Competitors）
　対象店舗の所在地域圏内、あるいは類似機能・役割を持つ店舗で、代替対象となり得るもの

III. コンセプト・広域競合（Concept & Wide-Area Competitors）
　距離的には離れていても、コンセプトやサービス内容が近く、広域から顧客を奪い合う可能性のある店舗

分析基準：
- 距離（近いほど直接競合）
- 業態・カテゴリの類似性
- 価格帯の近さ
- ターゲット顧客層の重複
- サービス・コンセプトの類似性

出力はJSON形式で、各候補について分類とその理由を簡潔に記述してください。`;

const DEVELOPER_INSTRUCTION = `出力は次のJSONスキーマに厳密準拠：
{
  "analysis": [
    {
      "place_id": "string",
      "category": "ultra_direct" | "regional" | "experiential",
      "reasoning": "string (日本語で簡潔に分類理由を説明)"
    }
  ]
}`;

export interface CompetitorCandidate {
  place_id: string;
  name: string;
  formatted_address?: string;
  distance_m: number;
  types: string[];
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
}

export interface TargetStore {
  place_id: string;
  name: string;
  formatted_address?: string;
  types?: string[];
  rating?: number;
  price_level?: number;
}

export interface GeminiAnalysisResult {
  place_id: string;
  category: 'ultra_direct' | 'regional' | 'experiential';
  reasoning: string;
}

export interface AnalyzeCompetitorsParams {
  targetStore: TargetStore;
  candidates: CompetitorCandidate[];
}

export interface AnalyzeCompetitorsResponse {
  analysis: GeminiAnalysisResult[];
}

/**
 * Geminiで競合候補を分析・分類
 */
export async function analyzeCompetitorsWithGemini(
  params: AnalyzeCompetitorsParams
): Promise<AnalyzeCompetitorsResponse> {
  console.log(`\n🤖 Gemini Analysis: Analyzing ${params.candidates.length} candidates...`);

  // Build user prompt with target and candidates info
  const userPrompt = buildAnalysisPrompt(params.targetStore, params.candidates);

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: SYSTEM_INSTRUCTION + '\n\n' + DEVELOPER_INSTRUCTION,
      generationConfig: {
        temperature: 0.3,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 32000, // Increased for comprehensive analysis
        responseMimeType: 'application/json'
      }
    });

    const result = await model.generateContent(userPrompt);
    const response = result.response;
    const text = response.text();

    console.log(`📊 Gemini analysis complete (${text.length} chars)`);

    // Parse JSON
    const data = JSON.parse(text);

    if (!data.analysis || !Array.isArray(data.analysis)) {
      throw new Error('Invalid response format: missing analysis array');
    }

    console.log(`✅ Analyzed ${data.analysis.length} competitors`);

    return {
      analysis: data.analysis
    };
  } catch (error: any) {
    console.error('❌ Gemini analysis error:', error.message);
    // Return empty analysis on error (pipeline will use fallback classification)
    return { analysis: [] };
  }
}

/**
 * Build analysis prompt with target store and candidates
 */
function buildAnalysisPrompt(target: TargetStore, candidates: CompetitorCandidate[]): string {
  const targetInfo = `
対象店舗：
- 名前: ${target.name}
- 住所: ${target.formatted_address || 'N/A'}
- カテゴリ: ${target.types?.join(', ') || 'N/A'}
- 評価: ${target.rating ? `${target.rating}⭐` : 'N/A'}
- 価格帯: ${target.price_level ? '$'.repeat(target.price_level) : 'N/A'}
`;

  const candidatesInfo = candidates.map((c, i) => `
${i + 1}. ${c.name}
   - Place ID: ${c.place_id}
   - 住所: ${c.formatted_address || 'N/A'}
   - 距離: ${c.distance_m}m
   - カテゴリ: ${c.types.slice(0, 3).join(', ')}
   - 評価: ${c.rating ? `${c.rating}⭐ (${c.user_ratings_total}件)` : 'N/A'}
   - 価格帯: ${c.price_level ? '$'.repeat(c.price_level) : 'N/A'}
`).join('\n');

  return `${targetInfo}

競合候補（${candidates.length}件）：
${candidatesInfo}

上記の競合候補を分析し、各店舗を「超直接競合」「地域競合」「コンセプト・広域競合」のいずれかに分類してください。
各店舗について、なぜそのカテゴリに分類したか（距離、業態、価格帯、ターゲットなど）を簡潔に説明してください。`;
}
