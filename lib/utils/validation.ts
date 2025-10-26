// lib/utils/validation.ts
import { GoogleReview } from '@/types';
import { ANALYSIS_CONFIG } from '../constants';

// ===========================================
// レビュー検証
// ===========================================

export function isValidReview(review: GoogleReview): boolean {
  if (!review.text || review.text.length < ANALYSIS_CONFIG.minReviewLength) {
    return false;
  }

  if (review.rating < 1 || review.rating > 5) {
    return false;
  }

  return true;
}

export function filterQualityReviews(reviews: GoogleReview[]): GoogleReview[] {
  return reviews.filter(isValidReview);
}

// ===========================================
// Place ID検証
// ===========================================

export function isValidPlaceId(placeId: string): boolean {
  // Google Place IDは通常、ChIJで始まる
  return typeof placeId === 'string' && placeId.length > 0;
}

// ===========================================
// スコア検証
// ===========================================

export function isValidScore(score: number): boolean {
  return typeof score === 'number' && score >= 0 && score <= 100;
}

// ===========================================
// Email検証
// ===========================================

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
