// 営業時間のJaccard類似度計算
// 7日×24時間をビット表現して集合演算

/**
 * 営業時間を7x24ビット配列に変換
 * Google Places opening_hours.periods からビット配列を生成
 */
export function hoursToHexBitmap(periods?: any[]): bigint {
  if (!periods || periods.length === 0) {
    // データなし = 24時間営業と仮定
    return (1n << 168n) - 1n; // 7日×24時間 = 168ビット全ON
  }

  let bitmap = 0n;

  for (const period of periods) {
    const openDay = period.open?.day ?? 0;
    const openHour = period.open?.time ? parseInt(period.open.time.substring(0, 2)) : 0;
    const closeDay = period.close?.day ?? openDay;
    const closeHour = period.close?.time ? parseInt(period.close.time.substring(0, 2)) : 24;

    // 開始から終了まで各時間ビットをON
    let currentDay = openDay;
    let currentHour = openHour;

    while (currentDay < closeDay || (currentDay === closeDay && currentHour < closeHour)) {
      const bitIndex = currentDay * 24 + currentHour;
      bitmap |= 1n << BigInt(bitIndex);

      currentHour++;
      if (currentHour >= 24) {
        currentHour = 0;
        currentDay++;
      }

      if (currentDay >= 7) break;
    }
  }

  return bitmap;
}

/**
 * 営業時間のJaccard類似度
 * @param bitsA - 店舗Aの営業時間ビットマップ
 * @param bitsB - 店舗Bの営業時間ビットマップ
 * @returns Jaccard係数（0-1）
 */
export function hoursJaccard(bitsA: bigint, bitsB: bigint): number {
  const intersection = bitsA & bitsB;
  const union = bitsA | bitsB;

  // BigIntのビットカウント
  const countBits = (n: bigint): number => {
    let count = 0;
    while (n > 0n) {
      count += Number(n & 1n);
      n >>= 1n;
    }
    return count;
  };

  const interCount = countBits(intersection);
  const unionCount = countBits(union);

  return unionCount > 0 ? interCount / unionCount : 0.0;
}

/**
 * 簡易版：営業時間の文字列配列からJaccard計算
 * 例: ["Monday: 10:00-22:00", "Tuesday: 10:00-22:00", ...]
 */
export function hoursJaccardFromStrings(hoursA?: string[], hoursB?: string[]): number {
  if (!hoursA || !hoursB) return 0.5; // データ不足時はニュートラル

  // 簡易実装：文字列の集合演算
  const setA = new Set(hoursA);
  const setB = new Set(hoursB);

  const intersection = new Set([...setA].filter(x => setB.has(x)));
  const union = new Set([...setA, ...setB]);

  return union.size > 0 ? intersection.size / union.size : 0.0;
}
