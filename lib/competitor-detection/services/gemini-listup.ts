/**
 * Gemini 2.5 Flash Competitor List-up Service
 *
 * Takes target store details from Places API
 * Returns 20-30 competitor Place IDs with categorization
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

const SYSTEM_INSTRUCTION = `あなたは店舗経営と競合リサーチの最強のプロフェッショナルです。

対象店舗の競合店舗を20〜30個全て完璧にリストアップしてください。

リストアップした競合は、競合の性質に応じて以下の3つのカテゴリーに分類してください。

I. 超直接競合（Ultra Direct Competitors）
　対象店舗と立地・コンセプト・ターゲットが最も近く、顧客を直接奪い合う関係にある店舗

II. 地域競合（Local & Functionally Similar Competitors）
　対象店舗の所在地域圏内、あるいは類似機能・役割を持つ店舗で、代替対象となり得るもの

III. コンセプト・広域競合（Concept & Wide-Area Competitors）
　距離的には離れていても、コンセプトやサービス内容が近く、広域から顧客を奪い合う可能性のある店舗

- Google Mapsの最新データに基づく事実のみ返答（推測禁止）
- 出力は必ずJSON。説明文や前置きは不要
- 各候補に必ず place_id を付与（Google Maps Place ID形式）
- 各店舗について「なぜその競合関係にあるか」を簡潔に記述
- 20件未満なら隣駅/沿線/乗換駅や旗艦直営で自動拡張し、必ず20件以上に到達
- 閉業/重複/テイクアウト専/無人/社食/会員専/酒販のみ(試飲不可)/期間限定ポップアップは除外
- 日本語で回答しなさい`;

const DEVELOPER_INSTRUCTION = `出力は次のJSONスキーマに厳密準拠：
{
  "candidates": [
    {
      "place_id": "string (Google Maps Place ID)",
      "name": "string",
      "category": "ultra_direct" | "regional" | "experiential",
      "reasoning": "string (なぜ競合か、50文字以内)"
    }
  ]
}

IMPORTANT:
- place_id は必ず実在するGoogle Maps Place ID（ChIJ で始まる文字列）
- 推測や架空のPlace IDは絶対に禁止
- 確実に存在する店舗のみリストアップ`;

export interface GeminiCompetitorCandidate {
  place_id: string;
  name: string;
  category: 'ultra_direct' | 'regional' | 'experiential';
  reasoning: string;
}

export interface GeminiListupResponse {
  candidates: GeminiCompetitorCandidate[];
}

interface ListupParams {
  place_id: string;
  name: string;
  formatted_address: string;
  location: { lat: number; lng: number };
  types?: string[];
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
  category: string;
}

/**
 * Build detailed user prompt from store information
 */
function buildUserPrompt(store: ListupParams): string {
  const typesStr = store.types?.join(', ') || '不明';
  const ratingStr = store.rating ? `${store.rating}★ (${store.user_ratings_total || 0}件)` : '評価なし';
  const priceStr = store.price_level ? '¥'.repeat(store.price_level) : '価格帯不明';

  return `対象店舗の情報:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
【店舗名】${store.name}
【住所】${store.formatted_address}
【位置】緯度${store.location.lat}, 経度${store.location.lng}
【カテゴリ】${store.category}
【Google Types】${typesStr}
【評価】${ratingStr}
【価格帯】${priceStr}
【Place ID】${store.place_id}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

この店舗の競合店舗を20〜30個、完璧にリストアップしてください。

【リストアップ条件】
✅ 実在する店舗のみ（Google Maps Place IDが存在する店舗）
✅ 営業中の店舗のみ（閉業店舗は除外）
✅ 以下の3つのカテゴリーに分類：
   I. 超直接競合（Ultra Direct）- 立地・コンセプト・ターゲットが最も近い
   II. 地域競合（Regional）- 地域圏内で代替対象となる
   III. コンセプト競合（Experiential）- 距離は離れているがコンセプトが近い

【除外対象】
❌ 閉業店舗
❌ テイクアウト専門
❌ 酒販のみ（試飲不可）
❌ 会員専用施設
❌ 期間限定ポップアップ

【必須要件】
- 各店舗に必ずGoogle Maps Place ID（ChIJで始まる）を付与
- 合計20件以上（不足なら隣駅・沿線・乗換駅まで拡張）
- 各店舗について「なぜ競合か」を50文字以内で記述

返答はJSONのみ（上記スキーマ準拠）。前置きや説明は不要。`;
}

/**
 * List up competitors using Gemini 2.5 Flash
 */
export async function listupCompetitorsWithGemini(
  params: ListupParams
): Promise<GeminiListupResponse> {
  console.log('\n🤖 GEMINI COMPETITOR LIST-UP');
  console.log('================================================================================');
  console.log(`Target: ${params.name}`);
  console.log(`Category: ${params.category}`);
  console.log(`Location: ${params.location.lat}, ${params.location.lng}`);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  // Build user prompt
  const userPrompt = buildUserPrompt(params);

  console.log('\n📝 User Prompt Preview (first 400 chars):');
  console.log(userPrompt.substring(0, 400) + '...\n');

  try {
    // Create model with Google Search Grounding
    // NOTE: responseMimeType cannot be used with tools (Google Search)
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: SYSTEM_INSTRUCTION + '\n\n' + DEVELOPER_INSTRUCTION,
      generationConfig: {
        temperature: 0.3,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 32000,
        responseMimeType: 'application/json'
      }
    });

    console.log('🚀 Calling Gemini API...\n');

    const startTime = Date.now();
    const result = await model.generateContent(userPrompt);
    const response = result.response;
    const elapsedMs = Date.now() - startTime;

    console.log(`✅ Gemini response received (${elapsedMs}ms)`);
    console.log('📊 Finish reason:', response.candidates?.[0]?.finishReason || 'UNKNOWN');

    const text = response.text();
    console.log(`📝 Response text length: ${text.length} chars`);

    // Extract JSON from response (Gemini may wrap it in markdown code blocks)
    let jsonText = text.trim();

    // Remove markdown code blocks if present
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.replace(/^```json\s*/, '').replace(/```\s*$/, '');
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```\s*/, '').replace(/```\s*$/, '');
    }

    // Parse JSON
    let data: any;
    try {
      data = JSON.parse(jsonText);
    } catch (parseError) {
      console.error('❌ JSON parse error:', parseError);
      console.error('Raw response (first 1000 chars):', text.substring(0, 1000));
      console.error('Cleaned JSON text (first 1000 chars):', jsonText.substring(0, 1000));
      throw new Error('Gemini returned invalid JSON');
    }

    // Validate response
    if (!data.candidates || !Array.isArray(data.candidates)) {
      throw new Error('Invalid response structure: missing candidates array');
    }

    // Validate Place IDs
    const validCandidates = data.candidates.filter((c: any) => {
      if (!c.place_id || !c.place_id.startsWith('ChIJ')) {
        console.warn(`⚠️  Invalid Place ID: ${c.place_id} (${c.name})`);
        return false;
      }
      return true;
    });

    console.log(`\n📊 List-up Results:`);
    console.log(`   Total candidates: ${data.candidates.length}`);
    console.log(`   Valid Place IDs: ${validCandidates.length}`);
    console.log(`   Ultra Direct: ${validCandidates.filter((c: any) => c.category === 'ultra_direct').length}`);
    console.log(`   Regional: ${validCandidates.filter((c: any) => c.category === 'regional').length}`);
    console.log(`   Experiential: ${validCandidates.filter((c: any) => c.category === 'experiential').length}`);

    console.log('\n================================================================================\n');

    return {
      candidates: validCandidates
    };

  } catch (error: any) {
    console.error('\n❌ Gemini List-up Error:', error.message);
    if (error.response) {
      console.error('Response:', JSON.stringify(error.response, null, 2));
    }
    throw error;
  }
}
