// 価格帯の正規化と距離計算

export interface PriceBandConfig {
  currency: string;
  bands: number[]; // 価格帯の境界値（例: [800, 1200, 1800, 2500, 4000]）
}

/**
 * 価格から価格帯インデックスを算出
 * 例: bands=[800,1200,1800], price=1000 → band=1
 */
export function priceToBand(price: number, bands: number[]): number {
  for (let i = 0; i < bands.length; i++) {
    if (price < bands[i]) {
      return i;
    }
  }
  return bands.length;
}

/**
 * Google Places price_level (0-4) を価格帯に変換
 * price_level: 0=無料, 1=安価, 2=中価格, 3=高価格, 4=最高級
 */
export function priceLevelToBand(priceLevel: number | undefined, bands: number[]): number {
  if (priceLevel === undefined || priceLevel === null) {
    // デフォルトは中価格帯
    return Math.floor(bands.length / 2);
  }

  // price_levelをbandsの範囲にマッピング
  const bandIndex = Math.min(Math.floor((priceLevel / 4) * bands.length), bands.length);
  return bandIndex;
}

/**
 * 価格帯の距離を正規化（0-1）
 * 同じバンド=0、±1バンド=0.5、それ以上=1.0
 */
export function priceBandDistance(bandA: number, bandB: number, maxBands: number): number {
  const diff = Math.abs(bandA - bandB);

  if (diff === 0) return 0.0;
  if (diff === 1) return 0.5;
  return 1.0;
}

/**
 * 価格帯が許容範囲内か判定
 * @param bandA - 基準店舗の価格帯
 * @param bandB - 候補店舗の価格帯
 * @param tolerance - 許容差（デフォルト±1）
 */
export function isPriceBandWithinTolerance(
  bandA: number,
  bandB: number,
  tolerance: number = 1
): boolean {
  return Math.abs(bandA - bandB) <= tolerance;
}
