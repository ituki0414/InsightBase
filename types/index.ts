// types/index.ts
// 全体で使用する型定義を一元管理

// ===========================================
// Google Places API 関連
// ===========================================

export interface GoogleReview {
  author_name: string;
  rating: number;
  text: string;
  time: number;
  relative_time_description: string;
}

export interface PlaceGeometry {
  location: {
    lat: number;
    lng: number;
  };
}

export interface PlaceSearchResult {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: PlaceGeometry;
  types: string[];
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
}

export interface PlaceDetails extends PlaceSearchResult {
  reviews?: GoogleReview[];
}

// ===========================================
// 分析結果関連
// ===========================================

export interface FactorScores {
  taste_quality: number;       // 味・品質
  service: number;              // サービス
  atmosphere: number;           // 雰囲気
  cleanliness: number;          // 清潔さ
  value_for_money: number;      // コスパ
  location_accessibility: number; // 立地・アクセス
}

export type Sentiment = 'very_positive' | 'positive' | 'neutral' | 'negative' | 'very_negative';

export interface AnalysisResult {
  factor_scores: FactorScores;
  overall_score: number;
  sentiment: Sentiment;
  trending_keywords: string[];
  summary: string;
  improvements: string[];
  review_count: number;
}

// ===========================================
// データベース関連
// ===========================================

export interface Store {
  id: string;
  user_id: string;
  place_id: string;
  name: string;
  address: string;
  location: string; // PostGIS POINT
  category: string;
  rating?: number;
  review_count?: number;
  price_level?: number;
  last_analyzed?: string;
  created_at: string;
  updated_at: string;
}

export interface Analysis {
  id: string;
  store_id: string;
  factor_scores: FactorScores;
  overall_score: number;
  sentiment: Sentiment;
  trending_keywords: string[];
  summary: string;
  improvements: string[];
  review_count: number;
  analyzed_at: string;
  created_at: string;
}

export interface ReviewCache {
  id: string;
  place_id: string;
  reviews: GoogleReview[];
  cached_at: string;
  created_at: string;
  updated_at: string;
}

// ===========================================
// API レスポンス型
// ===========================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: string;
}

export interface AnalyzeResponse {
  success: boolean;
  store_id: string;
  analysis_id: string;
  result: {
    store_name: string;
    factor_scores: FactorScores;
    overall_score: number;
    sentiment: Sentiment;
    trending_keywords: string[];
    summary: string;
    improvements: string[];
    review_count: number;
  };
}

export interface GetAnalysisResponse {
  store: {
    id: string;
    name: string;
    address: string;
    rating?: number;
    review_count?: number;
    last_analyzed?: string;
  };
  analysis: Analysis | null;
}

// ===========================================
// UI状態管理用
// ===========================================

export interface SearchState {
  query: string;
  isSearching: boolean;
  results: PlaceSearchResult[];
  selectedPlace: PlaceSearchResult | null;
}

export interface AnalysisState {
  isAnalyzing: boolean;
  currentAnalysis: AnalysisResult | null;
  error: string | null;
}
