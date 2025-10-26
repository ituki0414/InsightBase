// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';
import { GoogleReview, AnalysisResult } from '@/types';
import { ANALYSIS_CONFIG } from './constants';

// ===========================================
// Supabase クライアント設定
// ===========================================

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || 'placeholder-service-key';

// クライアント側用（ブラウザで使用）
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// サーバー側用（API Routesで使用）
export const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseServiceKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// 後方互換性のため型を再エクスポート
export type { GoogleReview, AnalysisResult }

// ===========================================
// レビューキャッシュ機能
// ===========================================

export async function getReviewCache(placeId: string) {
  const { data, error } = await supabaseAdmin
    .from('review_cache')
    .select('*')
    .eq('place_id', placeId)
    .single();

  if (error) return null;

  // キャッシュが指定日数以上古い場合は無効とみなす
  const cacheAge = Date.now() - new Date(data.cached_at).getTime();

  if (cacheAge > ANALYSIS_CONFIG.cacheMaxAge) return null;

  return data.reviews;
}

export async function saveReviewCache(placeId: string, reviews: GoogleReview[]) {
  const { data, error } = await supabaseAdmin
    .from('review_cache')
    .upsert({
      place_id: placeId,
      reviews: reviews,
      cached_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error('Failed to save review cache:', error);
    return null;
  }

  return data;
}

// ===========================================
// 分析結果の保存
// ===========================================

export async function saveAnalysis(storeId: string, analysis: AnalysisResult) {
  const { data, error } = await supabaseAdmin
    .from('analyses')
    .insert({
      store_id: storeId,
      factor_scores: analysis.factor_scores,
      overall_score: analysis.overall_score,
      sentiment: analysis.sentiment,
      trending_keywords: analysis.trending_keywords,
      summary: analysis.summary,
      improvements: analysis.improvements,
      review_count: analysis.review_count,
      analyzed_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}
