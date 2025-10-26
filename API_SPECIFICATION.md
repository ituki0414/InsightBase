# 📡 API仕様書

## 基本情報

**Base URL**: `http://localhost:3000` (開発環境)
**Content-Type**: `application/json`
**認証**: なし（デモ版） / Bearer Token（本番環境）

---

## エンドポイント一覧

| メソッド | エンドポイント | 説明 |
|---------|---------------|------|
| POST | `/api/analyze` | 店舗のレビューを分析 |
| GET | `/api/analyze?store_id={id}` | 分析結果を取得 |

---

## 📝 POST /api/analyze

店舗のGoogle Place IDを渡すと、レビューを分析して結果を返します。

### リクエスト

**Method**: `POST`
**Endpoint**: `/api/analyze`
**Content-Type**: `application/json`

#### リクエストボディ

```json
{
  "place_id": "ChIJN1t_tDeuEmsRUsoyG83frY4",
  "user_id": "user-123"
}
```

| フィールド | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| `place_id` | string | ✅ | Google Place ID |
| `user_id` | string | ✅ | ユーザーID |

#### リクエスト例（cURL）

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "place_id": "ChIJN1t_tDeuEmsRUsoyG83frY4",
    "user_id": "demo-user"
  }'
```

#### リクエスト例（JavaScript）

```javascript
const response = await fetch('/api/analyze', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    place_id: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
    user_id: 'demo-user'
  }),
});

const data = await response.json();
```

#### リクエスト例（TypeScript）

```typescript
import { apiClient } from '@/lib/api/client';

const result = await apiClient.analyzeStore(
  'ChIJN1t_tDeuEmsRUsoyG83frY4',
  'demo-user'
);
```

---

### レスポンス

#### 成功レスポンス（200 OK）

```json
{
  "success": true,
  "store_id": "550e8400-e29b-41d4-a716-446655440000",
  "analysis_id": "660e8400-e29b-41d4-a716-446655440001",
  "result": {
    "store_name": "スターバックス 渋谷店",
    "factor_scores": {
      "taste_quality": 85,
      "service": 72,
      "atmosphere": 90,
      "cleanliness": 88,
      "value_for_money": 75,
      "location_accessibility": 80
    },
    "overall_score": 82,
    "sentiment": "positive",
    "trending_keywords": [
      "美味しい",
      "おしゃれ",
      "混雑",
      "Wi-Fi完備",
      "コンセントあり"
    ],
    "summary": "全体的に高評価。特に味と雰囲気が好評だが、混雑時のサービスに改善の余地あり。",
    "improvements": [
      "ピーク時のスタッフ増員でスムーズな接客を実現",
      "予約システムの導入で待ち時間を短縮",
      "メニュー説明の充実化"
    ],
    "review_count": 50
  }
}
```

#### レスポンスフィールド

| フィールド | 型 | 説明 |
|-----------|-----|------|
| `success` | boolean | 成功フラグ |
| `store_id` | string (UUID) | データベースに保存された店舗ID |
| `analysis_id` | string (UUID) | 分析結果のID |
| `result` | object | 分析結果 |
| `result.store_name` | string | 店舗名 |
| `result.factor_scores` | object | 6因子スコア |
| `result.factor_scores.taste_quality` | number (0-100) | 味・品質スコア |
| `result.factor_scores.service` | number (0-100) | サービススコア |
| `result.factor_scores.atmosphere` | number (0-100) | 雰囲気スコア |
| `result.factor_scores.cleanliness` | number (0-100) | 清潔さスコア |
| `result.factor_scores.value_for_money` | number (0-100) | コスパスコア |
| `result.factor_scores.location_accessibility` | number (0-100) | 立地・アクセススコア |
| `result.overall_score` | number (0-100) | 総合スコア |
| `result.sentiment` | string | センチメント（5段階） |
| `result.trending_keywords` | string[] | トレンドキーワード配列 |
| `result.summary` | string | 分析サマリー |
| `result.improvements` | string[] | 改善提案配列 |
| `result.review_count` | number | 分析したレビュー数 |

#### センチメントの値

| 値 | 説明 |
|----|------|
| `very_positive` | 非常にポジティブ |
| `positive` | ポジティブ |
| `neutral` | 中立 |
| `negative` | ネガティブ |
| `very_negative` | 非常にネガティブ |

---

### エラーレスポンス

#### 400 Bad Request

リクエストパラメータが不足している場合

```json
{
  "error": "place_id and user_id are required"
}
```

#### 404 Not Found

店舗にレビューが見つからない場合

```json
{
  "error": "No reviews found for this place"
}
```

#### 500 Internal Server Error

サーバー内部エラー

```json
{
  "error": "Analysis failed",
  "details": "詳細なエラーメッセージ"
}
```

---

## 📊 GET /api/analyze

保存済みの分析結果を取得します。

### リクエスト

**Method**: `GET`
**Endpoint**: `/api/analyze?store_id={store_id}`

#### クエリパラメータ

| パラメータ | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| `store_id` | string (UUID) | ✅ | 店舗ID |

#### リクエスト例（cURL）

```bash
curl "http://localhost:3000/api/analyze?store_id=550e8400-e29b-41d4-a716-446655440000"
```

#### リクエスト例（JavaScript）

```javascript
const storeId = '550e8400-e29b-41d4-a716-446655440000';
const response = await fetch(`/api/analyze?store_id=${storeId}`);
const data = await response.json();
```

#### リクエスト例（TypeScript）

```typescript
import { apiClient } from '@/lib/api/client';

const data = await apiClient.getAnalysis('550e8400-e29b-41d4-a716-446655440000');
```

---

### レスポンス

#### 成功レスポンス（200 OK）

```json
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
    "factor_scores": {
      "taste_quality": 85,
      "service": 72,
      "atmosphere": 90,
      "cleanliness": 88,
      "value_for_money": 75,
      "location_accessibility": 80
    },
    "overall_score": 82,
    "sentiment": "positive",
    "trending_keywords": [
      "美味しい",
      "おしゃれ",
      "混雑",
      "Wi-Fi完備"
    ],
    "summary": "全体的に高評価。",
    "improvements": [
      "ピーク時のスタッフ増員",
      "予約システムの導入"
    ],
    "review_count": 50,
    "analyzed_at": "2025-10-19T12:00:00Z",
    "created_at": "2025-10-19T12:00:00Z"
  }
}
```

#### レスポンスフィールド

| フィールド | 型 | 説明 |
|-----------|-----|------|
| `store` | object | 店舗情報 |
| `store.id` | string (UUID) | 店舗ID |
| `store.name` | string | 店舗名 |
| `store.address` | string | 住所 |
| `store.rating` | number | Google評価 |
| `store.review_count` | number | レビュー数 |
| `store.last_analyzed` | string (ISO 8601) | 最終分析日時 |
| `analysis` | object \| null | 分析結果（なければnull） |
| `analysis.id` | string (UUID) | 分析ID |
| `analysis.store_id` | string (UUID) | 店舗ID |
| `analysis.*` | - | POST /api/analyzeのresultと同じ構造 |
| `analysis.analyzed_at` | string (ISO 8601) | 分析日時 |
| `analysis.created_at` | string (ISO 8601) | 作成日時 |

---

### エラーレスポンス

#### 400 Bad Request

```json
{
  "error": "store_id is required"
}
```

#### 404 Not Found

分析結果が見つからない場合（analysisはnullで返る）

```json
{
  "store": { ... },
  "analysis": null
}
```

#### 500 Internal Server Error

```json
{
  "error": "Failed to get analysis",
  "details": "詳細なエラーメッセージ"
}
```

---

## 🔐 認証（将来の実装）

### Bearer Token認証

本番環境では以下のように認証ヘッダーを追加：

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "place_id": "ChIJN1t_tDeuEmsRUsoyG83frY4"
  }'
```

**注**: 認証時は`user_id`は自動的にトークンから取得されます。

---

## ⏱️ レート制限（将来の実装）

| プラン | リクエスト制限 |
|--------|---------------|
| Free | 10 リクエスト/時間 |
| Basic | 100 リクエスト/時間 |
| Pro | 1000 リクエスト/時間 |

レート制限を超えた場合：

```json
{
  "error": "Too many requests",
  "retry_after": 3600
}
```

HTTPステータス: `429 Too Many Requests`

---

## 🧪 テスト用データ

### テスト用Place ID

以下のPlace IDはテスト用に使用できます：

```javascript
const testPlaces = {
  // 実際の店舗Place IDを設定してください
  starbucks: 'ChIJ...',
  mcdonalds: 'ChIJ...',
};
```

### モックレスポンス

開発中は以下のモックデータを使用できます：

```typescript
const mockResponse = {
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

## 📋 型定義（TypeScript）

### リクエスト型

```typescript
interface AnalyzeRequest {
  place_id: string;
  user_id: string;
}
```

### レスポンス型

```typescript
interface AnalyzeResponse {
  success: boolean;
  store_id: string;
  analysis_id: string;
  result: {
    store_name: string;
    factor_scores: {
      taste_quality: number;
      service: number;
      atmosphere: number;
      cleanliness: number;
      value_for_money: number;
      location_accessibility: number;
    };
    overall_score: number;
    sentiment: 'very_positive' | 'positive' | 'neutral' | 'negative' | 'very_negative';
    trending_keywords: string[];
    summary: string;
    improvements: string[];
    review_count: number;
  };
}

interface GetAnalysisResponse {
  store: {
    id: string;
    name: string;
    address: string;
    rating?: number;
    review_count?: number;
    last_analyzed?: string;
  };
  analysis: {
    id: string;
    store_id: string;
    factor_scores: FactorScores;
    overall_score: number;
    sentiment: Sentiment;
    trending_keywords: string[];
    summary: string;
    improvements: string[];
    review_count: number;
    analyzed_at: string;
    created_at: string;
  } | null;
}
```

これらの型は `types/index.ts` で定義されています。

---

## 🚨 エラーコード一覧

| コード | 説明 | 対処方法 |
|-------|------|---------|
| 400 | リクエストパラメータ不足 | 必須パラメータを確認 |
| 401 | 認証エラー（将来） | トークンを確認 |
| 404 | データが見つからない | place_idまたはstore_idを確認 |
| 429 | レート制限超過（将来） | 時間をおいて再試行 |
| 500 | サーバーエラー | サーバーログを確認 |

---

## 📊 パフォーマンス

### レスポンスタイム

| 処理 | 時間 |
|------|------|
| レビュー取得 | 1-2秒 |
| AI分析 | 5-10秒 |
| DB保存 | <1秒 |
| **合計** | **7-13秒** |

### キャッシュ

- レビューは7日間キャッシュされます
- 同じ店舗への再リクエストは約1秒で完了

---

## 🔄 バージョニング

現在のバージョン: **v1.0.0**

APIのバージョンはURLに含まれません（将来的に `/api/v2/analyze` 等を検討）

---

## 📞 サポート

問題が発生した場合：
1. サーバーログを確認
2. ブラウザのNetwork タブを確認
3. リクエストパラメータを確認

---

**API仕様は予告なく変更される場合があります。**
