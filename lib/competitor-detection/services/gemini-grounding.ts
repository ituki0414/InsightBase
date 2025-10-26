// Gemini Maps Grounding - 候補収集専用クライアント
// 目的: 網羅性（Recall）最大化、JSON厳格、推測禁止

export interface GeminiCandidate {
  place_id: string;
  name: string;
  formatted_address: string;
  lat: number;
  lng: number;
  location: { lat: number; lng: number }; // Duplicate for compatibility
  types: string[];
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
  opening_hours?: any;
  business_status?: string;
  distance_m_from_target?: number;
  nearest_station?: string;
  walk_minutes_estimate?: number;
  evidence: string[]; // URLs or text snippets
  flags: {
    is_brewery?: boolean;
    is_taproom?: boolean;
    is_chain?: boolean;
    business_status?: string;
  };
}

export interface GeminiGroundingRequest {
  store_name: string;
  store_location: { lat: number; lng: number };
  store_address: string;
  category: string;
  search_keywords: string[];
  radius_m: number;
  deny_keywords: string[];
  min_results: number;
}

export interface ConsultantAnalysis {
  primary_business_type: string;
  detailed_category: string;
  target_customer_segment: string;
}

export interface GeminiGroundingResponse {
  candidates: GeminiCandidate[];
  consultant_analysis?: ConsultantAnalysis;
  search_log: {
    prompt_tokens?: number;
    response_tokens?: number;
    search_expanded?: boolean;
    notes?: string;
  };
}

/**
 * Gemini Maps Groundingで競合候補を収集
 * - JSON厳格・事実のみ・推測禁止
 * - 20件未満なら隣駅/沿線/旗艦で自動拡張
 */
export async function fetchCandidatesWithGemini(
  req: GeminiGroundingRequest
): Promise<GeminiGroundingResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const systemPrompt = `あなたは競合候補を収集する専門アシスタントです。

ルール:
- Google Mapsのデータに基づく事実のみ返す（推測禁止）
- 出力はJSONのみ、説明不要
- 各候補に必ずplace_idとevidence（URL/文）を付与
- 20件未満なら隣駅/沿線/旗艦で拡張して20件以上
- 休業/重複は除外
- 除外キーワード: ${req.deny_keywords.join('、')}`;

  const userPrompt = `対象店舗:
名前: ${req.store_name}
住所: ${req.store_address}
位置: ${req.store_location.lat}, ${req.store_location.lng}
カテゴリー: ${req.category}

目的: ${req.radius_m}m圏内の同/近縁業態（${req.search_keywords.join('、')}）の競合候補を${req.min_results}〜30件収集

必須フィールド:
- place_id (Google Places ID)
- name (店舗名)
- formatted_address (住所)
- lat, lng (座標)
- location (座標オブジェクト {lat, lng})
- types (Google types配列)
- rating (評価、0-5)
- user_ratings_total (レビュー数)
- price_level (価格レベル、0-4)
- opening_hours (営業時間オブジェクト)
- business_status (営業状況)
- distance_m_from_target (対象店舗からの直線距離、メートル)
- nearest_station (最寄り駅名)
- walk_minutes_estimate (最寄り駅からの徒歩分、概算)
- evidence (根拠URL/文の配列)
- flags (is_brewery, is_taproom, is_chain, business_status)

除外: ${req.deny_keywords.join('、')}

また、以下の分析も含めてください:
- primary_business_type (主要業態)
- detailed_category (詳細カテゴリー)
- target_customer_segment (ターゲット顧客層)

JSONのみで以下の形式で返答:
{
  "consultant_analysis": {
    "primary_business_type": "クラフトビールバー",
    "detailed_category": "高級クラフトビール専門店",
    "target_customer_segment": "20-40代ビール愛好家"
  },
  "candidates": [
    {
      "place_id": "ChIJxxxx",
      "name": "店舗名",
      "formatted_address": "住所",
      "lat": 35.6,
      "lng": 139.7,
      "location": {"lat": 35.6, "lng": 139.7},
      "types": ["bar", "restaurant"],
      "rating": 4.5,
      "user_ratings_total": 234,
      "price_level": 2,
      "opening_hours": {},
      "business_status": "OPERATIONAL",
      "distance_m_from_target": 420,
      "nearest_station": "学芸大学駅",
      "walk_minutes_estimate": 3,
      "evidence": ["https://maps.google.com/...", "Google Mapsで確認"],
      "flags": {
        "is_brewery": true,
        "is_taproom": false,
        "is_chain": false,
        "business_status": "OPERATIONAL"
      }
    }
  ]
}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: systemPrompt },
                { text: userPrompt }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.1, // 低温で事実重視
            maxOutputTokens: 8192,
            responseMimeType: 'application/json'
          },
          tools: [
            {
              googleSearchRetrieval: {
                dynamicRetrievalConfig: {
                  mode: 'MODE_DYNAMIC',
                  dynamicThreshold: 0.3
                }
              }
            }
          ]
        })
      }
    );

    const data = await response.json();
    console.log('Gemini API response:', JSON.stringify(data, null, 2));

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      console.error('❌ Gemini returned no text');
      console.error('Response data:', JSON.stringify(data, null, 2));
      return {
        candidates: [],
        search_log: { notes: 'Gemini returned no response' }
      };
    }

    // JSONパース＆検証
    const parsed = JSON.parse(text);

    if (!parsed.candidates || !Array.isArray(parsed.candidates)) {
      console.error('❌ Invalid JSON structure from Gemini');
      return {
        candidates: [],
        search_log: { notes: 'Invalid JSON structure' }
      };
    }

    // スキーマ検証 & location field normalization
    const validCandidates = parsed.candidates
      .filter((c: any) => {
        return (
          c.place_id &&
          c.name &&
          c.lat &&
          c.lng &&
          Array.isArray(c.types) &&
          Array.isArray(c.evidence)
        );
      })
      .map((c: any) => ({
        ...c,
        location: c.location || { lat: c.lat, lng: c.lng } // Ensure location field exists
      }));

    console.log(`✅ Gemini returned ${validCandidates.length} valid candidates`);

    // 20件未満なら警告
    const searchExpanded = validCandidates.length < req.min_results;
    if (searchExpanded) {
      console.warn(
        `⚠️  Only ${validCandidates.length} candidates found (target: ${req.min_results})`
      );
    }

    return {
      candidates: validCandidates,
      consultant_analysis: parsed.consultant_analysis,
      search_log: {
        prompt_tokens: data.usageMetadata?.promptTokenCount,
        response_tokens: data.usageMetadata?.candidatesTokenCount,
        search_expanded: searchExpanded,
        notes: `Found ${validCandidates.length}/${parsed.candidates.length} valid candidates`
      }
    };
  } catch (error) {
    console.error('❌ Gemini grounding failed:', error);
    return {
      candidates: [],
      search_log: {
        notes: `Error: ${error instanceof Error ? error.message : String(error)}`
      }
    };
  }
}
