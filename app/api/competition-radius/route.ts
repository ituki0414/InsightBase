import { NextRequest, NextResponse } from 'next/server';

// 係数マッピング
const DENSITY_K_MAP = {
  urban: 0.8,
  suburban: 1.2,
  regional: 1.5,
};

const MODE_M_MAP = {
  walk: 0.8,
  bike: 2.5,
  car: 5.0,
  transit: 1.5,
};

const BARRIER_B_MAP = {
  arterial_road: 0.9,
  river: 0.8,
  rail_station_split: 0.85,
  mall_internal: 1.0,
  none: 1.0,
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      industry,
      genre_code,
      genreDefinition, // ステップ1からの詳細ジャンル定義
      location_density = 'urban',
      primary_mode = 'walk',
      visit_type = 'comparison',
      allowed_travel_time_min = 10,
      barrier_context = ['none'],
      experience_strength_V = 1,
      density_k_override,
      mode_M_override,
      barrier_B_override,
      use_defaults_if_missing = true,
    } = body;

    if (!industry && !genre_code && !genreDefinition) {
      return NextResponse.json(
        { error: 'industry, genre_code, or genreDefinition is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('GEMINI_API_KEY not configured');
      // フォールバック計算を実行
      return NextResponse.json(calculateFallbackRadius(body));
    }

    // Geminiに競合半径の計算を依頼
    const prompt = `あなたは商圏分析の専門家です。以下の店舗ジャンルに対して、最適な競合検索半径を計算してください。

【ジャンル情報】
${genreDefinition ? `
- 日本語ジャンル: ${genreDefinition.japanese || industry}
- 英語ジャンル: ${genreDefinition.english || ''}
- 詳細定義: ${genreDefinition.detailedDefinition || ''}
- メインカテゴリー: ${genreDefinition.mainCategory || ''}
- サブカテゴリー: ${genreDefinition.subCategory || ''}
` : `
- ジャンル: ${industry || genre_code}
`}

【環境パラメータ】
- 立地密度: ${location_density} (urban=都市部, suburban=郊外, regional=地方)
- 主要移動手段: ${primary_mode} (walk=徒歩, bike=自転車, car=車, transit=公共交通)
- 来店タイプ: ${visit_type} (daily=日常, comparison=比較検討, destination=目的地)
- 許容移動時間: ${allowed_travel_time_min}分
- 障壁要素: ${barrier_context.join(', ')}
- 体験強度V: ${experience_strength_V} (0=日常品, 3=目的地型)

【計算式】
以下の式を使用して競合半径を計算してください：

1. 基本係数:
   - k（密度補正）: urban=0.8, suburban=1.2, regional=1.5
   - M（モード係数）: walk=0.8, bike=2.5, car=5.0, transit=1.5
   - T（時間係数）: allowed_travel_time_min / 10
   - V（体験強度）: 0〜3の値
   - B（障壁係数）: 各障壁の係数を乗算

2. 計算手順:
   - R0 = k * T * M（km）
   - R = R0 * (1 + V/5)
   - Rf = R * B（最終半径、km）

3. 業態クラス別の基準値も考慮:
   - near（徒歩1分以内）: 350m
   - daily（日常利用）: 700-1200m
   - visit（訪問型）: 1200-2000m
   - purpose（目的型）: 2000-5000m
   - dest（目的地型）: 5000-15000m
   - mega（超広域）: 10000-30000m

4. 最終決定:
   - radius_urban_m = max(クラス基準値, 計算値)
   - radius_suburban_m = radius_urban_m * 1.5〜2.0

JSON形式で以下を回答してください（コードブロックなし）：
{
  "industry": "ジャンル名",
  "genre_code": "推定コード（例: FOOD_CAFE_CHAIN）",
  "radius_urban_m": 1000,
  "radius_suburban_m": 2000,
  "isochrones": {
    "walk_min5_m": 380,
    "walk_min10_m": 760,
    "bike_min10_km": 2.5,
    "car_min10_km": 6.0
  },
  "calculation": {
    "k": 0.8,
    "T": 1.0,
    "M": 0.8,
    "V": 1,
    "B": 1.0,
    "R0_km": 0.64,
    "R_km": 0.768,
    "Rf_km": 0.691
  },
  "class": "visit",
  "notes": ["駅前動線で半径増", "同業でも価格帯が異なる場合は競合度を下げる"],
  "confidence": 0.85,
  "applied_adjustments": ["class_baseline_floor", "suburban_extension_1.5x"],
  "reasoning": "判定理由の説明"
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
            temperature: 0.2,
            maxOutputTokens: 4000,
          },
        }),
      }
    );

    if (!response.ok) {
      console.error('Gemini API error:', await response.text());
      // フォールバック計算
      return NextResponse.json(calculateFallbackRadius(body));
    }

    const data = await response.json();
    console.log('🤖 Gemini radius response:', JSON.stringify(data, null, 2));

    // Check if response was truncated
    if (data.candidates?.[0]?.finishReason === 'MAX_TOKENS') {
      console.warn('⚠️ Gemini response truncated due to MAX_TOKENS, using fallback');
      return NextResponse.json(calculateFallbackRadius(body));
    }

    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    console.log('📝 Extracted radius content:', content);

    let result;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        result = JSON.parse(content);
      }
      console.log('✅ Parsed radius result:', result);
    } catch (e) {
      console.error('Failed to parse Gemini response:', content);
      // フォールバック計算
      return NextResponse.json(calculateFallbackRadius(body));
    }

    // タイムスタンプとバージョンを追加
    result.timestamp = new Date().toISOString();
    result.version = 'v1';
    result.regulated = false;

    return NextResponse.json(result);
  } catch (error) {
    console.error('Competition radius error:', error);
    return NextResponse.json(
      { error: 'Failed to calculate competition radius' },
      { status: 500 }
    );
  }
}

// フォールバック計算（Gemini APIが使えない場合）
function calculateFallbackRadius(params: any) {
  const {
    industry,
    genre_code,
    location_density = 'urban',
    primary_mode = 'walk',
    allowed_travel_time_min = 10,
    barrier_context = ['none'],
    experience_strength_V = 1,
    density_k_override,
    mode_M_override,
    barrier_B_override,
  } = params;

  // 係数の取得
  const k = density_k_override ?? DENSITY_K_MAP[location_density as keyof typeof DENSITY_K_MAP] ?? 0.8;
  const M = mode_M_override ?? MODE_M_MAP[primary_mode as keyof typeof MODE_M_MAP] ?? 0.8;
  const T = allowed_travel_time_min / 10;
  const V = experience_strength_V;

  // 障壁係数の計算
  const B = barrier_B_override ?? barrier_context
    .map((b: string) => BARRIER_B_MAP[b as keyof typeof BARRIER_B_MAP] ?? 1.0)
    .reduce((a: number, b: number) => a * b, 1.0);

  // 半径計算
  const R0_km = k * T * M;
  const R_km = R0_km * (1 + V / 5);
  const Rf_km = R_km * B;

  // メートルに変換
  const calc_m = Rf_km * 1000;

  // クラス基準値（簡易推定）
  let baseUrban = 2000; // デフォルト
  let baseSuburban = 5000;

  // 簡易的なクラス推定
  if (calc_m < 500) {
    baseUrban = 350;
    baseSuburban = 800;
  } else if (calc_m < 1500) {
    baseUrban = 1000;
    baseSuburban = 2000;
  } else if (calc_m < 3000) {
    baseUrban = 2000;
    baseSuburban = 5000;
  } else if (calc_m < 7000) {
    baseUrban = 5000;
    baseSuburban = 10000;
  } else {
    baseUrban = 10000;
    baseSuburban = 20000;
  }

  const radius_urban_m = Math.max(baseUrban, calc_m);
  const radius_suburban_m = Math.max(baseSuburban, calc_m * 1.5);

  return {
    industry: industry || genre_code || 'Unknown',
    genre_code: genre_code || 'GENERIC',
    radius_urban_m: Math.round(radius_urban_m),
    radius_suburban_m: Math.round(radius_suburban_m),
    isochrones: {
      walk_min5_m: Math.round(0.8 * 0.5 * 1000),
      walk_min10_m: Math.round(0.8 * 1.0 * 1000),
      bike_min10_km: 2.5,
      car_min10_km: 5.0,
    },
    calculation: {
      k,
      T,
      M,
      V,
      B,
      R0_km,
      R_km,
      Rf_km,
    },
    class: calc_m < 500 ? 'near' : calc_m < 1500 ? 'daily' : calc_m < 3000 ? 'visit' : calc_m < 7000 ? 'purpose' : 'dest',
    notes: ['Fallback calculation used (Gemini API unavailable)'],
    defaults_used: [],
    confidence: 0.6,
    applied_adjustments: ['fallback_mode', 'class_baseline_floor'],
    regulated: false,
    timestamp: new Date().toISOString(),
    version: 'v1',
  };
}
