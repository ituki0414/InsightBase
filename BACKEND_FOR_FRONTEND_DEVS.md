# 🔧 バックエンド構成ガイド（フロントエンド開発者向け）

## 📋 目次
1. [バックエンド概要](#バックエンド概要)
2. [API エンドポイント](#api-エンドポイント)
3. [データフロー](#データフロー)
4. [データベース構造](#データベース構造)
5. [使用しているサービス](#使用しているサービス)
6. [フロントエンドからの呼び出し方](#フロントエンドからの呼び出し方)
7. [エラーハンドリング](#エラーハンドリング)

---

## 🎯 バックエンド概要

このプロジェクトのバックエンドは**完全に実装済み**です。フロントエンド開発者は以下のAPIを呼び出すだけで、店舗分析機能を利用できます。

### 主な機能
- 📍 Google Places APIから店舗情報とレビューを取得
- 🤖 Claude AIでレビューを6因子で分析
- 💾 Supabaseにデータを保存
- 📊 分析結果をJSON形式で返却

### アーキテクチャ図

```
┌─────────────────┐
│  フロントエンド  │
│   (あなたが作る)  │
└────────┬────────┘
         │ HTTP Request
         ↓
┌─────────────────────────────────────┐
│       Next.js API Routes            │
│  /api/analyze (POST/GET)            │
└────┬──────────────────────┬─────────┘
     │                      │
     ↓                      ↓
┌──────────────┐    ┌─────────────┐
│ Google Places│    │   Claude    │
│     API      │    │  3.5 Sonnet │
└──────┬───────┘    └──────┬──────┘
       │                   │
       └─────────┬─────────┘
                 ↓
         ┌──────────────┐
         │   Supabase   │
         │  (Database)  │
         └──────────────┘
```

---

## 🌐 API エンドポイント

### 1. 店舗を分析する

**エンドポイント**: `POST /api/analyze`

**説明**: Google Place IDを渡すと、その店舗のレビューを分析して結果を返します。

**リクエスト**:
```typescript
POST /api/analyze
Content-Type: application/json

{
  "place_id": "ChIJN1t_tDeuEmsRUsoyG83frY4",  // Google Place ID
  "user_id": "demo-user-123"                   // ユーザーID
}
```

**レスポンス**:
```typescript
{
  "success": true,
  "store_id": "550e8400-e29b-41d4-a716-446655440000",    // データベースのID
  "analysis_id": "660e8400-e29b-41d4-a716-446655440001", // 分析結果のID
  "result": {
    "store_name": "スターバックス 渋谷店",
    "factor_scores": {
      "taste_quality": 85,              // 味・品質（0-100）
      "service": 72,                    // サービス（0-100）
      "atmosphere": 90,                 // 雰囲気（0-100）
      "cleanliness": 88,                // 清潔さ（0-100）
      "value_for_money": 75,            // コスパ（0-100）
      "location_accessibility": 80      // 立地・アクセス（0-100）
    },
    "overall_score": 82,                // 総合スコア（0-100）
    "sentiment": "positive",             // センチメント
    "trending_keywords": [               // トレンドキーワード
      "美味しい",
      "おしゃれ",
      "混雑",
      "Wi-Fi完備"
    ],
    "summary": "全体的に高評価。特に味と雰囲気が好評。",
    "improvements": [                    // 改善提案
      "ピーク時のスタッフ増員でスムーズな接客を実現",
      "予約システムの導入で待ち時間を短縮",
      "メニュー説明の充実化"
    ],
    "review_count": 50                   // 分析したレビュー数
  }
}
```

**エラーレスポンス**:
```typescript
{
  "error": "No reviews found for this place",
  "details": "詳細なエラーメッセージ"
}
```

---

### 2. 分析結果を取得する

**エンドポイント**: `GET /api/analyze?store_id={store_id}`

**説明**: 保存済みの分析結果を取得します。

**リクエスト**:
```
GET /api/analyze?store_id=550e8400-e29b-41d4-a716-446655440000
```

**レスポンス**:
```typescript
{
  "store": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "スターバックス 渋谷店",
    "address": "東京都渋谷区道玄坂1-2-3",
    "rating": 4.2,
    "review_count": 1234,
    "last_analyzed": "2025-10-19T12:00:00Z"
  },
  "analysis": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "store_id": "550e8400-e29b-41d4-a716-446655440000",
    "factor_scores": { /* ... */ },
    "overall_score": 82,
    "sentiment": "positive",
    "trending_keywords": [ /* ... */ ],
    "summary": "...",
    "improvements": [ /* ... */ ],
    "review_count": 50,
    "analyzed_at": "2025-10-19T12:00:00Z"
  }
}
```

---

## 🔄 データフロー

### 新規分析のフロー

```
1. ユーザーが店舗を検索
   ↓
2. フロントエンドがGoogle Maps APIで店舗を検索
   ↓
3. ユーザーが店舗を選択
   ↓
4. フロントエンドがPOST /api/analyzeを呼び出す
   ↓
5. バックエンドの処理:
   a. Google Places APIからレビューを取得（最大50件）
   b. Claudeでレビューを分析
      - 6因子スコアリング
      - センチメント分析
      - キーワード抽出
      - 改善提案生成
   c. Supabaseにデータを保存
   ↓
6. フロントエンドが結果を受け取る
   ↓
7. ダッシュボードに遷移して結果を表示
```

### 処理時間の目安
- レビュー取得: 1-2秒
- AI分析: 5-10秒
- データ保存: 1秒未満
- **合計: 約7-13秒**

---

## 🗄️ データベース構造

### テーブル: `stores`
店舗の基本情報を保存

| カラム名 | 型 | 説明 |
|---------|-----|------|
| `id` | UUID | 主キー |
| `user_id` | TEXT | ユーザーID |
| `place_id` | TEXT | Google Place ID |
| `name` | TEXT | 店舗名 |
| `address` | TEXT | 住所 |
| `location` | GEOGRAPHY | 位置情報（PostGIS） |
| `category` | TEXT | カテゴリ（例: restaurant） |
| `rating` | FLOAT | Google評価 |
| `review_count` | INTEGER | レビュー数 |
| `price_level` | INTEGER | 価格帯（1-4） |
| `last_analyzed` | TIMESTAMP | 最終分析日時 |

### テーブル: `analyses`
分析結果を保存

| カラム名 | 型 | 説明 |
|---------|-----|------|
| `id` | UUID | 主キー |
| `store_id` | UUID | 店舗ID（外部キー） |
| `factor_scores` | JSONB | 6因子スコア |
| `overall_score` | INTEGER | 総合スコア |
| `sentiment` | TEXT | センチメント |
| `trending_keywords` | TEXT[] | キーワード配列 |
| `summary` | TEXT | サマリー |
| `improvements` | TEXT[] | 改善提案配列 |
| `review_count` | INTEGER | 分析したレビュー数 |
| `analyzed_at` | TIMESTAMP | 分析日時 |

### テーブル: `review_cache`
レビューをキャッシュ（API制限対策）

| カラム名 | 型 | 説明 |
|---------|-----|------|
| `id` | UUID | 主キー |
| `place_id` | TEXT | Google Place ID |
| `reviews` | JSONB | レビューデータ |
| `cached_at` | TIMESTAMP | キャッシュ日時 |

**注**: キャッシュは7日間有効

---

## 🔌 使用しているサービス

### 1. Google Places API
**役割**: 店舗情報とレビューの取得

**取得するデータ**:
- 店舗名、住所、位置情報
- Google評価（星の数）
- レビューテキスト（最大50件）
- 価格帯、カテゴリ

**制限**:
- レビューは1リクエストあたり最大5件
- 複数回APIを呼んで最大50件まで取得

### 2. Claude 3.5 Sonnet API
**役割**: レビューのAI分析

**分析内容**:
- 6因子スコアリング（各0-100点）
- センチメント判定（5段階）
- トレンドキーワード抽出（最大10個）
- 改善提案生成（3-5個）

**処理時間**: 約5-10秒

### 3. Supabase
**役割**: データベースとストレージ

**機能**:
- PostgreSQL（店舗・分析データ保存）
- PostGIS（位置情報処理）
- レビューキャッシュ

---

## 💻 フロントエンドからの呼び出し方

### 準備: APIクライアントを使用

既に `lib/api/client.ts` が用意されています：

```typescript
import { apiClient } from '@/lib/api/client';

// 使い方
const result = await apiClient.analyzeStore(placeId, userId);
```

### 例1: 店舗を分析する

```typescript
'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/api/client';
import { useRouter } from 'next/navigation';

export function SearchComponent() {
  const router = useRouter();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePlaceSelect = async (placeId: string) => {
    setIsAnalyzing(true);
    setError(null);

    try {
      // バックエンドAPIを呼び出し
      const result = await apiClient.analyzeStore(
        placeId,
        'demo-user-123' // 実際は認証されたユーザーID
      );

      // 成功したらダッシュボードに遷移
      router.push(`/dashboard/${result.store_id}`);

    } catch (err) {
      setError(err instanceof Error ? err.message : '分析に失敗しました');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div>
      {isAnalyzing && <p>分析中...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {/* 検索UI */}
    </div>
  );
}
```

### 例2: 分析結果を取得する

```typescript
'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api/client';
import { GetAnalysisResponse } from '@/types';

export default function DashboardPage({ params }: { params: { storeId: string } }) {
  const [data, setData] = useState<GetAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await apiClient.getAnalysis(params.storeId);
        setData(result);
      } catch (error) {
        console.error('Failed to fetch analysis:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params.storeId]);

  if (loading) return <div>読み込み中...</div>;
  if (!data) return <div>データが見つかりません</div>;

  return (
    <div>
      <h1>{data.store.name}</h1>
      <p>総合スコア: {data.analysis?.overall_score}</p>
      {/* 分析結果の表示 */}
    </div>
  );
}
```

### 例3: fetchを直接使う場合

```typescript
// POST /api/analyze
const response = await fetch('/api/analyze', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    place_id: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
    user_id: 'demo-user-123'
  }),
});

if (!response.ok) {
  throw new Error('分析に失敗しました');
}

const data = await response.json();
console.log(data.result);

// GET /api/analyze
const response = await fetch(`/api/analyze?store_id=${storeId}`);
const data = await response.json();
console.log(data.store, data.analysis);
```

---

## ⚠️ エラーハンドリング

### よくあるエラーとその対処

#### 1. `No reviews found for this place`
**原因**: 店舗にレビューがない、またはGoogle APIから取得できない

**対処**:
```typescript
try {
  await apiClient.analyzeStore(placeId, userId);
} catch (error) {
  if (error.message.includes('No reviews found')) {
    alert('この店舗にはレビューがありません');
  }
}
```

#### 2. `Analysis failed`
**原因**: Claude APIのエラー、レート制限など

**対処**:
```typescript
try {
  await apiClient.analyzeStore(placeId, userId);
} catch (error) {
  if (error.message.includes('Analysis failed')) {
    alert('分析に失敗しました。しばらくしてから再試行してください');
  }
}
```

#### 3. `place_id and user_id are required`
**原因**: リクエストパラメータが不足

**対処**:
```typescript
if (!placeId || !userId) {
  console.error('place_idとuser_idは必須です');
  return;
}

await apiClient.analyzeStore(placeId, userId);
```

#### 4. タイムアウト
**原因**: 分析に時間がかかりすぎている

**対処**:
```typescript
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 30000); // 30秒

try {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ place_id: placeId, user_id: userId }),
    signal: controller.signal
  });
  clearTimeout(timeoutId);
} catch (error) {
  if (error.name === 'AbortError') {
    alert('タイムアウトしました。もう一度お試しください');
  }
}
```

---

## 🎨 レスポンスデータの使い方

### 6因子スコアをレーダーチャートで表示

```typescript
import { RadarChart } from 'recharts';

const data = Object.entries(result.factor_scores).map(([key, value]) => ({
  factor: FACTOR_LABELS[key], // "味・品質"など
  score: value                 // 0-100の数値
}));

<RadarChart data={data}>
  <Radar dataKey="score" />
</RadarChart>
```

### センチメントに応じた色分け

```typescript
const sentimentColors = {
  very_positive: 'text-green-600',
  positive: 'text-blue-600',
  neutral: 'text-gray-600',
  negative: 'text-orange-600',
  very_negative: 'text-red-600'
};

<span className={sentimentColors[result.sentiment]}>
  {result.sentiment}
</span>
```

### 改善提案をリスト表示

```typescript
<ul>
  {result.improvements.map((item, index) => (
    <li key={index}>
      <span>{index + 1}.</span>
      <span>{item}</span>
    </li>
  ))}
</ul>
```

---

## 🔍 デバッグのヒント

### 1. APIレスポンスをコンソールで確認

```typescript
const result = await apiClient.analyzeStore(placeId, userId);
console.log('API Response:', JSON.stringify(result, null, 2));
```

### 2. ネットワークタブで確認
- ブラウザのDevTools → Network
- `/api/analyze` のリクエスト/レスポンスを確認

### 3. バックエンドのログを確認
```bash
# 開発サーバーのコンソールに表示される
npm run dev

# ログの例:
# Fetching place details for: ChIJ...
# Analyzing 50 reviews...
# Analysis saved: 660e8400-...
```

---

## 📊 パフォーマンス最適化

### 1. ローディング状態を表示

ユーザーに待ち時間を伝える：

```typescript
const [progress, setProgress] = useState('');

const analyze = async () => {
  setProgress('店舗情報を取得中...');
  await new Promise(r => setTimeout(r, 2000));

  setProgress('レビューを分析中...');
  const result = await apiClient.analyzeStore(placeId, userId);

  setProgress('完了！');
};
```

### 2. キャッシュの活用

同じ店舗の分析は7日間キャッシュされます：

```typescript
// 最初の分析: 10秒かかる
await apiClient.analyzeStore(placeId, userId);

// 7日以内の再分析: 1秒で完了（キャッシュから取得）
await apiClient.analyzeStore(placeId, userId);
```

---

## 🧪 テスト用データ

### テスト用のPlace ID

```typescript
const testPlaceIds = {
  // スターバックス 渋谷スクランブルスクエア店
  starbucks: 'ChIJjWPqin-MGGARyVk68z7msXY',

  // マクドナルド 渋谷センター街店
  mcdonalds: 'ChIJK7gN_3-MGGARSwMat_Hu-Jw',

  // ※実際のPlace IDに置き換えてください
};
```

### モックレスポンス（テスト用）

```typescript
const mockAnalysisResult = {
  success: true,
  store_id: 'mock-store-id',
  analysis_id: 'mock-analysis-id',
  result: {
    store_name: 'テストカフェ',
    factor_scores: {
      taste_quality: 85,
      service: 72,
      atmosphere: 90,
      cleanliness: 88,
      value_for_money: 75,
      location_accessibility: 80
    },
    overall_score: 82,
    sentiment: 'positive',
    trending_keywords: ['美味しい', 'おしゃれ'],
    summary: 'テスト用の分析結果です',
    improvements: ['改善提案1', '改善提案2'],
    review_count: 50
  }
};
```

---

## ✅ チェックリスト

フロントエンド実装前に確認：

- [ ] `.env.local` に全てのAPIキーを設定した
- [ ] `npm run dev` でサーバーが起動する
- [ ] `/api/analyze` エンドポイントが存在する
- [ ] `lib/api/client.ts` が存在する
- [ ] Supabaseにテーブルが作成されている

---

## 📚 参考リンク

- **型定義**: [`types/index.ts`](types/index.ts)
- **APIクライアント**: [`lib/api/client.ts`](lib/api/client.ts)
- **バックエンド実装**: [`app/api/analyze/route.ts`](app/api/analyze/route.ts)
- **定数**: [`lib/constants/index.ts`](lib/constants/index.ts)

---

## 🆘 困ったときは

### バックエンドが動かない場合

1. 環境変数を確認
2. `npm run build` でエラーがないか確認
3. サーバーログを確認

### APIエラーが発生する場合

1. リクエストボディを確認
2. ブラウザのNetwork タブを確認
3. サーバーのコンソールログを確認

---

**バックエンドは完全に実装済みです。フロントエンドからAPIを呼び出すだけで動作します！**
