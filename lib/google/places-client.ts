// lib/google/places-client.ts
import { getReviewCache, saveReviewCache } from '../supabase';
import { GoogleReview, PlaceSearchResult, PlaceDetails } from '@/types';
import { ANALYSIS_CONFIG } from '../constants';
import { filterQualityReviews as validateReviews } from '@/lib/utils';

// ===========================================
// Google Places APIクライアント
// ===========================================

const API_KEY = process.env.GOOGLE_PLACES_API_KEY;
const BASE_URL = 'https://maps.googleapis.com/maps/api/place';

// ===========================================
// 店舗検索（テキスト検索）
// ===========================================

export async function searchPlaces(query: string, location?: string): Promise<PlaceSearchResult[]> {
  const params = new URLSearchParams({
    query,
    key: API_KEY!,
    language: 'ja',
  });

  if (location) {
    params.append('location', location);
    params.append('radius', '5000'); // 5km圏内
  }

  const response = await fetch(`${BASE_URL}/textsearch/json?${params}`);
  const data = await response.json();

  if (data.status !== 'OK') {
    throw new Error(`Places API error: ${data.status}`);
  }

  return data.results;
}

// ===========================================
// 店舗詳細取得（レビュー含む）
// ===========================================

export async function getPlaceDetails(placeId: string): Promise<PlaceDetails> {
  // キャッシュをチェック
  const cachedReviews = await getReviewCache(placeId);

  const params = new URLSearchParams({
    place_id: placeId,
    key: API_KEY!,
    language: 'ja',
    fields: 'place_id,name,formatted_address,geometry,types,rating,user_ratings_total,price_level,reviews',
  });

  const response = await fetch(`${BASE_URL}/details/json?${params}`);
  const data = await response.json();

  if (data.status !== 'OK') {
    throw new Error(`Places API error: ${data.status}`);
  }

  const placeDetails = data.result as PlaceDetails;

  // レビューをキャッシュに保存（新しい場合のみ）
  if (!cachedReviews && placeDetails.reviews) {
    await saveReviewCache(placeId, placeDetails.reviews);
  } else if (cachedReviews) {
    // キャッシュがあれば使用
    placeDetails.reviews = cachedReviews;
  }

  return placeDetails;
}

// ===========================================
// レビューフィルタリング（質の高いレビューのみ）
// ===========================================

export function filterQualityReviews(reviews: GoogleReview[]): GoogleReview[] {
  return validateReviews(reviews);
}

// ===========================================
// レビューサンプリング（最大数制限）
// ===========================================

export function sampleReviews(
  reviews: GoogleReview[],
  maxCount: number = ANALYSIS_CONFIG.maxReviews
): GoogleReview[] {
  if (reviews.length <= maxCount) return reviews;

  // 評価の分布を保ちながらサンプリング
  const byRating: { [key: number]: GoogleReview[] } = {};

  reviews.forEach((review) => {
    if (!byRating[review.rating]) byRating[review.rating] = [];
    byRating[review.rating].push(review);
  });

  const sampledReviews: GoogleReview[] = [];
  const perRating = Math.ceil(maxCount / Object.keys(byRating).length);

  Object.values(byRating).forEach((ratingReviews) => {
    // 各評価から均等にサンプリング
    const sampled = ratingReviews
      .sort(() => Math.random() - 0.5) // ランダムシャッフル
      .slice(0, perRating);
    sampledReviews.push(...sampled);
  });

  return sampledReviews.slice(0, maxCount);
}

// ===========================================
// 近隣店舗検索（競合分析用）
// ===========================================

export async function searchNearbyPlaces(
  location: { lat: number; lng: number },
  radius: number = 1000,
  type: string = 'restaurant'
): Promise<PlaceSearchResult[]> {
  const params = new URLSearchParams({
    location: `${location.lat},${location.lng}`,
    radius: radius.toString(),
    type,
    key: API_KEY!,
    language: 'ja',
  });

  const response = await fetch(`${BASE_URL}/nearbysearch/json?${params}`);
  const data = await response.json();

  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new Error(`Places API error: ${data.status}`);
  }

  return data.results || [];
}
