// Wilson Score Interval - Lower Bound
// 人気度の信頼区間下限を計算（レビュー数が少ない店舗の過大評価を防ぐ）

/**
 * Wilson score lower bound
 * @param positiveRatio - 評価の正の比率 (rating / 5.0)
 * @param totalCount - 総レビュー数
 * @param zScore - 信頼区間のz値（デフォルト1.96 = 95%信頼区間）
 * @returns 信頼区間下限（0-1）
 */
export function wilsonLowerBound(
  positiveRatio: number,
  totalCount: number,
  zScore: number = 1.96
): number {
  if (totalCount === 0) {
    return 0.0;
  }

  const n = totalCount;
  const phat = positiveRatio;
  const z = zScore;

  const numerator = phat + (z * z) / (2 * n) - z * Math.sqrt((phat * (1 - phat) + (z * z) / (4 * n)) / n);
  const denominator = 1 + (z * z) / n;

  return numerator / denominator;
}

/**
 * Google Places ratingをWilson補正
 * @param rating - Google rating (1-5)
 * @param userRatingsTotal - レビュー総数
 * @returns 補正後のスコア（0-1）
 */
export function wilsonAdjustedPopularity(rating?: number, userRatingsTotal?: number): number {
  if (!rating || !userRatingsTotal || userRatingsTotal === 0) {
    return 0.0;
  }

  // ratingを0-1に正規化
  const positiveRatio = rating / 5.0;

  return wilsonLowerBound(positiveRatio, userRatingsTotal);
}
