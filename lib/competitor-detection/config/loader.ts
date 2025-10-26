// YAML設定ローダー
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

export interface TravelMode {
  iso_minutes: number;
}

export interface SignalsWeight {
  iso_overlap: number;
  topic_similarity: number;
  price_distance: number;
  hours_overlap: number;
  pop_adj: number;
  brand_cannibal: number;
}

export interface CategoryConfig {
  category: string;
  travel_modes: {
    walk?: TravelMode;
    bike?: TravelMode;
    transit?: TravelMode;
  };
  price_band: {
    currency: string;
    bands: number[];
  };
  hours_overlap_min: number;
  must_have_subcategories: string[];
  nearby_ok_subcategories: string[];
  deny_keywords: string[];
  synonyms: string[][];
  signals_weight: SignalsWeight;
}

const CONFIG_CACHE = new Map<string, CategoryConfig>();

/**
 * 業態別設定をYAMLから読み込み
 */
export function loadCategoryConfig(category: string): CategoryConfig {
  // キャッシュチェック
  if (CONFIG_CACHE.has(category)) {
    return CONFIG_CACHE.get(category)!;
  }

  // Next.js環境ではprocess.cwd()を使用
  const configPath = path.join(
    process.cwd(),
    'lib',
    'competitor-detection',
    'config',
    'categories',
    `${category}.yaml`
  );

  try {
    const fileContents = fs.readFileSync(configPath, 'utf8');
    const config = yaml.load(fileContents) as CategoryConfig;

    CONFIG_CACHE.set(category, config);
    return config;
  } catch (error) {
    console.error(`❌ Failed to load config for category "${category}":`, error);

    // フォールバック設定
    const fallback: CategoryConfig = {
      category,
      travel_modes: {
        walk: { iso_minutes: 10 }
      },
      price_band: {
        currency: 'JPY',
        bands: [1000, 2000, 3000, 5000, 8000]
      },
      hours_overlap_min: 0.2,
      must_have_subcategories: [],
      nearby_ok_subcategories: [],
      deny_keywords: [],
      synonyms: [],
      signals_weight: {
        iso_overlap: 0.35,
        topic_similarity: 0.25,
        price_distance: 0.15,
        hours_overlap: 0.15,
        pop_adj: 0.10,
        brand_cannibal: -0.10
      }
    };

    return fallback;
  }
}

/**
 * 店舗typesから業態カテゴリを推定
 */
export function inferCategory(types?: string[]): string {
  if (!types || types.length === 0) {
    return 'general';
  }

  // クラフトビール
  if (types.includes('bar') || types.includes('liquor_store') || types.includes('night_club')) {
    return 'craft_beer';
  }

  // サウナ
  if (types.includes('spa') || types.includes('gym')) {
    return 'sauna';
  }

  // カフェ
  if (types.includes('cafe') || types.includes('coffee_shop')) {
    return 'cafe';
  }

  // レストラン
  if (types.includes('restaurant')) {
    return 'restaurant';
  }

  // 美容室
  if (types.includes('hair_care') || types.includes('beauty_salon')) {
    return 'beauty';
  }

  return 'general';
}
