// 距離計算ユーティリティ

export interface LatLng {
  lat: number;
  lng: number;
}

/**
 * Haversine公式による2点間距離（メートル）
 */
export function haversineDistance(from: LatLng, to: LatLng): number {
  const R = 6371e3; // 地球半径（メートル）
  const φ1 = (from.lat * Math.PI) / 180;
  const φ2 = (to.lat * Math.PI) / 180;
  const Δφ = ((to.lat - from.lat) * Math.PI) / 180;
  const Δλ = ((to.lng - from.lng) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * 簡易的な商圏判定（円形）
 * 実装時はOSRM等時線に置き換え推奨
 */
export function isWithinRadius(from: LatLng, to: LatLng, radiusM: number): boolean {
  return haversineDistance(from, to) <= radiusM;
}

/**
 * 距離を徒歩時間に変換（概算）
 * 徒歩速度: 時速4km = 66.7m/分
 */
export function distanceToWalkMinutes(distanceM: number): number {
  return distanceM / 66.7;
}

/**
 * 距離を自転車時間に変換（概算）
 * 自転車速度: 時速12km = 200m/分
 */
export function distanceToBikeMinutes(distanceM: number): number {
  return distanceM / 200;
}
