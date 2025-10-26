# フロントエンドコンポーネントガイド

地図表示とグラフ可視化の実装ガイド

---

## 📦 新規追加されたライブラリ

### インストール済み

```bash
npm install @react-google-maps/api recharts @googlemaps/google-maps-services-js
```

| ライブラリ | 用途 | バージョン |
|-----------|------|-----------|
| `@react-google-maps/api` | Google Maps表示（フロントエンド） | 最新 |
| `recharts` | グラフ・チャート表示 | 最新 |
| `@googlemaps/google-maps-services-js` | Google Places API（バックエンド） | 最新 |

---

## 🗺️ MapViewコンポーネント

### 基本的な使い方

```typescript
import { MapView, POIMarker } from '@/components/MapView';

const pois: POIMarker[] = [
  {
    place_id: 'ChIJ...',
    name: 'カフェ A',
    lat: 35.6762,
    lng: 139.6503,
    score: 85.5,
    rating: 4.5,
    review_count: 120,
  },
];

export default function MyPage() {
  return (
    <MapView
      pois={pois}
      center={{ lat: 35.6762, lng: 139.6503 }}
      zoom={13}
      height="500px"
      onMarkerClick={(poi) => console.log('Clicked:', poi)}
    />
  );
}
```

### Props

| Prop | 型 | 必須 | デフォルト | 説明 |
|------|-----|------|----------|------|
| `pois` | `POIMarker[]` | ✅ | - | 表示するPOIの配列 |
| `center` | `{lat: number, lng: number}` | ❌ | 東京 | 地図の中心座標 |
| `zoom` | `number` | ❌ | 12 | ズームレベル（1-20） |
| `height` | `string` | ❌ | '500px' | 地図の高さ |
| `onMarkerClick` | `(poi: POIMarker) => void` | ❌ | - | マーカークリック時のコールバック |

### マーカーの色

スコアに基づいて自動的に色が変わります：

- 🟢 **80点以上**: 緑（高評価）
- 🔵 **60-79点**: 青（中評価）
- 🟠 **40-59点**: オレンジ（低評価）
- 🔴 **40点未満**: 赤（非常に低評価）

### シンプル版（単一マーカー）

```typescript
import { SimpleMapView } from '@/components/MapView';

<SimpleMapView
  lat={35.6762}
  lng={139.6503}
  name="カフェ A"
  zoom={15}
/>
```

---

## 📊 FactorRadarChartコンポーネント

### レーダーチャート

6因子スコアをレーダーチャートで表示

```typescript
import { FactorRadarChart } from '@/components/FactorRadarChart';
import { FactorScores } from '@/types';

const scores: FactorScores = {
  taste_quality: 85,
  service: 78,
  atmosphere: 92,
  cleanliness: 88,
  value_for_money: 75,
  location_accessibility: 82,
};

<FactorRadarChart scores={scores} />
```

### 比較チャート

2つのスコアを比較表示

```typescript
const mainScores: FactorScores = { /* ... */ };
const comparisonScores: FactorScores = { /* ... */ };

<FactorRadarChart
  scores={mainScores}
  comparison={comparisonScores}
  showLegend={true}
  height={400}
/>
```

---

## 📈 評価分布チャート

```typescript
import { RatingDistributionChart } from '@/components/FactorRadarChart';

const distribution = {
  rating_1: 5,
  rating_2: 8,
  rating_3: 15,
  rating_4: 45,
  rating_5: 80,
};

<RatingDistributionChart distribution={distribution} />
```

---

## 🏷️ キーワードクラウド

トレンドキーワードを表示

```typescript
import { KeywordCloud } from '@/components/FactorRadarChart';

const keywords = ['美味しい', 'おしゃれ', 'コスパ良い', '駅近'];

<KeywordCloud keywords={keywords} maxKeywords={10} />
```

---

## 💯 スコアカード

単一のスコアを強調表示

```typescript
import { ScoreCard } from '@/components/FactorRadarChart';

<ScoreCard
  title="総合AIスコア"
  score={83.5}
  maxScore={100}
  comparison={72.0}  // 平均値
  trend="up"         // 'up' | 'down' | 'neutral'
/>
```

---

## 🎯 6因子スコアグリッド

6つの因子スコアをグリッド表示

```typescript
import { FactorScoreGrid } from '@/components/FactorRadarChart';

const scores: FactorScores = { /* ... */ };
const globalAverage: FactorScores = { /* ... */ };

<FactorScoreGrid
  scores={scores}
  globalAverage={globalAverage}
/>
```

---

## 🎨 実装例：完全な分析ページ

```typescript
'use client';

import { MapView, POIMarker } from '@/components/MapView';
import {
  FactorRadarChart,
  RatingDistributionChart,
  KeywordCloud,
  FactorScoreGrid,
} from '@/components/FactorRadarChart';
import { FactorScores } from '@/types';

export default function AnalysisPage({ placeId }: { placeId: string }) {
  // データ取得（実際はAPIから取得）
  const pois: POIMarker[] = [/* ... */];
  const scores: FactorScores = {/* ... */};
  const distribution = {/* ... */};
  const keywords = [/* ... */];

  return (
    <div className="space-y-8 p-8">
      {/* 地図 */}
      <section>
        <h2 className="text-2xl font-bold mb-4">📍 地図</h2>
        <MapView pois={pois} />
      </section>

      {/* 6因子スコア */}
      <section>
        <h2 className="text-2xl font-bold mb-4">🎯 6因子スコア</h2>
        <FactorScoreGrid scores={scores} />
      </section>

      {/* レーダーチャート */}
      <section>
        <h2 className="text-2xl font-bold mb-4">🕸️ レーダーチャート</h2>
        <FactorRadarChart scores={scores} />
      </section>

      {/* 詳細分析 */}
      <section>
        <h2 className="text-2xl font-bold mb-4">📈 詳細分析</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RatingDistributionChart distribution={distribution} />
          <KeywordCloud keywords={keywords} />
        </div>
      </section>
    </div>
  );
}
```

---

## 🚀 デモページ

実装されたすべてのコンポーネントを確認できるデモページ：

```
http://localhost:3000/demo
```

デモページには以下が含まれます：
- ✅ インタラクティブ地図（5つのサンプルPOI）
- ✅ 6因子スコアグリッド
- ✅ レーダーチャート（単一 & 比較）
- ✅ 評価分布チャート
- ✅ トレンドキーワードクラウド
- ✅ センチメント分析
- ✅ 改善提案リスト

---

## 🔧 環境変数設定

`.env.local` に以下を追加：

```bash
# Google Maps API Key（フロントエンド用）
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyCsZfi9-SVfeS7bNOpoYryMZj7XOUfvT0k

# Google Places API Key（バックエンド用）
GOOGLE_PLACES_API_KEY=AIzaSyCsZfi9-SVfeS7bNOpoYryMZj7XOUfvT0k
```

**注意**:
- `NEXT_PUBLIC_` プレフィックスはクライアント側で使用
- プレフィックスなしはサーバー側でのみ使用

---

## 📱 レスポンシブ対応

すべてのコンポーネントはTailwind CSSのレスポンシブクラスを使用：

```typescript
// モバイル: 1列、タブレット: 2列、デスクトップ: 3列
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* ... */}
</div>
```

---

## 🎨 カスタマイズ

### 地図のスタイル変更

```typescript
<GoogleMap
  options={{
    styles: [
      {
        featureType: 'poi',
        stylers: [{ visibility: 'off' }], // POIを非表示
      },
    ],
  }}
/>
```

### グラフの色変更

```typescript
<Radar
  dataKey="score"
  stroke="#FF6B6B"     // 線の色
  fill="#FF6B6B"       // 塗りつぶしの色
  fillOpacity={0.5}    // 透明度
/>
```

---

## 🔍 データフロー

### フロントエンド → バックエンド → BigQuery

```
1. ユーザーがplace_idを入力
   ↓
2. /api/analyze にPOSTリクエスト
   ↓
3. BigQueryから poi_scores_latest ビューを取得
   ↓
4. フロントエンドで可視化コンポーネントに渡す
   ↓
5. MapView & FactorRadarChart で表示
```

### 実装例

```typescript
// app/analysis/[placeId]/page.tsx
export default async function AnalysisPage({
  params,
}: {
  params: { placeId: string };
}) {
  // BigQueryからデータ取得
  const data = await fetch(`/api/poi/${params.placeId}`).then((r) => r.json());

  return (
    <div>
      <MapView pois={[data.poi]} />
      <FactorRadarChart scores={data.factor_scores} />
    </div>
  );
}
```

---

## ⚡ パフォーマンス最適化

### 地図の遅延ロード

```typescript
import dynamic from 'next/dynamic';

const MapView = dynamic(() => import('@/components/MapView'), {
  ssr: false,  // サーバーサイドレンダリングを無効化
  loading: () => <div>Loading map...</div>,
});
```

### メモ化

```typescript
import { memo } from 'react';

export const FactorRadarChart = memo(function FactorRadarChart(props) {
  // ...
});
```

---

## 🐛 トラブルシューティング

### 地図が表示されない

**原因**: APIキーが設定されていない

**解決**:
```bash
# .env.local を確認
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyCsZfi9-SVfeS7bNOpoYryMZj7XOUfvT0k
```

### グラフが表示されない

**原因**: rechartsがインストールされていない

**解決**:
```bash
npm install recharts
```

### マーカーがクリックできない

**原因**: `onMarkerClick` が設定されていない

**解決**:
```typescript
<MapView
  pois={pois}
  onMarkerClick={(poi) => console.log(poi)}  // 追加
/>
```

---

## 📚 参考リンク

- [Google Maps React API Docs](https://react-google-maps-api-docs.netlify.app/)
- [Recharts Documentation](https://recharts.org/)
- [Google Maps Platform](https://developers.google.com/maps)

---

## 🎯 次のステップ

1. **BigQuery統合**: デモデータを実際のBigQueryデータに置き換え
2. **認証追加**: ユーザーログイン機能
3. **リアルタイム更新**: WebSocketでライブデータ更新
4. **エクスポート機能**: PDFレポート生成
5. **モバイルアプリ**: React Nativeへの展開

---

**作成日**: 2025-10-20
**最終更新**: 2025-10-20
