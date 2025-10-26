# 🚀 クイックスタートガイド

## 最速でフロントエンドを動かす（30分）

### Step 1: 環境変数を設定（5分）

```bash
# .env.localファイルを編集
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
GOOGLE_PLACES_API_KEY=your_google_places_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_key
```

### Step 2: 開発サーバーを起動（1分）

```bash
npm run dev
```

http://localhost:3000 にアクセス

### Step 3: MapSearchコンポーネントを作成（10分）

`components/MapSearch.tsx` を作成してコピペ：

```typescript
'use client';

import { useState, useEffect, useRef } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { Search, MapPin, Loader2 } from 'lucide-react';

interface PlaceResult {
  place_id: string;
  name: string;
  formatted_address: string;
}

interface MapSearchProps {
  onPlaceSelect: (place: PlaceResult) => void;
}

export function MapSearch({ onPlaceSelect }: MapSearchProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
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
        const { PlacesService } = await google.maps.importLibrary('places') as google.maps.PlacesLibrary;

        if (mapRef.current) {
          const map = new Map(mapRef.current, {
            center: { lat: 35.6762, lng: 139.6503 },
            zoom: 12,
          });

          const service = new PlacesService(map);

          // 検索関数
          (window as any).searchPlaces = (query: string) => {
            setIsLoading(true);
            service.textSearch(
              { query, fields: ['place_id', 'name', 'formatted_address'] },
              (results, status) => {
                setIsLoading(false);
                if (status === google.maps.places.PlacesServiceStatus.OK && results) {
                  setSuggestions(results.slice(0, 5));
                  setShowSuggestions(true);
                }
              }
            );
          };
        }
      } catch (error) {
        console.error('Error:', error);
      }
    };

    initMap();
  }, []);

  const handleSearch = (value: string) => {
    setQuery(value);
    if (value.length > 2 && (window as any).searchPlaces) {
      (window as any).searchPlaces(value);
    }
  };

  return (
    <div className="relative">
      <div className="relative mb-4">
        <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="店舗名を検索..."
          className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
        />
        {isLoading && <Loader2 className="absolute right-3 top-3 h-5 w-5 animate-spin" />}
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full bg-white border rounded-xl shadow-lg max-h-60 overflow-y-auto mb-4">
          {suggestions.map((s) => (
            <button
              key={s.place_id}
              onClick={() => {
                onPlaceSelect(s);
                setShowSuggestions(false);
              }}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-start space-x-3"
            >
              <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <p className="font-medium">{s.name}</p>
                <p className="text-sm text-gray-500">{s.formatted_address}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <div ref={mapRef} className="w-full h-64 rounded-xl border" />
    </div>
  );
}
```

### Step 4: ランディングページに追加（3分）

`app/page.tsx` に以下を追加：

```typescript
import { MapSearch } from '@/components/MapSearch';
import { useRouter } from 'next/navigation';

// Homeコンポーネント内に追加
const router = useRouter();

const handlePlaceSelect = async (place: any) => {
  console.log('Selected:', place);
  // 実装は後で
};

// return内のFeaturesSection前に追加
<section className="py-20 px-6 bg-white">
  <div className="max-w-4xl mx-auto">
    <h2 className="text-3xl font-bold text-center mb-8">店舗を検索</h2>
    <MapSearch onPlaceSelect={handlePlaceSelect} />
  </div>
</section>
```

### Step 5: テスト（5分）

1. http://localhost:3000 にアクセス
2. 「東京 カフェ」と検索
3. 候補が表示されることを確認

---

## 次のステップ（1-2時間）

### RadarChart追加

`components/RadarChart.tsx`:

```typescript
'use client';

import { FactorScores } from '@/types';
import { FACTOR_LABELS } from '@/lib/constants';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';

export function RadarChartComponent({ scores }: { scores: FactorScores }) {
  const data = Object.entries(scores).map(([key, value]) => ({
    factor: FACTOR_LABELS[key as keyof typeof FACTOR_LABELS],
    score: value,
  }));

  return (
    <ResponsiveContainer width="100%" height={400}>
      <RadarChart data={data}>
        <PolarGrid />
        <PolarAngleAxis dataKey="factor" />
        <PolarRadiusAxis domain={[0, 100]} />
        <Radar dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
```

### AnalysisCard追加

`components/AnalysisCard.tsx`:

```typescript
'use client';

import { FactorScores } from '@/types';
import { FACTOR_LABELS } from '@/lib/constants';

export function AnalysisCard({ scores, overallScore }: { scores: FactorScores; overallScore: number }) {
  return (
    <div className="apple-card p-6">
      <div className="text-center mb-6">
        <div className="text-5xl font-bold text-blue-600">{overallScore}</div>
        <div className="text-gray-600">総合スコア</div>
      </div>

      <div className="space-y-3">
        {Object.entries(scores).map(([key, value]) => (
          <div key={key}>
            <div className="flex justify-between mb-1">
              <span className="text-sm">{FACTOR_LABELS[key as keyof typeof FACTOR_LABELS]}</span>
              <span className="text-sm font-bold">{value}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${value}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

### ダッシュボードページ追加

`app/dashboard/[storeId]/page.tsx`:

```typescript
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getAnalysis } from '@/lib/api/client';
import { Navigation } from '@/components/Navigation';
import { AnalysisCard } from '@/components/AnalysisCard';
import { RadarChartComponent } from '@/components/RadarChart';

export default function DashboardPage() {
  const { storeId } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalysis(storeId as string)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [storeId]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">読み込み中...</div>;
  if (!data) return <div>データがありません</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="pt-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-8">{data.store.name}</h1>

          <div className="grid lg:grid-cols-2 gap-8">
            <AnalysisCard
              scores={data.analysis.factor_scores}
              overallScore={data.analysis.overall_score}
            />
            <div className="apple-card p-6">
              <h3 className="text-xl font-bold mb-4">6因子分析</h3>
              <RadarChartComponent scores={data.analysis.factor_scores} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
```

---

## ✅ 動作確認

1. ✅ MapSearchで店舗を検索できる
2. ✅ 店舗をクリックすると分析が開始される
3. ✅ ダッシュボードでレーダーチャートが表示される
4. ✅ スコアカードが表示される

---

## 🔥 よくあるエラーと解決方法

### エラー: "Google Maps API key is required"
**解決**: `.env.local` にAPIキーを設定

### エラー: "Module not found: Can't resolve '@/components/MapSearch'"
**解決**: ファイル名とパスを確認

### エラー: "Invalid supabaseUrl"
**解決**: Supabase URLを `.env.local` に設定

---

## 📚 詳細ガイド

詳しい実装方法は以下を参照：
- [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md) - 完全なガイド
- [IMPLEMENTATION_STEPS.md](IMPLEMENTATION_STEPS.md) - ステップバイステップ

---

**5分で始められます！今すぐ試してみてください！**
