# 実装ステップ詳細ガイド

## 🎯 実装の優先順位

### 優先度: 高 🔴

1. **Google Maps検索機能** (所要時間: 2-3時間)
2. **分析ダッシュボードページ** (所要時間: 3-4時間)
3. **レーダーチャート** (所要時間: 1-2時間)

### 優先度: 中 🟡

4. **分析結果カード** (所要時間: 1-2時間)
5. **キーワード表示** (所要時間: 30分)
6. **改善提案リスト** (所要時間: 1時間)

### 優先度: 低 🟢

7. **アニメーション** (所要時間: 1-2時間)
8. **レスポンシブ対応** (所要時間: 2-3時間)
9. **エラーハンドリング強化** (所要時間: 1-2時間)

---

## 📝 詳細実装ガイド

### Step 1: Google Maps統合 (最優先)

#### 必要なパッケージの確認

```bash
# 既にインストール済み
npm list @googlemaps/js-api-loader
npm list lucide-react
```

#### 実装ファイル: `components/MapSearch.tsx`

**重要なポイント:**

1. **APIキーの読み込み**
   ```typescript
   const loader = new Loader({
     apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
     version: 'weekly',
     libraries: ['places']
   });
   ```

2. **非同期ライブラリ読み込み**
   ```typescript
   const { Map } = await google.maps.importLibrary('maps') as google.maps.MapsLibrary;
   const { PlacesService } = await google.maps.importLibrary('places') as google.maps.PlacesLibrary;
   ```

3. **検索リクエスト**
   ```typescript
   const request = {
     query: searchQuery,
     fields: ['place_id', 'name', 'formatted_address', 'rating', 'user_ratings_total'],
   };

   service.textSearch(request, (results, status) => {
     if (status === google.maps.places.PlacesServiceStatus.OK) {
       setSuggestions(results);
     }
   });
   ```

#### テスト方法

1. 開発サーバーを起動: `npm run dev`
2. http://localhost:3000 にアクセス
3. 検索バーに「東京 カフェ」と入力
4. 候補が表示されることを確認
5. 店舗をクリックして詳細が取得されることを確認

---

### Step 2: レーダーチャート実装

#### 実装ファイル: `components/RadarChart.tsx`

**完全なコード例:**

```typescript
'use client';

import { FactorScores } from '@/types';
import { FACTOR_LABELS } from '@/lib/constants';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Legend,
  Tooltip
} from 'recharts';

interface RadarChartComponentProps {
  scores: FactorScores;
  className?: string;
}

export function RadarChartComponent({ scores, className = '' }: RadarChartComponentProps) {
  // データを変換
  const data = Object.entries(scores).map(([key, value]) => ({
    factor: FACTOR_LABELS[key as keyof typeof FACTOR_LABELS],
    score: value,
    fullMark: 100,
  }));

  return (
    <div className={`w-full h-[400px] ${className}`}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          {/* グリッド */}
          <PolarGrid stroke="#e5e7eb" strokeWidth={1} />

          {/* 軸ラベル */}
          <PolarAngleAxis
            dataKey="factor"
            tick={{ fill: '#6b7280', fontSize: 14, fontWeight: 500 }}
          />

          {/* 数値軸 */}
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            tickCount={6}
          />

          {/* ツールチップ */}
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '8px 12px'
            }}
          />

          {/* レーダー */}
          <Radar
            name="スコア"
            dataKey="score"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.6}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

#### スタイリングのポイント

- **色**: Blue-600 (#3b82f6) をメインカラーに
- **透明度**: 0.6でチャートを見やすく
- **グリッド**: 薄いグレー (#e5e7eb) で邪魔にならないように

---

### Step 3: 分析カードコンポーネント

#### 実装ファイル: `components/AnalysisCard.tsx`

**プログレスバー付きの完全版:**

```typescript
'use client';

import { FactorScores } from '@/types';
import { FACTOR_LABELS } from '@/lib/constants';
import { formatScore } from '@/lib/utils';

interface AnalysisCardProps {
  title: string;
  scores: FactorScores;
  overallScore: number;
  className?: string;
}

export function AnalysisCard({ title, scores, overallScore, className = '' }: AnalysisCardProps) {
  // スコアに応じて色を変える
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-600';
    if (score >= 60) return 'bg-blue-600';
    if (score >= 40) return 'bg-yellow-600';
    return 'bg-red-600';
  };

  const getScoreTextColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className={`apple-card p-6 ${className}`}>
      <h3 className="text-xl font-semibold text-gray-900 mb-6">{title}</h3>

      {/* Overall Score Circle */}
      <div className="text-center mb-8">
        <div className={`text-6xl font-bold mb-2 ${getScoreTextColor(overallScore)}`}>
          {formatScore(overallScore)}
        </div>
        <div className="text-gray-600 text-sm">総合スコア</div>
      </div>

      {/* Factor Scores with Progress Bars */}
      <div className="space-y-4">
        {Object.entries(scores).map(([key, value]) => (
          <div key={key}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">
                {FACTOR_LABELS[key as keyof typeof FACTOR_LABELS]}
              </span>
              <span className={`text-sm font-bold ${getScoreTextColor(value)}`}>
                {formatScore(value)}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className={`h-2.5 rounded-full transition-all duration-500 ${getScoreColor(value)}`}
                style={{ width: `${value}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

### Step 4: ダッシュボードページ

#### ディレクトリ作成

```bash
mkdir -p app/dashboard/[storeId]
```

#### 実装ファイル: `app/dashboard/[storeId]/page.tsx`

**完全版（エラーハンドリング付き）:**

```typescript
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getAnalysis } from '@/lib/api/client';
import { GetAnalysisResponse } from '@/types';
import { Navigation } from '@/components/Navigation';
import { AnalysisCard } from '@/components/AnalysisCard';
import { RadarChartComponent } from '@/components/RadarChart';
import { Loader2, ArrowLeft, AlertCircle } from 'lucide-react';

export default function DashboardPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;

  const [data, setData] = useState<GetAnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const result = await getAnalysis(storeId);
        setData(result);
      } catch (err) {
        console.error('Error fetching analysis:', err);
        setError(err instanceof Error ? err.message : '分析データの取得に失敗しました');
      } finally {
        setIsLoading(false);
      }
    };

    if (storeId) {
      fetchData();
    }
  }, [storeId]);

  // ローディング状態
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">分析結果を読み込んでいます...</p>
        </div>
      </div>
    );
  }

  // エラー状態
  if (error || !data?.analysis) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="pt-32 px-6">
          <div className="max-w-2xl mx-auto text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">エラー</h2>
            <p className="text-gray-600 mb-6">
              {error || '分析データが見つかりません'}
            </p>
            <button
              onClick={() => router.push('/')}
              className="apple-button"
            >
              ホームに戻る
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { store, analysis } = data;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="pt-24 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Back Button */}
          <button
            onClick={() => router.push('/')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6 transition"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>戻る</span>
          </button>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {store.name}
            </h1>
            <p className="text-gray-600">{store.address}</p>
            {store.rating && (
              <div className="flex items-center space-x-2 mt-2">
                <span className="text-yellow-500">★</span>
                <span className="font-semibold">{store.rating}</span>
                {store.review_count && (
                  <span className="text-gray-500">
                    ({store.review_count} レビュー)
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Grid Layout */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Score Card */}
              <AnalysisCard
                title="分析結果"
                scores={analysis.factor_scores}
                overallScore={analysis.overall_score}
              />

              {/* Improvements */}
              <div className="apple-card p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  改善提案
                </h3>
                <ul className="space-y-3">
                  {analysis.improvements.map((item, index) => (
                    <li key={index} className="flex items-start space-x-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold">
                        {index + 1}
                      </span>
                      <span className="text-gray-700 leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Radar Chart */}
              <div className="apple-card p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  6因子分析
                </h3>
                <RadarChartComponent scores={analysis.factor_scores} />
              </div>

              {/* Keywords */}
              <div className="apple-card p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  トレンドキーワード
                </h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.trending_keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-medium hover:bg-blue-100 transition"
                    >
                      #{keyword}
                    </span>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="apple-card p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  分析サマリー
                </h3>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {analysis.summary}
                </p>
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>分析対象レビュー数</span>
                    <span className="font-semibold">{analysis.review_count}件</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
```

---

## 🧪 テストシナリオ

### 1. Google Maps検索のテスト

```
✓ 検索バーに「東京 カフェ」と入力
✓ 候補が5件表示される
✓ 店舗をクリックすると地図が更新される
✓ 分析が開始される
```

### 2. ダッシュボードのテスト

```
✓ ローディング状態が表示される
✓ 分析結果が正しく表示される
✓ レーダーチャートが描画される
✓ 改善提案リストが表示される
✓ キーワードが表示される
```

### 3. エラーハンドリングのテスト

```
✓ 無効なstore_idでエラーが表示される
✓ ネットワークエラーで適切なメッセージが表示される
✓ 戻るボタンが機能する
```

---

## 🎨 デザインガイドライン

### スペーシング

- **セクション間**: `space-y-6` または `gap-6`
- **カード内**: `p-6` (24px)
- **要素間**: `space-y-3` または `mb-3` (12px)

### フォント

- **タイトル**: `text-4xl font-bold`
- **サブタイトル**: `text-xl font-semibold`
- **本文**: `text-base` (デフォルト)
- **小文字**: `text-sm`

### カラー

- **Primary**: `text-blue-600`, `bg-blue-600`
- **Success**: `text-green-600`, `bg-green-600`
- **Warning**: `text-yellow-600`, `bg-yellow-600`
- **Error**: `text-red-600`, `bg-red-600`

---

## 📦 必要な追加コンポーネント（オプション）

### LoadingSpinner コンポーネント

```typescript
// components/LoadingSpinner.tsx
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  return (
    <Loader2 className={`animate-spin text-blue-600 ${sizeClasses[size]} ${className}`} />
  );
}
```

### ErrorMessage コンポーネント

```typescript
// components/ErrorMessage.tsx
import { AlertCircle } from 'lucide-react';

interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ title = 'エラー', message, onRetry }: ErrorMessageProps) {
  return (
    <div className="text-center py-12">
      <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 mb-4">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="apple-button">
          再試行
        </button>
      )}
    </div>
  );
}
```

---

## 🚀 デプロイ前チェックリスト

- [ ] 全ての環境変数が設定されている
- [ ] `npm run build` が成功する
- [ ] Google Maps APIキーの制限が設定されている
- [ ] エラーハンドリングが適切に実装されている
- [ ] レスポンシブデザインが機能している
- [ ] ローディング状態が適切に表示される
- [ ] 全ての画像が最適化されている

---

**これで全ての実装準備が整いました！頑張ってください！**
