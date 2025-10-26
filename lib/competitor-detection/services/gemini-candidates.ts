/**
 * Gemini-based Competitor Candidate Collection Service
 * Uses structured prompts (System + Developer + User) to collect 20-30 candidates
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

// System instruction (fixed, hidden from user)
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
- 各候補に必ず place_id と evidence（URLまたは根拠テキスト）を付与
- 各店舗について「カテゴリ（性質）」は、なぜその競合関係にあるか（立地・ターゲット・サービスの類似性など）を簡単に記述
- 20件未満なら隣駅/沿線/乗換駅や旗艦直営で自動拡張し、必ず20件以上に到達
- 閉業/重複/テイクアウト専/無人/社食/会員専/酒販のみ(試飲不可)/期間限定ポップアップは除外
- 日本語で回答しなさい`;

// Developer instruction (output schema enforcement)
const DEVELOPER_INSTRUCTION = `出力は次のJSONスキーマに厳密準拠：
{
  "target": {
    "place_id": "string",
    "name": "string",
    "formatted_address": "string",
    "lat": number,
    "lng": number,
    "nearest_station": "string"
  },
  "candidates": [
    {
      "place_id": "string",
      "name": "string",
      "formatted_address": "string",
      "lat": number,
      "lng": number,
      "types": ["string"],
      "nearest_station": "string",
      "distance_m_from_target": number,
      "walk_minutes_estimate": number,
      "flags": {
        "is_brewery": boolean,
        "is_taproom": boolean,
        "is_chain": boolean,
        "business_status": "OPERATIONAL" | "CLOSED_TEMPORARILY" | "CLOSED_PERMANENTLY"
      },
      "evidence": ["string"]
    }
  ]
}`;

// Types
export interface GeminiTargetStore {
  place_id: string;
  name: string;
  formatted_address: string;
  lat: number;
  lng: number;
  nearest_station: string;
}

export interface GeminiCandidate {
  place_id: string;
  name: string;
  formatted_address: string;
  lat: number;
  lng: number;
  types: string[];
  nearest_station: string;
  distance_m_from_target: number;
  walk_minutes_estimate: number;
  flags: {
    is_brewery: boolean;
    is_taproom: boolean;
    is_chain: boolean;
    business_status: 'OPERATIONAL' | 'CLOSED_TEMPORARILY' | 'CLOSED_PERMANENTLY';
  };
  evidence: string[];
}

export interface GeminiCandidatesResponse {
  target: GeminiTargetStore;
  candidates: GeminiCandidate[];
}

interface FetchCandidatesParams {
  mapsUrl: string;
  userPrompt: string;
  minCandidates?: number;
  maxRetries?: number;
}

/**
 * Build user prompt with backend additions
 */
function buildUserPrompt(userShortText: string, mapsUrl: string, expansionHint?: string): string {
  let tail = `

対象Google Map URL: ${mapsUrl}

この店舗の競合店舗を20〜30個完璧にリストアップしてください。

リストアップした競合は、以下の3つのカテゴリーに分類してください：
I. 超直接競合（Ultra Direct Competitors）- 立地・コンセプト・ターゲットが最も近く、顧客を直接奪い合う店舗
II. 地域競合（Local & Functionally Similar Competitors）- 地域圏内で代替対象となり得る店舗
III. コンセプト・広域競合（Concept & Wide-Area Competitors）- 距離的には離れているがコンセプトが近い店舗

各店舗について、なぜその競合関係にあるか（立地・ターゲット・サービスの類似性など）を記述してください。
返答はJSONのみ（上記スキーマ）。business_statusがOPERATIONALの店舗に限定。`;

  if (expansionHint) {
    tail += `\n\n${expansionHint}`;
  }

  return userShortText.trim() + tail;
}

/**
 * Validate Gemini response against schema
 */
function validateResponse(data: any): GeminiCandidatesResponse {
  // Basic validation
  if (!data || typeof data !== 'object') {
    throw new Error('Response is not a valid object');
  }

  if (!data.target || !data.candidates) {
    throw new Error('Missing required fields: target or candidates');
  }

  // Validate target
  const target = data.target;
  if (!target.place_id || !target.name || !target.formatted_address) {
    throw new Error('Target store missing required fields');
  }

  // Validate candidates
  if (!Array.isArray(data.candidates)) {
    throw new Error('Candidates must be an array');
  }

  // Filter operational only
  const operational = data.candidates.filter(
    (c: any) => c.flags?.business_status === 'OPERATIONAL'
  );

  return {
    target: data.target,
    candidates: operational
  };
}

/**
 * Fetch competitor candidates using Gemini with Maps Grounding
 */
export async function fetchCandidatesWithGemini(
  params: FetchCandidatesParams
): Promise<GeminiCandidatesResponse> {
  const {
    mapsUrl,
    userPrompt,
    minCandidates = 20,
    maxRetries = 2
  } = params;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  let attempt = 0;
  let expansionHint: string | undefined;

  while (attempt <= maxRetries) {
    try {
      console.log(`\n🤖 Gemini API Call (Attempt ${attempt + 1}/${maxRetries + 1})`);
      if (expansionHint) {
        console.log(`📍 Expansion hint: ${expansionHint}`);
      }

      // Build full prompt
      const fullUserPrompt = buildUserPrompt(userPrompt, mapsUrl, expansionHint);

      console.log('📝 System Instruction (first 200 chars):');
      console.log(SYSTEM_INSTRUCTION.substring(0, 200) + '...');
      console.log('📝 User Prompt (first 200 chars):');
      console.log(fullUserPrompt.substring(0, 200) + '...');

      // Create model with system instruction
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        systemInstruction: SYSTEM_INSTRUCTION + '\n\n' + DEVELOPER_INSTRUCTION,
        generationConfig: {
          temperature: 0.3,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 65536,  // Increased from 8192 to maximum (Gemini 2.5 Flash supports 65536)
          responseMimeType: 'application/json'
        }
      });

      // Generate content
      const result = await model.generateContent(fullUserPrompt);
      const response = result.response;

      console.log('✅ Gemini response received');
      console.log('📊 Response candidates:', response.candidates?.length || 0);
      console.log('📊 Finish reason:', response.candidates?.[0]?.finishReason || 'UNKNOWN');

      const text = response.text();
      console.log(`📝 Response text length: ${text.length} chars`);

      // Parse JSON
      let data: any;
      try {
        data = JSON.parse(text);
      } catch (parseError) {
        console.error('❌ JSON parse error:', parseError);
        console.error('Raw response (first 1000 chars):', text.substring(0, 1000));
        console.error('Full response object:', JSON.stringify(response, null, 2));
        throw new Error('Gemini returned invalid JSON');
      }

      // Validate schema
      const validated = validateResponse(data);

      console.log(`📊 Candidates found: ${validated.candidates.length}`);

      // Check if we have enough candidates
      if (validated.candidates.length >= minCandidates) {
        console.log(`✅ Sufficient candidates (>= ${minCandidates})`);
        return validated;
      }

      // Not enough candidates - prepare expansion hint for retry
      console.log(`⚠️  Insufficient candidates (${validated.candidates.length} < ${minCandidates})`);

      if (attempt < maxRetries) {
        // Extract nearest station from target for expansion
        const nearestStation = validated.target.nearest_station;
        expansionHint = `前回は${validated.candidates.length}件でした。隣駅・沿線（${nearestStation}の周辺駅）、乗換駅、または旗艦店・直営店を含めて、合計20件以上になるよう拡張してください。`;
        attempt++;
        continue;
      }

      // Final attempt failed, but return what we have
      console.log(`⚠️  Returning ${validated.candidates.length} candidates (below target)`);
      return validated;

    } catch (error: any) {
      console.error(`❌ Gemini API error (attempt ${attempt + 1}):`, error.message);

      if (attempt >= maxRetries) {
        throw new Error(`Failed after ${maxRetries + 1} attempts: ${error.message}`);
      }

      attempt++;
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  throw new Error('Unexpected: loop exited without return');
}

/**
 * Deduplicate candidates by place_id
 */
export function deduplicateCandidates(
  candidates: GeminiCandidate[]
): GeminiCandidate[] {
  const seen = new Set<string>();
  const unique: GeminiCandidate[] = [];

  for (const candidate of candidates) {
    if (!seen.has(candidate.place_id)) {
      seen.add(candidate.place_id);
      unique.push(candidate);
    }
  }

  if (unique.length < candidates.length) {
    console.log(`🔄 Deduplicated: ${candidates.length} → ${unique.length} candidates`);
  }

  return unique;
}
