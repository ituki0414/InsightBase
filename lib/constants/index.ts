// lib/constants/index.ts
export const APP_CONFIG = {
  name: 'ReviewAI',
  description: 'AI-powered review analysis platform',
  version: '1.0.0',
} as const;

export const ANALYSIS_CONFIG = {
  maxReviews: 50,
  minReviewLength: 50,
  cacheMaxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
} as const;

export const FACTOR_LABELS = {
  taste_quality: '味・品質',
  service: 'サービス',
  atmosphere: '雰囲気',
  cleanliness: '清潔さ',
  value_for_money: 'コスパ',
  location_accessibility: '立地・アクセス',
} as const;

export const SENTIMENT_LABELS = {
  very_positive: '非常にポジティブ',
  positive: 'ポジティブ',
  neutral: '中立',
  negative: 'ネガティブ',
  very_negative: '非常にネガティブ',
} as const;

export const SENTIMENT_COLORS = {
  very_positive: 'text-green-600 bg-green-100',
  positive: 'text-blue-600 bg-blue-100',
  neutral: 'text-gray-600 bg-gray-100',
  negative: 'text-orange-600 bg-orange-100',
  very_negative: 'text-red-600 bg-red-100',
} as const;

export const ROUTES = {
  home: '/',
  dashboard: '/dashboard',
  analysis: (storeId: string) => `/dashboard/${storeId}`,
  api: {
    analyze: '/api/analyze',
    emotionAnalysis: '/api/emotion-analysis',
  },
} as const;
