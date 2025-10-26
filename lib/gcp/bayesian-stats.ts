// lib/gcp/bayesian-stats.ts
/**
 * Bayesian統計処理モジュール
 * - Bayesian shrinkage（ベイズ縮小推定）
 * - Wilson score interval（ウィルソン信頼区間）
 */

// ===========================================
// 型定義
// ===========================================

export interface BayesianShrinkageParams {
  rawScore: number;        // 生スコア（0-100）
  sampleSize: number;      // サンプル数（レビュー数）
  globalMean: number;      // 全体平均
  globalVariance: number;  // 全体分散
  confidence?: number;     // 信頼係数（デフォルト: 0.95）
}

export interface WilsonIntervalParams {
  positiveCount: number;   // ポジティブ評価数
  totalCount: number;      // 総評価数
  confidence?: number;     // 信頼水準（デフォルト: 0.95）
}

export interface BayesianResult {
  bayesianScore: number;   // ベイズ補正スコア
  confidence: number;      // 信頼度（0-1）
  weight: number;          // 重み付け係数
}

export interface WilsonInterval {
  lower: number;           // 下限
  upper: number;           // 上限
  center: number;          // 中心値
}

// ===========================================
// Bayesian Shrinkage（ベイズ縮小推定）
// ===========================================

/**
 * ベイズ縮小推定を適用
 * サンプル数が少ない場合は全体平均に引き寄せる
 *
 * 数式:
 * bayesian_score = (n * raw_score + C * global_mean) / (n + C)
 * C = global_variance / prior_variance（信頼係数）
 */
export function calculateBayesianShrinkage({
  rawScore,
  sampleSize,
  globalMean,
  globalVariance,
  confidence = 0.95,
}: BayesianShrinkageParams): BayesianResult {
  // 信頼係数Cの計算
  // サンプル数が少ないほど全体平均に引き寄せる
  const C = globalVariance * (1 / confidence - 1);

  // ベイズ縮小推定
  const weight = sampleSize / (sampleSize + C);
  const bayesianScore =
    (sampleSize * rawScore + C * globalMean) / (sampleSize + C);

  // 信頼度（0-1）: サンプル数が多いほど1に近づく
  const confidenceLevel = Math.min(sampleSize / (sampleSize + C), 1.0);

  return {
    bayesianScore: Math.round(bayesianScore * 100) / 100,  // 小数点2桁
    confidence: Math.round(confidenceLevel * 100) / 100,
    weight: Math.round(weight * 100) / 100,
  };
}

// ===========================================
// Wilson Score Interval（ウィルソン信頼区間）
// ===========================================

/**
 * ウィルソン信頼区間を計算
 * 二項分布のより正確な信頼区間推定
 *
 * 参考: https://en.wikipedia.org/wiki/Binomial_proportion_confidence_interval
 */
export function calculateWilsonInterval({
  positiveCount,
  totalCount,
  confidence = 0.95,
}: WilsonIntervalParams): WilsonInterval {
  if (totalCount === 0) {
    return { lower: 0, upper: 0, center: 0 };
  }

  // Z値（正規分布の分位点）
  const z = getZScore(confidence);
  const zSquared = z * z;

  // 観測された比率
  const p = positiveCount / totalCount;
  const n = totalCount;

  // ウィルソンスコア区間の計算
  const denominator = 1 + zSquared / n;
  const center = (p + zSquared / (2 * n)) / denominator;

  const interval = (z * Math.sqrt(p * (1 - p) / n + zSquared / (4 * n * n))) / denominator;

  const lower = Math.max(0, center - interval);
  const upper = Math.min(1, center + interval);

  return {
    lower: Math.round(lower * 100) / 100,
    upper: Math.round(upper * 100) / 100,
    center: Math.round(center * 100) / 100,
  };
}

// ===========================================
// Z値（正規分布の分位点）を取得
// ===========================================

function getZScore(confidence: number): number {
  // 一般的な信頼水準のZ値
  const zScores: { [key: number]: number } = {
    0.90: 1.645,
    0.95: 1.96,
    0.99: 2.576,
  };

  return zScores[confidence] || 1.96; // デフォルトは95%信頼区間
}

// ===========================================
// ポジティブ評価数を計算（5段階評価から）
// ===========================================

/**
 * 5段階評価（1-5）からポジティブ評価数をカウント
 * 4以上をポジティブとみなす
 */
export function countPositiveRatings(
  ratingDistribution: {
    rating_1: number;
    rating_2: number;
    rating_3: number;
    rating_4: number;
    rating_5: number;
  }
): { positiveCount: number; totalCount: number } {
  const totalCount =
    ratingDistribution.rating_1 +
    ratingDistribution.rating_2 +
    ratingDistribution.rating_3 +
    ratingDistribution.rating_4 +
    ratingDistribution.rating_5;

  const positiveCount =
    ratingDistribution.rating_4 +
    ratingDistribution.rating_5;

  return { positiveCount, totalCount };
}

// ===========================================
// 6因子スコアに対するBayesian Shrinkageの一括適用
// ===========================================

export interface FactorScores {
  taste_quality: number;
  service: number;
  atmosphere: number;
  cleanliness: number;
  value_for_money: number;
  location_accessibility: number;
}

export interface GlobalStats {
  mean: FactorScores;
  variance: FactorScores;
}

export function applyBayesianShrinkageToFactors(
  rawFactors: FactorScores,
  sampleSize: number,
  globalStats: GlobalStats,
  confidence: number = 0.95
): FactorScores {
  const factors: (keyof FactorScores)[] = [
    'taste_quality',
    'service',
    'atmosphere',
    'cleanliness',
    'value_for_money',
    'location_accessibility',
  ];

  const bayesianFactors: Partial<FactorScores> = {};

  factors.forEach((factor) => {
    const result = calculateBayesianShrinkage({
      rawScore: rawFactors[factor],
      sampleSize,
      globalMean: globalStats.mean[factor],
      globalVariance: globalStats.variance[factor],
      confidence,
    });

    bayesianFactors[factor] = result.bayesianScore;
  });

  return bayesianFactors as FactorScores;
}

// ===========================================
// 全体統計の計算（グローバル平均・分散）
// ===========================================

export async function calculateGlobalStats(
  allScores: FactorScores[]
): Promise<GlobalStats> {
  const factors: (keyof FactorScores)[] = [
    'taste_quality',
    'service',
    'atmosphere',
    'cleanliness',
    'value_for_money',
    'location_accessibility',
  ];

  const mean: Partial<FactorScores> = {};
  const variance: Partial<FactorScores> = {};

  factors.forEach((factor) => {
    const values = allScores.map((s) => s[factor]);

    // 平均
    const avg = values.reduce((sum, v) => sum + v, 0) / values.length;
    mean[factor] = avg;

    // 分散
    const squaredDiffs = values.map((v) => Math.pow(v - avg, 2));
    const var_ = squaredDiffs.reduce((sum, v) => sum + v, 0) / values.length;
    variance[factor] = var_;
  });

  return {
    mean: mean as FactorScores,
    variance: variance as FactorScores,
  };
}

// ===========================================
// ベイズランキング（Lower Bound of Wilson Score）
// ===========================================

/**
 * ウィルソン信頼区間の下限を使用したランキング
 * RedditやHacker Newsで使われている手法
 */
export function calculateBayesianRanking(
  positiveCount: number,
  totalCount: number,
  confidence: number = 0.95
): number {
  const interval = calculateWilsonInterval({
    positiveCount,
    totalCount,
    confidence,
  });

  // 下限を使用（保守的な推定）
  return interval.lower;
}

// ===========================================
// サンプルサイズに基づく重み付け
// ===========================================

/**
 * サンプル数に基づいて重みを計算
 * 少ないサンプルは信頼度が低い
 */
export function calculateSampleWeight(
  sampleSize: number,
  minSamples: number = 5,
  maxSamples: number = 100
): number {
  if (sampleSize <= 0) return 0;
  if (sampleSize >= maxSamples) return 1;

  // ロジスティック関数で重み付け
  const normalized = (sampleSize - minSamples) / (maxSamples - minSamples);
  return Math.max(0, Math.min(1, normalized));
}

// ===========================================
// 総合スコアの計算（ベイズ補正適用済み）
// ===========================================

export function calculateOverallBayesianScore(
  bayesianFactors: FactorScores
): number {
  const scores = Object.values(bayesianFactors);
  const avg = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  return Math.round(avg * 100) / 100;
}

// ===========================================
// エクスポート: 統合処理
// ===========================================

export interface ProcessedScore {
  rawScore: number;
  bayesianScore: number;
  wilsonLower: number;
  wilsonUpper: number;
  confidenceLevel: number;
  sampleWeight: number;
}

/**
 * 統合処理: 生スコアからベイズ補正 + ウィルソン区間まで一括計算
 */
export function processScore(
  rawScore: number,
  sampleSize: number,
  positiveCount: number,
  globalMean: number,
  globalVariance: number
): ProcessedScore {
  // ベイズ縮小推定
  const bayesian = calculateBayesianShrinkage({
    rawScore,
    sampleSize,
    globalMean,
    globalVariance,
  });

  // ウィルソン信頼区間
  const wilson = calculateWilsonInterval({
    positiveCount,
    totalCount: sampleSize,
  });

  // サンプル重み
  const sampleWeight = calculateSampleWeight(sampleSize);

  return {
    rawScore: Math.round(rawScore * 100) / 100,
    bayesianScore: bayesian.bayesianScore,
    wilsonLower: wilson.lower,
    wilsonUpper: wilson.upper,
    confidenceLevel: bayesian.confidence,
    sampleWeight: Math.round(sampleWeight * 100) / 100,
  };
}
