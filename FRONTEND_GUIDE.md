# フロントエンド構築ガイド

## 📋 目次
1. [環境設定](#環境設定)
2. [プロジェクト構造](#プロジェクト構造)
3. [実装する機能](#実装する機能)
4. [ステップバイステップ実装](#ステップバイステップ実装)
5. [コンポーネント設計](#コンポーネント設計)
6. [スタイリングガイド](#スタイリングガイド)

---

## 🔧 環境設定

### 1. 環境変数の設定

`.env.local` ファイルに以下の値を設定してください：

```bash
# Google Maps API Keys
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=あなたのGoogle Maps APIキー
GOOGLE_PLACES_API_KEY=あなたのGoogle Places APIキー

# Anthropic Claude API
ANTHROPIC_API_KEY=あなたのClaude APIキー

# Supabase
NEXT_PUBLIC_SUPABASE_URL=あなたのSupabase URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=あなたのSupabase Anon Key
SUPABASE_SERVICE_KEY=あなたのSupabase Service Key
```

### 2. APIキーの取得方法

#### Google Maps API
1. [Google Cloud Console](https://console.cloud.google.com/) にアクセス
2. 新規プロジェクトを作成
3. 以下のAPIを有効化：
   - Maps JavaScript API
   - Places API (New)
   - Geocoding API
4. 認証情報からAPIキーを作成

#### Claude API
1. [Anthropic Console](https://console.anthropic.com/) にアクセス
2. API Keyを生成（$5の無料クレジットあり）

#### Supabase
1. [Supabase](https://supabase.com/) でプロジェクト作成
2. Settings → API でキーを取得
3. SQL Editorで `database/schema.sql` を実行

---

## 📁 プロジェクト構造

```
ai-review-location-analyst/
├── app/
│   ├── api/
│   │   └── analyze/route.ts          ✅ 完成（バックエンドAPI）
│   ├── dashboard/
│   │   └── [storeId]/page.tsx        🔨 これから作成
│   ├── layout.tsx                     ✅ 完成
│   ├── page.tsx                       ✅ 完成（ランディングページ）
│   └── globals.css                    ✅ 完成
├── components/                         ✅ 基本コンポーネント完成
│   ├── Navigation.tsx
│   ├── SearchBar.tsx
│   ├── FeatureCard.tsx
│   ├── HeroSection.tsx
│   ├── MapSearch.tsx                  🔨 これから作成
│   ├── AnalysisCard.tsx               🔨 これから作成
│   ├── RadarChart.tsx                 🔨 これから作成
│   └── Dashboard.tsx                  🔨 これから作成
├── hooks/                              ✅ 完成
│   ├── useSearch.ts
│   └── useAnalysis.ts
├── lib/                                ✅ 完成
│   ├── api/client.ts
│   ├── constants/index.ts
│   └── utils/
├── types/index.ts                      ✅ 完成
└── .env.local                          ⚠️ 設定が必要
```

---

## 🎯 実装する機能

### Phase 1: 店舗検索とGoogle Maps統合 🔨
- [ ] Google Maps統合コンポーネント
- [ ] 店舗検索オートコンプリート
- [ ] 地図上での店舗表示

### Phase 2: 分析ダッシュボード 🔨
- [ ] 分析結果表示ページ
- [ ] 6因子レーダーチャート
- [ ] スコアカード表示
- [ ] 改善提案リスト

### Phase 3: データ可視化 🔨
- [ ] レビュー推移グラフ
- [ ] トレンドキーワード表示
- [ ] センチメント分析結果

### Phase 4: 競合比較（オプション） 📅
- [ ] 近隣店舗検索
- [ ] 複数店舗の比較チャート

---

## 🚀 ステップバイステップ実装

### Step 1: Google Maps検索コンポーネント

#### 1.1 MapSearchコンポーネントの作成

`components/MapSearch.tsx`:

```typescript
'use client';

import { useState, useEffect, useRef } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { Search, MapPin, Loader2 } from 'lucide-react';

interface PlaceResult {
  place_id: string;
  name: string;
  formatted_address: string;
  rating?: number;
  user_ratings_total?: number;
}

interface MapSearchProps {
  onPlaceSelect: (place: PlaceResult) => void;
  className?: string;
}

export function MapSearch({ onPlaceSelect, className = '' }: MapSearchProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [service, setService] = useState<google.maps.places.PlacesService | null>(null);

  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initMap = async () => {
      const loader = new Loader({
        apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
        version: 'weekly',
        libraries: ['places']
      });

      try {
        const { Map } = await google.maps.importLibrary('maps') as google.maps.MapsLibrary;
        const { PlacesService, AutocompleteService } = await google.maps.importLibrary('places') as google.maps.PlacesLibrary;

        if (mapRef.current) {
          const mapInstance = new Map(mapRef.current, {
            center: { lat: 35.6762, lng: 139.6503 }, // Tokyo
            zoom: 12,
          });
          setMap(mapInstance);
          setService(new PlacesService(mapInstance));
        }
      } catch (error) {
        console.error('Error loading Google Maps:', error);
      }
    };

    initMap();
  }, []);

  const handleSearch = async (value: string) => {
    setQuery(value);

    if (value.length < 2 || !service) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);

    const request = {
      query: value,
      fields: ['place_id', 'name', 'formatted_address', 'rating', 'user_ratings_total'],
    };

    service.textSearch(request, (results, status) => {
      setIsLoading(false);
      if (status === google.maps.places.PlacesServiceStatus.OK && results) {
        setSuggestions(results.slice(0, 5));
        setShowSuggestions(true);
      }
    });
  };

  const handleSelect = (place: PlaceResult) => {
    setQuery(place.name);
    setShowSuggestions(false);
    onPlaceSelect(place);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Search Input */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="店舗名や住所を検索..."
          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
        />
        {isLoading && (
          <Loader2 className="absolute right-3 top-3 h-5 w-5 text-gray-400 animate-spin" />
        )}
      </div>

      {/* Suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full bg-white border rounded-xl shadow-lg max-h-60 overflow-y-auto">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.place_id}
              onClick={() => handleSelect(suggestion)}
              className="w-full px-4 py-3 text-left hover:bg-gray-50"
            >
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">{suggestion.name}</p>
                  <p className="text-sm text-gray-500">{suggestion.formatted_address}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Map */}
      <div ref={mapRef} className="w-full h-64 rounded-xl border" />
    </div>
  );
}
```

#### 1.2 ランディングページに統合

`app/page.tsx` に追加:

```typescript
import { MapSearch } from '@/components/MapSearch';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  const handlePlaceSelect = async (place: any) => {
    // 分析APIを呼び出す
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        place_id: place.place_id,
        user_id: 'demo-user' // 実際は認証されたユーザーID
      }),
    });

    if (response.ok) {
      const data = await response.json();
      router.push(`/dashboard/${data.store_id}`);
    }
  };

  return (
    <div>
      {/* 既存のコンポーネント */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">店舗を検索</h2>
          <MapSearch onPlaceSelect={handlePlaceSelect} />
        </div>
      </section>
    </div>
  );
}
```

---

### Step 2: レーダーチャートコンポーネント

`components/RadarChart.tsx`:

```typescript
'use client';

import { FactorScores } from '@/types';
import { FACTOR_LABELS } from '@/lib/constants';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';

interface RadarChartComponentProps {
  scores: FactorScores;
}

export function RadarChartComponent({ scores }: RadarChartComponentProps) {
  const data = Object.entries(scores).map(([key, value]) => ({
    factor: FACTOR_LABELS[key as keyof typeof FACTOR_LABELS],
    score: value,
    fullMark: 100,
  }));

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis
            dataKey="factor"
            tick={{ fill: '#6b7280', fontSize: 12 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: '#6b7280' }}
          />
          <Radar
            name="スコア"
            dataKey="score"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.5}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

---

### Step 3: 分析結果カードコンポーネント

`components/AnalysisCard.tsx`:

```typescript
'use client';

import { FactorScores } from '@/types';
import { FACTOR_LABELS } from '@/lib/constants';
import { formatScore } from '@/lib/utils';

interface AnalysisCardProps {
  title: string;
  scores: FactorScores;
  overallScore: number;
}

export function AnalysisCard({ title, scores, overallScore }: AnalysisCardProps) {
  return (
    <div className="apple-card p-6">
      <h3 className="text-xl font-semibold mb-4">{title}</h3>

      {/* Overall Score */}
      <div className="text-center mb-6">
        <div className="text-5xl font-bold text-blue-600 mb-2">
          {formatScore(overallScore)}
        </div>
        <div className="text-gray-600">総合スコア</div>
      </div>

      {/* Factor Scores */}
      <div className="space-y-3">
        {Object.entries(scores).map(([key, value]) => (
          <div key={key}>
            <div className="flex justify-between mb-1">
              <span className="text-sm text-gray-600">
                {FACTOR_LABELS[key as keyof typeof FACTOR_LABELS]}
              </span>
              <span className="text-sm font-semibold">{formatScore(value)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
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

`app/dashboard/[storeId]/page.tsx`:

```typescript
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getAnalysis } from '@/lib/api/client';
import { GetAnalysisResponse } from '@/types';
import { Navigation } from '@/components/Navigation';
import { AnalysisCard } from '@/components/AnalysisCard';
import { RadarChartComponent } from '@/components/RadarChart';
import { Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const params = useParams();
  const storeId = params.storeId as string;

  const [data, setData] = useState<GetAnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getAnalysis(storeId);
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'エラーが発生しました');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [storeId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !data?.analysis) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">エラー</h2>
          <p className="text-gray-600">{error || '分析データが見つかりません'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="pt-24 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {data.store.name}
            </h1>
            <p className="text-gray-600">{data.store.address}</p>
          </div>

          {/* Grid Layout */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-6">
              <AnalysisCard
                title="分析結果"
                scores={data.analysis.factor_scores}
                overallScore={data.analysis.overall_score}
              />

              {/* Improvements */}
              <div className="apple-card p-6">
                <h3 className="text-xl font-semibold mb-4">改善提案</h3>
                <ul className="space-y-3">
                  {data.analysis.improvements.map((item, index) => (
                    <li key={index} className="flex items-start space-x-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold">
                        {index + 1}
                      </span>
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Radar Chart */}
              <div className="apple-card p-6">
                <h3 className="text-xl font-semibold mb-4">6因子分析</h3>
                <RadarChartComponent scores={data.analysis.factor_scores} />
              </div>

              {/* Keywords */}
              <div className="apple-card p-6">
                <h3 className="text-xl font-semibold mb-4">トレンドキーワード</h3>
                <div className="flex flex-wrap gap-2">
                  {data.analysis.trending_keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="apple-card p-6">
                <h3 className="text-xl font-semibold mb-4">分析サマリー</h3>
                <p className="text-gray-700 leading-relaxed">
                  {data.analysis.summary}
                </p>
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

## 🎨 スタイリングガイド

### Tailwind CSSクラス

既存の `globals.css` には以下のカスタムクラスが定義されています：

```css
.apple-card {
  @apply bg-white rounded-2xl shadow-sm border border-gray-100;
}

.apple-button {
  @apply bg-blue-600 text-white px-6 py-2.5 rounded-full font-medium
         hover:bg-blue-700 transition-all duration-200;
}

.apple-title {
  @apply text-6xl font-bold tracking-tight;
}

.apple-subtitle {
  @apply text-3xl font-bold;
}

.apple-body {
  @apply text-lg text-gray-600;
}
```

### カラーパレット

- **Primary**: Blue-600 (#2563eb)
- **Success**: Green-600
- **Warning**: Orange-600
- **Error**: Red-600
- **Neutral**: Gray-50 to Gray-900

---

## ✅ 実装チェックリスト

### Phase 1: Google Maps統合
- [ ] MapSearchコンポーネント作成
- [ ] Google Maps API統合
- [ ] オートコンプリート機能
- [ ] ランディングページに統合

### Phase 2: ダッシュボード
- [ ] RadarChartコンポーネント作成
- [ ] AnalysisCardコンポーネント作成
- [ ] ダッシュボードページ作成
- [ ] データフェッチロジック実装

### Phase 3: UX改善
- [ ] ローディング状態の実装
- [ ] エラーハンドリング
- [ ] レスポンシブデザイン確認
- [ ] アニメーション追加

### Phase 4: テストとデバッグ
- [ ] 各コンポーネントのテスト
- [ ] APIエンドポイントのテスト
- [ ] エラーケースのテスト
- [ ] パフォーマンス最適化

---

## 🚀 開発の始め方

1. **環境変数を設定**
   ```bash
   cp .env.example .env.local
   # .env.localを編集してAPIキーを設定
   ```

2. **開発サーバーを起動**
   ```bash
   npm run dev
   ```

3. **MapSearchから実装開始**
   - `components/MapSearch.tsx` を作成
   - Google Maps APIを統合
   - `app/page.tsx` に追加

4. **ダッシュボードを実装**
   - `components/RadarChart.tsx` を作成
   - `components/AnalysisCard.tsx` を作成
   - `app/dashboard/[storeId]/page.tsx` を作成

5. **テストとデバッグ**
   - 各機能をブラウザで確認
   - エラーがあれば修正

---

## 📚 参考リソース

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Recharts](https://recharts.org/en-US/)
- [Google Maps API](https://developers.google.com/maps/documentation)
- [Lucide Icons](https://lucide.dev/)

---

## 🆘 トラブルシューティング

### Google Maps APIエラー
- APIキーが正しく設定されているか確認
- Google Cloud Consoleで必要なAPIが有効化されているか確認
- ブラウザのコンソールでエラーメッセージを確認

### ビルドエラー
- `npm run build` でエラーが出る場合は型定義を確認
- `rm -rf .next` でキャッシュをクリア

### Supabaseエラー
- 環境変数が正しく設定されているか確認
- Supabaseダッシュボードでデータベーススキーマを確認

---

**頑張ってください！何か問題があればいつでも質問してください。**
