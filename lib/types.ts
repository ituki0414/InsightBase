// lib/types.ts - Type definitions for API and components

/**
 * 6評価軸スコア
 */
export interface FactorScores {
  taste_quality: number;        // 味・品質
  service: number;               // サービス
  atmosphere: number;            // 雰囲気
  cleanliness: number;           // 清潔さ
  value_for_money: number;       // コスパ
  location_accessibility: number; // 立地・アクセス
}

/**
 * 分析結果
 */
export interface AnalysisResult {
  store_name: string;
  factor_scores: FactorScores;
  overall_score: number;
  sentiment: 'positive' | 'neutral' | 'negative' | 'very_positive';
  trending_keywords: string[];
  summary: string;
  improvements: string[];
  review_count: number;
}

/**
 * 店舗情報
 */
export interface StoreInfo {
  id: string;
  name: string;
  address: string;
  rating: number;
  review_count: number;
}

/**
 * POST /api/analyze レスポンス
 */
export interface AnalyzeResponse {
  success: boolean;
  store_id: string;
  analysis_id: string;
  result: AnalysisResult;
}

/**
 * GET /api/analyze レスポンス
 */
export interface GetAnalysisResponse {
  store: StoreInfo;
  analysis: AnalysisResult;
}

/**
 * APIエラーレスポンス
 */
export interface ApiError {
  success: false;
  error: string;
  message: string;
}

/**
 * 推奨アクション
 */
export interface RecommendedAction {
  id: string;
  icon: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
}

/**
 * KPIカードデータ
 */
export interface KpiData {
  label: string;
  value: string | number;
  change?: number; // 前期間比の変化（%）
  trend?: 'up' | 'down' | 'neutral';
}

/**
 * 期間セレクタオプション
 */
export type PeriodRange = '7d' | '30d' | '90d';

/**
 * チャートデータポイント
 */
export interface ChartDataPoint {
  label: string;
  value: number;
}

/**
 * レーダーチャートデータ
 */
export interface RadarData {
  factor: string;
  score: number;
  fullMark: number;
}

/**
 * 感情分析結果
 */
export interface SentimentAnalysis {
  very_positive: number;
  positive: number;
  neutral: number;
  negative: number;
}

/**
 * トレンドキーワード
 */
export interface TrendingKeyword {
  keyword: string;
  count: number;
  sentiment: 'positive' | 'neutral' | 'negative';
}

/**
 * 分析ステータス
 */
export type AnalysisStatus =
  | 'idle'
  | 'boot'
  | 'posting'
  | 'analyzing'
  | 'success'
  | 'error';

/**
 * ローディング状態
 */
export interface LoadingState {
  status: AnalysisStatus;
  progress: number;
  message: string;
}

/**
 * 評価軸ラベルマッピング
 */
export const FACTOR_LABELS: Record<keyof FactorScores, string> = {
  taste_quality: '味・品質',
  service: 'サービス',
  atmosphere: '雰囲気',
  cleanliness: '清潔さ',
  value_for_money: 'コスパ',
  location_accessibility: '立地'
};

/**
 * 評価軸アイコンマッピング
 */
export const FACTOR_ICONS: Record<keyof FactorScores, string> = {
  taste_quality: '🍽️',
  service: '💼',
  atmosphere: '🎨',
  cleanliness: '✨',
  value_for_money: '💰',
  location_accessibility: '📍'
};

/**
 * 期間ラベルマッピング
 */
export const PERIOD_LABELS: Record<PeriodRange, string> = {
  '7d': '過去7日間',
  '30d': '過去30日間',
  '90d': '過去90日間'
};
