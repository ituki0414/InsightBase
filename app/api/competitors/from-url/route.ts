// app/api/competitors/from-url/route.ts
// API endpoint to detect competitors from Google Maps URL

import { NextRequest, NextResponse } from 'next/server';
import { getPlaceDetailsFromUrl, normalizeMapInput } from '@/lib/utils/maps-url-parser';
import { runGeminiStrategicPipeline } from '@/lib/competitor-detection/gemini-strategic-pipeline';
import { getCache, setCache, clearExpiredCache } from '@/lib/cache/file-cache';

/**
 * Google Places Typesと店舗名からカテゴリを自動検出
 */
function detectCategoryFromTypes(types?: string[], name?: string): string {
  if (!types || types.length === 0) {
    return name || '店舗';
  }

  // Google Places Typesからカテゴリへのマッピング
  const typeMap: { [key: string]: string } = {
    'restaurant': 'レストラン',
    'cafe': 'カフェ',
    'bar': 'バー',
    'bakery': 'パン屋',
    'beauty_salon': '美容院',
    'hair_care': '美容院',
    'spa': 'スパ',
    'gym': 'ジム',
    'dentist': '歯科',
    'doctor': '病院',
    'hospital': '病院',
    'pharmacy': '薬局',
    'store': 'ストア',
    'supermarket': 'スーパー',
    'convenience_store': 'コンビニ',
    'clothing_store': 'アパレル',
    'shoe_store': '靴店',
    'book_store': '書店',
    'electronics_store': '家電量販店',
    'furniture_store': '家具店',
    'home_goods_store': '雑貨店',
    'jewelry_store': '宝石店',
    'pet_store': 'ペットショップ',
    'florist': '花屋',
    'hardware_store': 'ホームセンター',
    'laundry': 'クリーニング店',
    'car_repair': '自動車修理',
    'gas_station': 'ガソリンスタンド',
    'parking': '駐車場',
    'lodging': 'ホテル',
    'hotel': 'ホテル',
    'meal_takeaway': 'テイクアウト',
    'meal_delivery': 'デリバリー',
    'night_club': 'ナイトクラブ',
    'movie_theater': '映画館',
    'library': '図書館',
    'school': '学校',
    'university': '大学',
    'tourist_attraction': '観光地',
    'museum': '美術館・博物館',
    'art_gallery': 'ギャラリー',
    'church': '教会',
    'mosque': 'モスク',
    'synagogue': 'シナゴーグ',
    'hindu_temple': 'ヒンドゥー寺院',
    'bank': '銀行',
    'atm': 'ATM',
    'post_office': '郵便局',
    'accounting': '会計事務所',
    'lawyer': '法律事務所',
    'insurance_agency': '保険代理店',
    'real_estate_agency': '不動産'
  };

  // 【最優先】店舗名からカテゴリを推測
  if (name) {
    const namePatterns: { [key: string]: string } = {
      'サウナ': 'サウナ',
      'SAUNA': 'サウナ',
      'SAUNAS': 'サウナ',
      'さうな': 'サウナ',
      '銭湯': '銭湯',
      '温泉': '温泉',
      'ラーメン': 'ラーメン',
      'らーめん': 'ラーメン',
      '麺屋': 'ラーメン',
      'カフェ': 'カフェ',
      'CAFE': 'カフェ',
      'コーヒー': 'カフェ',
      '喫茶': 'カフェ',
      '焼肉': '焼肉',
      '寿司': '寿司',
      '鮨': '寿司',
      '居酒屋': '居酒屋',
      'バー': 'バー',
      'BAR': 'バー',
      'ビール': 'ビアバー',
      'ブルワリー': 'ブルワリー',
      'BREWERY': 'ブルワリー',
      '美容': '美容院',
      'ヘアサロン': '美容院',
      'ジム': 'ジム',
      'フィットネス': 'ジム',
      'GYM': 'ジム'
    };

    for (const [pattern, category] of Object.entries(namePatterns)) {
      if (name.toUpperCase().includes(pattern.toUpperCase())) {
        console.log(`✅ Category detected from name "${name}": "${category}" (matched pattern: "${pattern}")`);
        return category;
      }
    }
  }

  // 【次点】Google Places Typesからマッチング
  for (const type of types) {
    if (typeMap[type]) {
      console.log(`✅ Category detected from type "${type}": "${typeMap[type]}"`);
      return typeMap[type];
    }
  }

  // フォールバック: 最初のtypeを使用
  console.log(`⚠️ No specific category detected, using first type: "${types[0] || '店舗'}"`);
  return types[0] || '店舗';
}

export async function POST(request: NextRequest) {
  console.log('\n================================================================================');
  console.log('🎯 COMPETITOR DETECTION FROM GOOGLE MAPS URL');
  console.log('================================================================================');

  try {
    const body = await request.json();
    let { maps_url, category, maxResults = 20 } = body;

    if (!maps_url) {
      return NextResponse.json(
        { success: false, error: 'maps_url is required' },
        { status: 400 }
      );
    }

    // Normalize input - convert place_id to URL if needed
    const originalInput = maps_url;
    maps_url = normalizeMapInput(maps_url);

    console.log('Original Input:', originalInput);
    if (originalInput !== maps_url) {
      console.log('➡️  Converted to Maps URL:', maps_url);
    }
    console.log('Category:', category);

    // Get API key
    const apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_PLACES_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'GOOGLE_MAPS_API_KEY not configured' },
        { status: 500 }
      );
    }

    // Step 1: Extract place details from Maps URL
    console.log('\n📍 STEP 1: Extracting place details from URL...');
    const placeDetails = await getPlaceDetailsFromUrl(maps_url, apiKey);

    if (!placeDetails) {
      return NextResponse.json(
        { success: false, error: 'Could not extract place details from URL' },
        { status: 400 }
      );
    }

    console.log('✅ Place details extracted:');
    console.log('   Name:', placeDetails.name);
    console.log('   Address:', placeDetails.formatted_address);
    console.log('   Place ID:', placeDetails.place_id);

    // Auto-detect category from types if not provided
    if (!category) {
      category = detectCategoryFromTypes(placeDetails.types, placeDetails.name);
      console.log(`🔍 Auto-detected category: "${category}" from types: ${placeDetails.types?.join(', ')}`);
    }

    // Step 2: Check cache before running pipeline
    const cacheKey = `competitor_analysis_${placeDetails.place_id}_${category}_${maxResults}`;

    // 🔧 Development mode: Skip cache to see changes immediately
    const isDevelopment = process.env.NODE_ENV === 'development';
    const skipCache = isDevelopment || process.env.SKIP_CACHE === 'true';

    // Clear expired cache entries periodically
    await clearExpiredCache();

    // Try to get from cache (skip in development)
    const cachedResult = !skipCache ? await getCache(cacheKey) : null;
    let result;

    if (cachedResult) {
      console.log('✅ Using cached result (API cost: ¥0)');
      result = cachedResult;
    } else {
      if (skipCache && !isDevelopment) {
        console.log('⚠️  Cache skipped by SKIP_CACHE environment variable');
      } else if (isDevelopment) {
        console.log('🔧 Development mode: Cache disabled for testing');
      }
      // Step 2: Run Gemini Strategic pipeline (3-step systematic process)
      console.log('\n📊 STEP 2: Running Gemini Strategic competitor detection pipeline...');
      const pipelineInput = {
        place_id: placeDetails.place_id,
        name: placeDetails.name,
        location: placeDetails.location,
        types: placeDetails.types,
        formatted_address: placeDetails.formatted_address,
        rating: placeDetails.rating,
        user_ratings_total: placeDetails.user_ratings_total,
        price_level: placeDetails.price_level,
        category,
        maxResults
      };

      result = await runGeminiStrategicPipeline(pipelineInput);

      // Save to cache
      await setCache(cacheKey, result);
    }

    console.log('\n================================================================================');
    console.log('✅ COMPETITOR DETECTION COMPLETE');
    console.log('Total competitors:', result.competitors.ultra_direct.length + result.competitors.regional.length + result.competitors.experiential.length);
    console.log('  Ultra Direct:', result.competitors.ultra_direct.length);
    console.log('  Regional:', result.competitors.regional.length);
    console.log('  Experiential:', result.competitors.experiential.length);
    console.log('================================================================================\n');

    return NextResponse.json({
      success: true,
      target_store: {
        place_id: placeDetails.place_id,
        name: placeDetails.name,
        formatted_address: placeDetails.formatted_address,
        location: placeDetails.location,
        types: placeDetails.types,
        rating: placeDetails.rating,
        user_ratings_total: placeDetails.user_ratings_total
      },
      detection_strategy: result.detection_strategy,
      competitors: {
        direct: result.competitors.ultra_direct,
        regional: result.competitors.regional,
        experiential: result.competitors.experiential
      },
      stats: {
        queries_generated: result.step2_search.queries_generated,
        queries_executed: result.step2_search.queries_executed,
        candidates_found: result.step2_search.candidates_found,
        direct_competitors: result.competitors.ultra_direct.length,
        regional_competitors: result.competitors.regional.length,
        experiential_competitors: result.competitors.experiential.length
      },
      pipeline_details: {
        step1_analysis: result.step1_analysis,
        step2_search: result.step2_search,
        step3_classification: result.step3_classification,
        enrichment: result.enrichment
      }
    });
  } catch (error: any) {
    console.error('❌ Competitor detection error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Internal server error',
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}
