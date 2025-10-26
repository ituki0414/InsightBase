/**
 * GEMINI STRATEGIC SEARCH SERVICE
 *
 * Gemini 2.5 Flash's 4-step competitor detection process:
 *
 * STEP 0: AI-powered category detection from reviews (店舗名・住所・口コミから真のジャンルを特定)
 * STEP 1: Analyze target store and define 3-tier commercial zones
 * STEP 2: Generate category-specific search queries and execute via Places API
 * STEP 3: Classify competitors with detailed reasoning logic
 *
 * This approach combines:
 * - Gemini's intelligence (for category detection, analysis and classification)
 * - Places API's reliability (for actual search execution)
 * - Systematic process that works for ALL genres
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

export interface TargetStoreInput {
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

export interface CommercialZone {
  zone_type: 'primary' | 'secondary' | 'tertiary';
  description: string;
  search_radius_m: number;
  key_locations: string[];
}

export interface SearchQuery {
  query: string;
  zone: 'primary' | 'secondary' | 'tertiary';
  location?: { lat: number; lng: number };
  radius_m?: number;
}

export interface Step0CategoryDetection {
  category: string;
  concept: string;
  search_keywords: string[];
  confidence: 'high' | 'medium' | 'low';
  reasoning: string;
}

export interface Step1Analysis {
  target_store: {
    name: string;
    business_model: string;
    target_customers: string;
    unique_features: string[];
  };
  commercial_zones: CommercialZone[];
  competition_definition: {
    ultra_direct_criteria: string;
    regional_criteria: string;
    experiential_criteria: string;
  };
}

export interface Step2SearchExecution {
  queries_generated: number;
  queries_executed: number;
  total_candidates_found: number;
}

export interface CompetitorCandidate {
  place_id: string;
  name: string;
  formatted_address: string;
  location: { lat: number; lng: number };
  types: string[];
  rating?: number;
  user_ratings_total?: number;
  distance_m: number;
  found_via_query: string;
}

export interface ClassifiedCompetitor extends CompetitorCandidate {
  category: 'ultra_direct' | 'regional' | 'experiential';
  reasoning: string;
  zone: 'primary' | 'secondary' | 'tertiary';
}

export interface Step3Classification {
  ultra_direct: ClassifiedCompetitor[];
  regional: ClassifiedCompetitor[];
  experiential: ClassifiedCompetitor[];
}

export interface GeminiStrategicSearchResult {
  step0_category_detection: Step0CategoryDetection;
  step1_analysis: Step1Analysis;
  step2_search: Step2SearchExecution;
  step3_classification: Step3Classification;
  summary: {
    total_competitors: number;
    ultra_direct_count: number;
    regional_count: number;
    experiential_count: number;
  };
}

// ========================================
// STEP 0: AI-POWERED CATEGORY DETECTION FROM REVIEWS
// ========================================

const STEP0_SYSTEM_INSTRUCTION = `あなたは店舗のジャンル・コンセプト分析の専門家です。

店舗名、住所、口コミから、その店舗の**真のビジネスカテゴリとコンセプト**を特定してください。

重要なポイント：
1. Google Places Typesに騙されない（例: サウナ施設も"spa"タイプになる）
2. 店舗名だけでなく、**口コミの内容**から実態を判断する
3. 複合施設の場合、主要な業態を特定する
4. 検索キーワードは具体的で、そのジャンルに特化したものを選ぶ

例：
- 「サウナ」「ととのう」「水風呂」→ サウナ施設
- 「ヘッドスパ」「頭皮マッサージ」→ ヘッドスパ
- 「クラフトビール」「タップ」「ブルワリー」→ ビアバー
- 「ラーメン」「麺」「スープ」→ ラーメン店`;

const STEP0_PROMPT_TEMPLATE = (
  name: string,
  address: string,
  types: string[],
  reviews: Array<{ rating: number; text: string; time: number }>
) => `# 店舗情報
店舗名: ${name}
住所: ${address}
Google Places Types: ${types.join(', ')}

# 口コミ（最新${reviews.length}件）
${reviews.map((r, i) => `
## 口コミ ${i + 1} (評価: ${r.rating}/5)
${r.text}
`).join('\n')}

# タスク
この店舗の真のビジネスカテゴリ、コンセプト、検索キーワードを分析してください。

# 出力形式（JSON）
{
  "category": "サウナ",
  "concept": "都市型プレミアムサウナ施設。サウナ・水風呂・休憩を重視した「ととのう」体験を提供",
  "search_keywords": ["サウナ", "SAUNA", "さうな", "サウナ施設", "温浴施設"],
  "confidence": "high",
  "reasoning": "口コミに「サウナ最高」「ととのう」「水風呂が気持ちいい」などサウナ体験に関する言及が多数。Google Places Typeは'spa'だが、実態はサウナ専門施設"
}

JSONのみを出力してください。`;

async function executeStep0CategoryDetection(
  placeId: string,
  name: string,
  address: string,
  types: string[],
  placesApiKey: string,
  geminiApiKey: string
): Promise<Step0CategoryDetection> {
  console.log('\n' + '='.repeat(80));
  console.log('🔍 STEP 0: AI-POWERED CATEGORY DETECTION FROM REVIEWS');
  console.log('='.repeat(80));

  // Fetch place details with reviews from Places API
  const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=reviews&language=ja&key=${placesApiKey}`;
  const response = await fetch(detailsUrl);
  const data = await response.json();

  if (data.status !== 'OK' || !data.result?.reviews) {
    console.log('⚠️  No reviews available, falling back to name/types only');

    // Fallback: Use Gemini with just name and types
    const genAI = new GoogleGenerativeAI(geminiApiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: STEP0_SYSTEM_INSTRUCTION,
      generationConfig: {
        temperature: 0.3,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1000,
        responseMimeType: 'application/json'
      }
    });

    const fallbackPrompt = `店舗名: ${name}\n住所: ${address}\nGoogle Places Types: ${types.join(', ')}\n\n口コミがないため、店舗名とTypesからカテゴリを推測してください。\n\n出力形式（JSON）:\n{\n  "category": "サウナ",\n  "concept": "...",\n  "search_keywords": ["サウナ", "SAUNA"],\n  "confidence": "medium",\n  "reasoning": "..."\n}`;
    const result = await model.generateContent(fallbackPrompt);
    let text = result.response.text().trim();

    // Clean up markdown code blocks
    if (text.startsWith('```json')) {
      text = text.replace(/^```json\n/, '').replace(/\n```$/, '');
    } else if (text.startsWith('```')) {
      text = text.replace(/^```\n/, '').replace(/\n```$/, '');
    }

    try {
      return JSON.parse(text) as Step0CategoryDetection;
    } catch (error) {
      console.error('❌ Fallback: Failed to parse JSON:', error);
      console.log('Raw response:', text);
      throw new Error('Failed to parse fallback category detection');
    }
  }

  // Get最新10件のレビュー
  const reviews = data.result.reviews.slice(0, 10).map((r: any) => ({
    rating: r.rating,
    text: r.text,
    time: r.time
  }));

  console.log(`📝 Found ${reviews.length} reviews for analysis`);

  // Call Gemini for category detection
  const genAI = new GoogleGenerativeAI(geminiApiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: STEP0_SYSTEM_INSTRUCTION,
    generationConfig: {
      temperature: 0.3,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 2000,
      responseMimeType: 'application/json'
    }
  });

  const prompt = STEP0_PROMPT_TEMPLATE(name, address, types, reviews);
  const result = await model.generateContent(prompt);
  let text = result.response.text();

  console.log(`✅ Category detection complete (${text.length} chars)`);

  // Handle empty response (Gemini timeout or rate limit)
  if (!text || text.trim().length === 0) {
    console.log('⚠️  Empty response from Gemini, using name-based fallback');
    console.log('Raw response:', text);

    // Fallback: Extract category from name using simple pattern matching
    const nameLower = name.toLowerCase();
    let fallbackCategory = 'スパ'; // Default based on types

    if (nameLower.includes('sauna') || nameLower.includes('サウナ')) {
      fallbackCategory = 'サウナ';
    } else if (types.includes('restaurant')) {
      fallbackCategory = 'レストラン';
    } else if (types.includes('cafe')) {
      fallbackCategory = 'カフェ';
    }

    return {
      category: fallbackCategory,
      concept: `${fallbackCategory}施設`,
      search_keywords: [fallbackCategory],
      confidence: 'low',
      reasoning: 'Gemini API returned empty response, using name-based fallback'
    };
  }

  // Clean up Gemini response (remove markdown code blocks if present)
  text = text.trim();
  if (text.startsWith('```json')) {
    text = text.replace(/^```json\n/, '').replace(/\n```$/, '');
  } else if (text.startsWith('```')) {
    text = text.replace(/^```\n/, '').replace(/\n```$/, '');
  }

  let detection: Step0CategoryDetection;
  try {
    detection = JSON.parse(text) as Step0CategoryDetection;
  } catch (error) {
    console.error('❌ Failed to parse STEP 0 JSON response:', error);
    console.log('Raw response:', text);
    throw new Error('Failed to parse Gemini category detection response');
  }

  console.log(`📊 Detected Category: "${detection.category}"`);
  console.log(`💡 Concept: ${detection.concept}`);
  console.log(`🔑 Keywords: ${detection.search_keywords.join(', ')}`);
  console.log(`📈 Confidence: ${detection.confidence}`);
  console.log(`📝 Reasoning: ${detection.reasoning}`);

  return detection;
}

// ========================================
// STEP 1: ANALYZE & DEFINE ZONES
// ========================================

const STEP1_SYSTEM_INSTRUCTION = `あなたは店舗経営と競合リサーチの最強のプロフェッショナルです。

対象店舗の事業モデルを深く分析し、競合検出のための戦略的な商圏を定義してください。`;

const STEP1_PROMPT_TEMPLATE = (store: TargetStoreInput) => `
# 対象店舗情報
- 店舗名: ${store.name}
- カテゴリ: ${store.category}
- 住所: ${store.formatted_address}
- 位置: ${store.location.lat}, ${store.location.lng}
- 評価: ${store.rating || 'N/A'} (${store.user_ratings_total || 0}件)
- 価格帯: ${store.price_level ? '¥'.repeat(store.price_level) : 'N/A'}

# タスク
以下のステップで対象店舗を分析し、競合検出の戦略を立ててください。

## 1. 事業モデル分析
- この店舗のビジネスモデルは何か？
- ターゲット顧客層は誰か？
- この店舗のユニークな特徴は何か？

## 2. 3層商圏の定義
対象店舗の商圏を以下の3層に分けて定義してください：

### 一次商圏（Primary Zone）- 超直接競合
- 定義: 最も近接したエリア（徒歩5-10分圏内）
- 検索半径: 500-1000m
- 主要地点: 同じ駅、同じ商店街など

### 二次商圏（Secondary Zone）- 地域競合
- 定義: 同じ路線沿い、バス・電車でアクセス可能なエリア
- 検索半径: 1000-3000m
- 主要地点: 隣接駅、同じ区内の主要エリアなど

### 三次商圏（Tertiary Zone）- コンセプト・広域競合
- 定義: 距離は離れているがコンセプトが類似する広域エリア
- 検索半径: 3000-10000m
- 主要地点: ターミナル駅、特徴的なエリアなど

## 3. 競合分類の基準定義
- 超直接競合（Ultra Direct）: どのような条件の店舗か？
- 地域競合（Regional）: どのような条件の店舗か？
- コンセプト・広域競合（Experiential）: どのような条件の店舗か？

# 出力形式（JSON）
{
  "target_store": {
    "name": "店舗名",
    "business_model": "ビジネスモデルの説明",
    "target_customers": "ターゲット顧客層",
    "unique_features": ["特徴1", "特徴2", "特徴3"]
  },
  "commercial_zones": [
    {
      "zone_type": "primary",
      "description": "一次商圏の説明",
      "search_radius_m": 1000,
      "key_locations": ["学芸大学駅", "学芸大学商店街"]
    },
    {
      "zone_type": "secondary",
      "description": "二次商圏の説明",
      "search_radius_m": 3000,
      "key_locations": ["中目黒駅", "祐天寺駅", "自由が丘駅"]
    },
    {
      "zone_type": "tertiary",
      "description": "三次商圏の説明",
      "search_radius_m": 10000,
      "key_locations": ["渋谷", "恵比寿", "代官山"]
    }
  ],
  "competition_definition": {
    "ultra_direct_criteria": "超直接競合の定義",
    "regional_criteria": "地域競合の定義",
    "experiential_criteria": "広域競合の定義"
  }
}

JSONのみを出力してください。マークダウンコードブロックは使用しないでください。
`;

async function executeStep1Analysis(
  store: TargetStoreInput,
  geminiApiKey: string
): Promise<Step1Analysis> {
  console.log('\n' + '='.repeat(80));
  console.log('📊 STEP 1: TARGET STORE ANALYSIS & COMMERCIAL ZONE DEFINITION');
  console.log('='.repeat(80));

  const genAI = new GoogleGenerativeAI(geminiApiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: STEP1_SYSTEM_INSTRUCTION,
    generationConfig: {
      temperature: 0.3,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json'
    }
  });

  const prompt = STEP1_PROMPT_TEMPLATE(store);
  const result = await model.generateContent(prompt);
  const response = result.response;
  let text = response.text();

  console.log(`✅ Analysis complete (${text.length} chars)`);

  // Clean up markdown code blocks
  text = text.trim();
  if (text.startsWith('```json')) {
    text = text.replace(/^```json\n/, '').replace(/\n```$/, '');
  } else if (text.startsWith('```')) {
    text = text.replace(/^```\n/, '').replace(/\n```$/, '');
  }

  let analysis: Step1Analysis;
  try {
    analysis = JSON.parse(text);
  } catch (error) {
    console.error('❌ Failed to parse STEP 1 JSON response:', error);
    console.log('Raw response (first 1000 chars):', text.substring(0, 1000));
    console.log('Raw response (last 200 chars):', text.substring(text.length - 200));

    // Try to fix common JSON issues
    console.log('⚠️  Attempting to repair malformed JSON...');

    // Find the last complete object or array before the truncation
    let fixedText = text.trim();

    // If JSON ends mid-string, try to close it
    const openBraces = (fixedText.match(/\{/g) || []).length;
    const closeBraces = (fixedText.match(/\}/g) || []).length;
    const openBrackets = (fixedText.match(/\[/g) || []).length;
    const closeBrackets = (fixedText.match(/\]/g) || []).length;

    // Remove incomplete trailing content (after last complete value)
    // Find the last complete value by looking for the last properly closed structure
    const lastCompletePos = Math.max(
      fixedText.lastIndexOf('},'),
      fixedText.lastIndexOf('],'),
      fixedText.lastIndexOf('",'),
      fixedText.lastIndexOf('},\n'),
      fixedText.lastIndexOf('],\n')
    );

    if (lastCompletePos > 0 && lastCompletePos < fixedText.length - 10) {
      // Truncate after the last complete element
      fixedText = fixedText.substring(0, lastCompletePos + 1);
      console.log(`  Truncated incomplete content at position ${lastCompletePos}`);
    }

    // Close unclosed arrays
    for (let i = 0; i < openBrackets - closeBrackets; i++) {
      fixedText += ']';
    }

    // Close unclosed objects
    for (let i = 0; i < openBraces - closeBraces; i++) {
      fixedText += '}';
    }

    try {
      console.log('  Trying to parse repaired JSON...');
      analysis = JSON.parse(fixedText);
      console.log('✅ Successfully repaired and parsed JSON');
    } catch (repairError) {
      console.error('❌ Failed to repair JSON:', repairError);
      throw new Error('Failed to parse Gemini STEP 1 analysis response');
    }
  }

  console.log('\n📍 Commercial Zones Defined:');
  analysis.commercial_zones.forEach(zone => {
    console.log(`  ${zone.zone_type.toUpperCase()}: ${zone.description} (${zone.search_radius_m}m)`);
    console.log(`    Key locations: ${zone.key_locations.join(', ')}`);
  });

  return analysis;
}

// ========================================
// STEP 2: GENERATE QUERIES & EXECUTE SEARCH
// ========================================

/**
 * 全ジャンル対応の検索キーワード抽出
 * Google Maps Typesからキーワードを生成
 */
function extractCategoryKeywords(category: string, types?: string[]): string[] {
  const keywords: string[] = [];

  // カテゴリをそのまま使用
  keywords.push(category);

  // 【最優先】カテゴリ名から専門キーワード推測（部分一致）
  const categoryMap: { [key: string]: string[] } = {
    'サウナ': ['サウナ', 'SAUNA', 'さうな', 'サウナ施設'],
    '銭湯': ['銭湯', '湯', '公衆浴場'],
    '温泉': ['温泉', 'スパ', '温浴施設'],
    'ラーメン': ['ラーメン', 'らーめん', '麺屋', '中華そば', 'ラーメン店'],
    'カフェ': ['カフェ', 'コーヒー', '喫茶店', 'カフェレストラン'],
    'イタリアン': ['イタリアン', 'イタリア料理', 'ピザ', 'パスタ', 'イタリアンレストラン'],
    '焼肉': ['焼肉', '焼き肉', 'ホルモン', '炭火焼肉', '焼肉店'],
    '居酒屋': ['居酒屋', '酒場', 'ビストロ', '居酒屋・ダイニングバー'],
    'バー': ['バー', 'バル', 'ワインバー', 'カクテルバー', 'スタンディングバー'],
    'ビール': ['クラフトビール', 'ブルワリー', 'ビアバー', 'タップルーム', 'ビアホール'],
    'ブルワリー': ['ブルワリー', 'ブルーパブ', 'ビール醸造所', 'タップルーム'],
    '寿司': ['寿司', '鮨', '寿司屋', '回転寿司'],
    '和食': ['和食', '日本料理', '和食レストラン'],
    'フレンチ': ['フレンチ', 'フランス料理', 'ビストロ'],
    '中華': ['中華', '中国料理', '中華料理'],
    '韓国': ['韓国料理', '韓国', 'コリアン'],
    '美容': ['美容院', 'ヘアサロン', '美容室', 'サロン'],
    'ネイル': ['ネイルサロン', 'ネイル', 'ネイルケア'],
    'ジム': ['ジム', 'フィットネス', 'トレーニングジム', 'スポーツジム'],
    'ヨガ': ['ヨガ', 'ヨガスタジオ', 'ピラティス'],
    '歯科': ['歯医者', '歯科', 'デンタルクリニック', '歯科医院'],
    '整体': ['整体', 'マッサージ', '整骨院', '接骨院'],
    'パン': ['パン屋', 'ベーカリー', 'パン'],
    'スイーツ': ['スイーツ', 'ケーキ', '洋菓子', 'パティスリー']
  };

  let categoryMatched = false;
  for (const [key, values] of Object.entries(categoryMap)) {
    if (category.includes(key)) {
      keywords.push(...values);
      categoryMatched = true;
      console.log(`✅ Category keywords matched for "${category}": ${values.join(', ')}`);
      break;
    }
  }

  // 【次点】カテゴリマップにマッチしなかった場合のみ、Google Places typesから推測
  if (!categoryMatched && types && types.length > 0) {
    const typeKeywordMap: { [key: string]: string[] } = {
      'restaurant': ['レストラン', '飲食店'],
      'cafe': ['カフェ', 'コーヒー', '喫茶店'],
      'bar': ['バー', 'バル'],
      'food': ['食事', 'グルメ'],
      'bakery': ['パン屋', 'ベーカリー'],
      'beauty_salon': ['美容院', 'ヘアサロン', '美容室'],
      'hair_care': ['美容院', 'ヘアサロン'],
      'spa': ['スパ', 'エステ', 'サロン'],
      'gym': ['ジム', 'フィットネス', 'トレーニング'],
      'dentist': ['歯医者', '歯科', 'デンタル'],
      'doctor': ['病院', 'クリニック', '医院'],
      'store': ['店', 'ショップ'],
      'lodging': ['ホテル', '宿泊'],
      'pharmacy': ['薬局', 'ドラッグストア']
    };

    types.forEach(type => {
      if (typeKeywordMap[type]) {
        keywords.push(...typeKeywordMap[type]);
        console.log(`ℹ️ Type keywords added from "${type}": ${typeKeywordMap[type].join(', ')}`);
      }
    });
  }

  // 重複削除
  const uniqueKeywords = [...new Set(keywords)].slice(0, 5);
  console.log(`📝 Final keywords for "${category}": ${uniqueKeywords.join(', ')}`);
  return uniqueKeywords;
}

function generateSearchQueries(
  store: TargetStoreInput,
  analysis: Step1Analysis,
  step0Keywords?: string[]
): SearchQuery[] {
  console.log('\n' + '='.repeat(80));
  console.log('🔍 STEP 2A: GENERATING SEARCH QUERIES');
  console.log('='.repeat(80));

  const queries: SearchQuery[] = [];

  // Use STEP 0 keywords if available, otherwise fallback to rule-based extraction
  const categoryKeywords = step0Keywords && step0Keywords.length > 0
    ? step0Keywords
    : extractCategoryKeywords(store.category, store.types);

  if (step0Keywords && step0Keywords.length > 0) {
    console.log(`✅ Using STEP 0 AI-detected keywords: ${categoryKeywords.join(', ')}`);
  } else {
    console.log(`📝 Using rule-based keywords for "${store.category}": ${categoryKeywords.join(', ')}`);
  }

  // Generate queries for each zone
  analysis.commercial_zones.forEach(zone => {
    // For each key location in the zone
    zone.key_locations.forEach(location => {
      // Generate queries with different keyword variations
      categoryKeywords.forEach(keyword => {
        queries.push({
          query: `${location} ${keyword}`,
          zone: zone.zone_type,
          location: store.location,
          radius_m: zone.search_radius_m
        });
      });
    });

    // Also add radius-based search centered on target store
    categoryKeywords.slice(0, 3).forEach(keyword => {
      queries.push({
        query: keyword,
        zone: zone.zone_type,
        location: store.location,
        radius_m: zone.search_radius_m
      });
    });
  });

  // 💰 COST OPTIMIZATION: Remove duplicate queries to reduce API calls
  const uniqueQueriesMap = new Map<string, SearchQuery>();
  queries.forEach(q => {
    // Use query text + radius as unique key
    const key = `${q.query}_${q.radius_m}`;
    if (!uniqueQueriesMap.has(key)) {
      uniqueQueriesMap.set(key, q);
    }
  });

  const uniqueQueries = Array.from(uniqueQueriesMap.values());

  // 🎯 ACCURACY OPTIMIZATION: Prioritize queries by zone (primary → secondary → tertiary)
  // This ensures important nearby competitors are found before early termination
  const zonePriority = { 'primary': 1, 'secondary': 2, 'tertiary': 3 };
  uniqueQueries.sort((a, b) => {
    // Sort by zone priority first
    const zoneDiff = zonePriority[a.zone] - zonePriority[b.zone];
    if (zoneDiff !== 0) return zoneDiff;

    // Then by radius (smaller radius = closer = higher priority)
    return a.radius_m - b.radius_m;
  });

  console.log(`✅ Generated ${queries.length} search queries → ${uniqueQueries.length} unique queries (removed ${queries.length - uniqueQueries.length} duplicates)`);
  console.log(`💰 Cost savings from deduplication: ${queries.length - uniqueQueries.length} queries × $0.032 = $${((queries.length - uniqueQueries.length) * 0.032).toFixed(3)}`);
  console.log(`🎯 Query execution order: Primary zone → Secondary zone → Tertiary zone`);

  uniqueQueries.slice(0, 5).forEach(q => {
    console.log(`  - "${q.query}" (${q.zone}, ${q.radius_m}m)`);
  });
  if (uniqueQueries.length > 5) {
    console.log(`  ... and ${uniqueQueries.length - 5} more queries`);
  }

  return uniqueQueries;
}

async function executePlacesSearchQueries(
  queries: SearchQuery[],
  placesApiKey: string,
  maxResults: number = 60
): Promise<{ candidates: CompetitorCandidate[]; queries_executed: number }> {
  console.log('\n' + '='.repeat(80));
  console.log('🔍 STEP 2B: EXECUTING PLACES API SEARCHES');
  console.log('='.repeat(80));
  console.log(`Target: ${maxResults} candidates from ${queries.length} queries`);

  const candidates: CompetitorCandidate[] = [];
  const seenPlaceIds = new Set<string>();
  let queriesExecuted = 0;
  let skippedQueries = 0;

  // 💰 COST OPTIMIZATION: Execute queries until we have enough candidates
  for (const query of queries) {
    // Early termination when target reached
    if (candidates.length >= maxResults) {
      skippedQueries = queries.length - queriesExecuted;
      console.log(`✅ Target reached (${candidates.length}/${maxResults} candidates) after ${queriesExecuted} queries`);
      console.log(`💰 Skipped ${skippedQueries} remaining queries (cost savings: $${(skippedQueries * 0.032).toFixed(3)} ≈ ¥${(skippedQueries * 0.032 * 150).toFixed(2)})`);
      break;
    }

    try {
      // Use Places API Text Search
      const url = new URL('https://maps.googleapis.com/maps/api/place/textsearch/json');
      url.searchParams.set('query', query.query);
      url.searchParams.set('key', placesApiKey);
      url.searchParams.set('language', 'ja');

      if (query.location && query.radius_m) {
        url.searchParams.set('location', `${query.location.lat},${query.location.lng}`);
        url.searchParams.set('radius', query.radius_m.toString());
      }

      const response = await fetch(url.toString());
      const data = await response.json();

      queriesExecuted++;

      if (data.status === 'OK' && data.results) {
        let addedFromThisQuery = 0;
        for (const result of data.results) {
          // Skip if already seen
          if (seenPlaceIds.has(result.place_id)) {
            continue;
          }

          seenPlaceIds.add(result.place_id);

          const distance = query.location ? calculateDistance(
            query.location,
            { lat: result.geometry.location.lat, lng: result.geometry.location.lng }
          ) : 0;

          candidates.push({
            place_id: result.place_id,
            name: result.name,
            formatted_address: result.formatted_address || '',
            location: {
              lat: result.geometry.location.lat,
              lng: result.geometry.location.lng
            },
            types: result.types || [],
            rating: result.rating,
            user_ratings_total: result.user_ratings_total,
            distance_m: Math.round(distance),
            found_via_query: query.query
          });

          addedFromThisQuery++;

          // Early termination within results loop
          if (candidates.length >= maxResults) {
            break;
          }
        }
        console.log(`  Query ${queriesExecuted}/${queries.length}: "${query.query}" → +${addedFromThisQuery} candidates (total: ${candidates.length}/${maxResults})`);
      } else {
        console.log(`  Query ${queriesExecuted}/${queries.length}: "${query.query}" → No results (${data.status})`);
      }

      // Rate limiting
      await new Promise(resolve => setTimeout(resolve, 50));

    } catch (error: any) {
      console.warn(`⚠️  Query ${queriesExecuted + 1} failed: "${query.query}" - ${error.message}`);
    }
  }

  const totalCost = queriesExecuted * 0.032;
  const savedCost = skippedQueries * 0.032;

  console.log(`\n✅ Search complete: ${candidates.length} unique candidates from ${queriesExecuted} queries`);
  console.log(`💰 API Cost: ${queriesExecuted} queries × $0.032 = $${totalCost.toFixed(3)} (¥${(totalCost * 150).toFixed(2)})`);
  if (skippedQueries > 0) {
    console.log(`💰 Cost saved by early termination: $${savedCost.toFixed(3)} (¥${(savedCost * 150).toFixed(2)})`);
  }

  return { candidates, queries_executed: queriesExecuted };
}

function calculateDistance(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (from.lat * Math.PI) / 180;
  const φ2 = (to.lat * Math.PI) / 180;
  const Δφ = ((to.lat - from.lat) * Math.PI) / 180;
  const Δλ = ((to.lng - from.lng) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

// ========================================
// STEP 3: CLASSIFY WITH REASONING
// ========================================

const STEP3_SYSTEM_INSTRUCTION = `あなたは店舗経営と競合リサーチの最強のプロフェッショナルです。

候補店舗リストを受け取り、それぞれの競合性質を分析して3つのカテゴリーに分類してください。`;

const STEP3_PROMPT_TEMPLATE = (
  store: TargetStoreInput,
  analysis: Step1Analysis,
  candidates: CompetitorCandidate[]
) => `
# 対象店舗
- 店舗名: ${store.name}
- カテゴリ: ${store.category}
- 住所: ${store.formatted_address}

# 事業モデル分析
${JSON.stringify(analysis.target_store, null, 2)}

# 競合分類の基準
- 超直接競合: ${analysis.competition_definition.ultra_direct_criteria}
- 地域競合: ${analysis.competition_definition.regional_criteria}
- コンセプト・広域競合: ${analysis.competition_definition.experiential_criteria}

# 候補店舗リスト（${candidates.length}店舗）
${JSON.stringify(candidates.map(c => ({
  place_id: c.place_id,
  name: c.name,
  address: c.formatted_address,
  distance_m: c.distance_m,
  rating: c.rating,
  types: c.types
})), null, 2)}

# タスク
各候補店舗を以下の3カテゴリーに分類し、分類理由を詳しく説明してください：

1. **ultra_direct（超直接競合）**: 立地・コンセプト・ターゲットが最も近く、顧客を直接奪い合う
2. **regional（地域競合）**: 地域圏内で類似機能を持ち、代替対象となり得る
3. **experiential（コンセプト・広域競合）**: 距離は離れているがコンセプトが近く、広域から競合

各店舗について、なぜそのカテゴリーに分類したか（立地・ターゲット・サービスの類似性など）を具体的に記述してください。

# 出力形式（JSON）
{
  "classifications": [
    {
      "place_id": "ChIJ...",
      "category": "ultra_direct",
      "reasoning": "学芸大学駅から徒歩3分と極めて近く、同じクラフトビール専門店として直接的な競合関係にある。ターゲット顧客層も重複している。",
      "zone": "primary"
    },
    ...
  ]
}

JSONのみを出力してください。マークダウンコードブロックは使用しないでください。
`;

async function executeStep3Classification(
  store: TargetStoreInput,
  analysis: Step1Analysis,
  candidates: CompetitorCandidate[],
  geminiApiKey: string
): Promise<Step3Classification> {
  console.log('\n' + '='.repeat(80));
  console.log('🎯 STEP 3: COMPETITOR CLASSIFICATION WITH REASONING');
  console.log('='.repeat(80));

  const genAI = new GoogleGenerativeAI(geminiApiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: STEP3_SYSTEM_INSTRUCTION,
    generationConfig: {
      temperature: 0.3,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 32000,
      responseMimeType: 'application/json'
    }
  });

  const prompt = STEP3_PROMPT_TEMPLATE(store, analysis, candidates);
  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();

  console.log(`✅ Classification complete (${text.length} chars)`);

  let classificationData: { classifications: Array<{
    place_id: string;
    category: 'ultra_direct' | 'regional' | 'experiential';
    reasoning: string;
    zone: 'primary' | 'secondary' | 'tertiary';
  }> };

  try {
    classificationData = JSON.parse(text);
  } catch (error) {
    console.error('❌ Failed to parse classification JSON:', error);
    console.log('Raw response (first 1000 chars):', text.substring(0, 1000));
    console.log('Raw response (last 200 chars):', text.substring(text.length - 200));

    // Try to fix common JSON issues
    console.log('⚠️  Attempting to repair malformed classification JSON...');

    let fixedText = text.trim();

    // If JSON ends mid-string, try to close it
    const openBraces = (fixedText.match(/\{/g) || []).length;
    const closeBraces = (fixedText.match(/\}/g) || []).length;
    const openBrackets = (fixedText.match(/\[/g) || []).length;
    const closeBrackets = (fixedText.match(/\]/g) || []).length;

    // Find the last complete classification object
    const lastCompletePos = Math.max(
      fixedText.lastIndexOf('},'),
      fixedText.lastIndexOf('},\n')
    );

    if (lastCompletePos > 0 && lastCompletePos < fixedText.length - 10) {
      // Truncate after the last complete element
      fixedText = fixedText.substring(0, lastCompletePos + 1);
      console.log(`  Truncated incomplete content at position ${lastCompletePos}`);
    }

    // Close unclosed arrays
    for (let i = 0; i < openBrackets - closeBrackets; i++) {
      fixedText += ']';
    }

    // Close unclosed objects
    for (let i = 0; i < openBraces - closeBraces; i++) {
      fixedText += '}';
    }

    try {
      console.log('  Trying to parse repaired classification JSON...');
      classificationData = JSON.parse(fixedText);
      console.log('✅ Successfully repaired and parsed classification JSON');
    } catch (repairError) {
      console.error('❌ Failed to repair classification JSON:', repairError);
      throw new Error('Failed to parse Gemini classification response');
    }
  }

  if (!classificationData.classifications || !Array.isArray(classificationData.classifications)) {
    console.error('❌ Invalid classification data structure:', classificationData);
    throw new Error('Gemini returned invalid classification format');
  }

  // Merge classifications with candidate data
  const classifiedCompetitors: ClassifiedCompetitor[] = [];

  for (const classification of classificationData.classifications) {
    const candidate = candidates.find(c => c.place_id === classification.place_id);
    if (candidate) {
      classifiedCompetitors.push({
        ...candidate,
        category: classification.category,
        reasoning: classification.reasoning,
        zone: classification.zone
      });
    }
  }

  // Split by category
  const ultra_direct = classifiedCompetitors.filter(c => c.category === 'ultra_direct');
  const regional = classifiedCompetitors.filter(c => c.category === 'regional');
  const experiential = classifiedCompetitors.filter(c => c.category === 'experiential');

  console.log('\n📊 Classification Results:');
  console.log(`  Ultra Direct: ${ultra_direct.length} stores`);
  console.log(`  Regional: ${regional.length} stores`);
  console.log(`  Experiential: ${experiential.length} stores`);

  return {
    ultra_direct,
    regional,
    experiential
  };
}

// ========================================
// MAIN PIPELINE
// ========================================

export async function runGeminiStrategicSearch(
  store: TargetStoreInput,
  geminiApiKey: string,
  placesApiKey: string,
  maxResults: number = 30
): Promise<GeminiStrategicSearchResult> {
  console.log('\n' + '='.repeat(80));
  console.log('🚀 GEMINI STRATEGIC SEARCH PIPELINE (4-STEP)');
  console.log('='.repeat(80));
  console.log(`Target: ${store.name}`);
  console.log(`Initial Category: ${store.category}`);
  console.log(`Max Results: ${maxResults}`);
  console.log('='.repeat(80));

  // STEP 0: AI-powered category detection from reviews
  let step0Detection: Step0CategoryDetection;
  let updatedStore = store;
  let step0Keywords: string[];

  try {
    step0Detection = await executeStep0CategoryDetection(
      store.place_id,
      store.name,
      store.formatted_address,
      store.types,
      placesApiKey,
      geminiApiKey
    );

    // Update category with AI-detected category
    updatedStore = {
      ...store,
      category: step0Detection.category
    };

    step0Keywords = step0Detection.search_keywords;
    console.log(`\n🔄 Category updated: "${store.category}" → "${step0Detection.category}"`);
  } catch (error) {
    console.warn('⚠️  STEP 0 AI detection failed, falling back to rule-based category');
    console.log(`📊 Using category: "${store.category}"`);

    // Fallback to rule-based keywords
    step0Keywords = extractCategoryKeywords(store.category, store.types);
    console.log(`🔑 Keywords: ${step0Keywords.join(', ')}`);

    step0Detection = {
      category: store.category,
      concept: `${store.category}施設`,
      search_keywords: step0Keywords,
      confidence: 'medium' as const,
      reasoning: 'Fallback: Rule-based category detection from store name and types'
    };
  }

  // STEP 1: Analyze target store and define commercial zones
  const step1Analysis = await executeStep1Analysis(updatedStore, geminiApiKey);

  // STEP 2A: Generate search queries using keywords
  const searchQueries = generateSearchQueries(
    updatedStore,
    step1Analysis,
    step0Keywords
  );

  // STEP 2B: Execute searches via Places API
  const { candidates, queries_executed } = await executePlacesSearchQueries(
    searchQueries,
    placesApiKey,
    maxResults
  );

  const step2Search: Step2SearchExecution = {
    queries_generated: searchQueries.length,
    queries_executed,
    total_candidates_found: candidates.length
  };

  // STEP 3: Classify candidates with detailed reasoning
  const step3Classification = await executeStep3Classification(
    updatedStore,
    step1Analysis,
    candidates,
    geminiApiKey
  );

  const total_competitors =
    step3Classification.ultra_direct.length +
    step3Classification.regional.length +
    step3Classification.experiential.length;

  console.log('\n' + '='.repeat(80));
  console.log('✅ GEMINI STRATEGIC SEARCH COMPLETE');
  console.log('='.repeat(80));
  console.log(`Total Competitors: ${total_competitors}`);
  console.log(`  - Ultra Direct: ${step3Classification.ultra_direct.length}`);
  console.log(`  - Regional: ${step3Classification.regional.length}`);
  console.log(`  - Experiential: ${step3Classification.experiential.length}`);
  console.log('='.repeat(80) + '\n');

  return {
    step0_category_detection: step0Detection,
    step1_analysis: step1Analysis,
    step2_search: step2Search,
    step3_classification: step3Classification,
    summary: {
      total_competitors,
      ultra_direct_count: step3Classification.ultra_direct.length,
      regional_count: step3Classification.regional.length,
      experiential_count: step3Classification.experiential.length
    }
  };
}
