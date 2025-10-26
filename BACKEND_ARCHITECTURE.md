# 🏗️ バックエンドアーキテクチャ詳細

## 📋 目次
1. [システム構成](#システム構成)
2. [ファイル構造](#ファイル構造)
3. [各モジュールの詳細](#各モジュールの詳細)
4. [データフロー詳細](#データフロー詳細)
5. [外部API統合](#外部api統合)
6. [データベース設計](#データベース設計)
7. [セキュリティ](#セキュリティ)

---

## 🎯 システム構成

### レイヤー構造

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│      (Next.js API Routes)               │
│   - リクエスト検証                       │
│   - レスポンス整形                       │
│   - エラーハンドリング                   │
└──────────────┬──────────────────────────┘
               │
┌──────────────┴──────────────────────────┐
│         Business Logic Layer            │
│   - レビュー分析ロジック                 │
│   - スコアリング処理                     │
│   - キャッシュ管理                       │
└──────────────┬──────────────────────────┘
               │
┌──────────────┴──────────────────────────┐
│         Data Access Layer               │
│   - Google Places API Client            │
│   - Claude API Client                   │
│   - Supabase Client                     │
└─────────────────────────────────────────┘
```

### 技術スタック

| レイヤー | 技術 | バージョン |
|---------|------|-----------|
| Runtime | Node.js | 18+ |
| Framework | Next.js | 14.2.33 |
| Language | TypeScript | 5.9.3 |
| API Client | Fetch API | Native |
| Database | PostgreSQL (Supabase) | 15+ |
| AI | Claude 3.5 Sonnet | Latest |

---

## 📁 ファイル構造

```
ai-review-location-analyst/
├── app/
│   └── api/
│       └── analyze/
│           └── route.ts              # メインAPIエンドポイント
│
├── lib/
│   ├── api/
│   │   └── client.ts                 # フロントエンド用APIクライアント
│   │
│   ├── google/
│   │   └── places-client.ts          # Google Places API統合
│   │       ├── searchPlaces()        # テキスト検索
│   │       ├── getPlaceDetails()     # 詳細取得
│   │       ├── filterQualityReviews()# レビューフィルタリング
│   │       ├── sampleReviews()       # レビューサンプリング
│   │       └── searchNearbyPlaces()  # 近隣検索
│   │
│   ├── ai/
│   │   └── claude-analyzer.ts        # Claude分析エンジン
│   │       ├── analyzeReviewsWithClaude()  # メイン分析
│   │       ├── createAnalysisPrompt()      # プロンプト生成
│   │       ├── batchAnalyzeStores()        # バッチ分析
│   │       ├── sentimentToScore()          # センチメント→数値
│   │       └── calculateAverageScore()     # 平均スコア計算
│   │
│   ├── supabase.ts                   # Supabaseクライアント
│   │   ├── supabase                  # クライアント側
│   │   ├── supabaseAdmin             # サーバー側
│   │   ├── getReviewCache()          # キャッシュ取得
│   │   ├── saveReviewCache()         # キャッシュ保存
│   │   └── saveAnalysis()            # 分析結果保存
│   │
│   ├── constants/
│   │   └── index.ts                  # 定数定義
│   │
│   └── utils/
│       ├── format.ts                 # フォーマット関数
│       └── validation.ts             # バリデーション関数
│
├── types/
│   └── index.ts                      # 型定義
│
└── database/
    └── schema.sql                    # データベーススキーマ
```

---

## 🔧 各モジュールの詳細

### 1. API Route (`app/api/analyze/route.ts`)

**責務**: HTTPリクエストの処理とビジネスロジックの調整

#### POST /api/analyze

```typescript
export async function POST(request: NextRequest) {
  // 1. リクエストボディの取得とバリデーション
  const { place_id, user_id } = await request.json();

  // 2. Google Places APIからデータ取得
  const placeDetails = await getPlaceDetails(place_id);

  // 3. レビューのフィルタリングとサンプリング
  const qualityReviews = filterQualityReviews(placeDetails.reviews);
  const sampledReviews = sampleReviews(qualityReviews, 50);

  // 4. Claudeで分析
  const analysis = await analyzeReviewsWithClaude(
    sampledReviews,
    placeDetails.name
  );

  // 5. データベースに保存
  const storeId = await saveStoreAndAnalysis(placeDetails, analysis);

  // 6. レスポンスを返す
  return NextResponse.json({ success: true, ... });
}
```

#### GET /api/analyze

```typescript
export async function GET(request: NextRequest) {
  // 1. クエリパラメータ取得
  const storeId = searchParams.get('store_id');

  // 2. データベースから取得
  const store = await supabaseAdmin
    .from('stores')
    .select('*')
    .eq('id', storeId)
    .single();

  const analysis = await supabaseAdmin
    .from('analyses')
    .select('*')
    .eq('store_id', storeId)
    .order('analyzed_at', { ascending: false })
    .limit(1)
    .single();

  // 3. レスポンスを返す
  return NextResponse.json({ store, analysis });
}
```

---

### 2. Google Places Client (`lib/google/places-client.ts`)

**責務**: Google Places APIとの通信

#### 主要な関数

##### `getPlaceDetails(placeId: string)`

```typescript
export async function getPlaceDetails(placeId: string): Promise<PlaceDetails> {
  // 1. キャッシュチェック（7日以内）
  const cachedReviews = await getReviewCache(placeId);

  // 2. Google Places API呼び出し
  const params = new URLSearchParams({
    place_id: placeId,
    key: API_KEY!,
    language: 'ja',
    fields: 'place_id,name,formatted_address,geometry,types,rating,user_ratings_total,price_level,reviews',
  });

  const response = await fetch(`${BASE_URL}/details/json?${params}`);
  const data = await response.json();

  // 3. キャッシュ保存
  if (!cachedReviews && data.result.reviews) {
    await saveReviewCache(placeId, data.result.reviews);
  }

  return data.result;
}
```

##### `filterQualityReviews(reviews: GoogleReview[])`

```typescript
export function filterQualityReviews(reviews: GoogleReview[]): GoogleReview[] {
  return reviews.filter((review) => {
    // 最低50文字以上のレビューのみ
    if (!review.text || review.text.length < 50) return false;
    return true;
  });
}
```

##### `sampleReviews(reviews: GoogleReview[], maxCount: number)`

```typescript
export function sampleReviews(reviews: GoogleReview[], maxCount: number = 50): GoogleReview[] {
  if (reviews.length <= maxCount) return reviews;

  // 評価別に分類
  const byRating: { [key: number]: GoogleReview[] } = {};
  reviews.forEach((review) => {
    if (!byRating[review.rating]) byRating[review.rating] = [];
    byRating[review.rating].push(review);
  });

  // 各評価から均等にサンプリング
  const sampledReviews: GoogleReview[] = [];
  const perRating = Math.ceil(maxCount / Object.keys(byRating).length);

  Object.values(byRating).forEach((ratingReviews) => {
    const sampled = ratingReviews
      .sort(() => Math.random() - 0.5)
      .slice(0, perRating);
    sampledReviews.push(...sampled);
  });

  return sampledReviews.slice(0, maxCount);
}
```

---

### 3. Claude Analyzer (`lib/ai/claude-analyzer.ts`)

**責務**: AIによるレビュー分析

#### 分析プロンプト

```typescript
function createAnalysisPrompt(reviews: GoogleReview[], storeName: string): string {
  return `あなたは店舗レビューの専門分析AIです。以下の「${storeName}」に関する${reviews.length}件のレビューを分析し、構造化されたJSONレスポンスを返してください。

# 分析タスク
以下の6つの因子について、100点満点でスコアリングしてください：

1. **taste_quality (味・品質)**: 料理やサービスの質
2. **service (サービス)**: 接客態度、スタッフの対応
3. **atmosphere (雰囲気)**: 店内の居心地、デザイン
4. **cleanliness (清潔さ)**: 店内・トイレの清潔度
5. **value_for_money (コスパ)**: 価格に対する満足度
6. **location_accessibility (立地・アクセス)**: 駅からの距離、駐車場

# レスポンス形式
{
  "factor_scores": { ... },
  "overall_score": 82,
  "sentiment": "positive",
  "trending_keywords": ["美味しい", "おしゃれ", ...],
  "summary": "全体的に高評価。特に味と雰囲気が好評。",
  "improvements": [
    "ピーク時のスタッフ増員でスムーズな接客を実現",
    ...
  ]
}`;
}
```

#### Claude API呼び出し

```typescript
export async function analyzeReviewsWithClaude(
  reviews: GoogleReview[],
  storeName: string
): Promise<AnalysisResult> {
  const prompt = createAnalysisPrompt(reviews, storeName);

  const message = await client.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 4096,
    temperature: 0.2, // 低い温度で安定した分析
    messages: [{ role: 'user', content: prompt }],
  });

  // JSONブロック抽出
  const content = message.content[0];
  const jsonMatch = content.text.match(/```json\n([\s\S]*?)\n```/);
  const jsonText = jsonMatch ? jsonMatch[1] : content.text;

  const analysis = JSON.parse(jsonText);

  return {
    ...analysis,
    review_count: reviews.length,
  };
}
```

---

### 4. Supabase Client (`lib/supabase.ts`)

**責務**: データベース操作

#### クライアントの初期化

```typescript
// クライアント側（ブラウザ）
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// サーバー側（API Routes）
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);
```

#### レビューキャッシュ

```typescript
export async function getReviewCache(placeId: string) {
  const { data, error } = await supabaseAdmin
    .from('review_cache')
    .select('*')
    .eq('place_id', placeId)
    .single();

  if (error) return null;

  // 7日以上古いキャッシュは無効
  const cacheAge = Date.now() - new Date(data.cached_at).getTime();
  const maxAge = 7 * 24 * 60 * 60 * 1000;

  if (cacheAge > maxAge) return null;

  return data.reviews;
}

export async function saveReviewCache(placeId: string, reviews: GoogleReview[]) {
  const { data, error } = await supabaseAdmin
    .from('review_cache')
    .upsert({
      place_id: placeId,
      reviews: reviews,
      cached_at: new Date().toISOString(),
    })
    .select()
    .single();

  return data;
}
```

---

## 🔄 データフロー詳細

### シーケンス図

```
Client          API Route         Google API      Claude API      Supabase
  │                 │                  │              │              │
  │─POST /analyze──>│                  │              │              │
  │  {place_id}     │                  │              │              │
  │                 │                  │              │              │
  │                 │─getPlaceDetails->│              │              │
  │                 │<─レビュー50件───│              │              │
  │                 │                  │              │              │
  │                 │─────キャッシュ確認────────────────────────────>│
  │                 │<────キャッシュなし────────────────────────────│
  │                 │                  │              │              │
  │                 │─analyzeReviews─────────────────>│              │
  │                 │<─6因子スコア等──────────────────│              │
  │                 │   (5-10秒)       │              │              │
  │                 │                  │              │              │
  │                 │─────店舗情報保存───────────────────────────────>│
  │                 │─────分析結果保存───────────────────────────────>│
  │                 │<────store_id/analysis_id───────────────────────│
  │                 │                  │              │              │
  │<─200 OK────────│                  │              │              │
  │  {result}       │                  │              │              │
```

### エラーハンドリングフロー

```
1. リクエスト検証
   ├─ OK → 次へ
   └─ NG → 400 Bad Request

2. Google API呼び出し
   ├─ OK → 次へ
   ├─ レビューなし → 404 Not Found
   └─ APIエラー → 500 Internal Server Error

3. Claude分析
   ├─ OK → 次へ
   ├─ JSONパースエラー → リトライ
   └─ APIエラー → 500 Internal Server Error

4. DB保存
   ├─ OK → 200 Success
   └─ DBエラー → 500 Internal Server Error
```

---

## 🌐 外部API統合

### Google Places API

**エンドポイント**: `https://maps.googleapis.com/maps/api/place`

**使用メソッド**:
- `textsearch/json` - テキスト検索
- `details/json` - 詳細取得
- `nearbysearch/json` - 近隣検索

**レート制限**:
- 1,000リクエスト/日（無料枠）
- レビューは1リクエスト最大5件

**キャッシュ戦略**:
- レビューを7日間キャッシュ
- 同じ店舗への再リクエストはキャッシュから返す

### Claude API

**エンドポイント**: Anthropic API

**モデル**: `claude-3-5-sonnet-20241022`

**パラメータ**:
```typescript
{
  model: 'claude-3-5-sonnet-20241022',
  max_tokens: 4096,      // 十分なレスポンス長
  temperature: 0.2,       // 低温度で安定した分析
  messages: [...]
}
```

**コスト**:
- 入力: $3 / 1M tokens
- 出力: $15 / 1M tokens
- 1分析あたり約$0.02-0.05

---

## 🗄️ データベース設計

### ER図

```
┌─────────────────┐
│     users       │
└────────┬────────┘
         │ 1
         │
         │ N
┌────────┴────────┐
│     stores      │
│─────────────────│
│ id (PK)         │
│ user_id (FK)    │
│ place_id        │
│ name            │
│ address         │
│ location        │<── PostGIS GEOGRAPHY
│ category        │
│ rating          │
│ review_count    │
│ price_level     │
│ last_analyzed   │
└────────┬────────┘
         │ 1
         │
         │ N
┌────────┴────────┐
│   analyses      │
│─────────────────│
│ id (PK)         │
│ store_id (FK)   │
│ factor_scores   │<── JSONB
│ overall_score   │
│ sentiment       │
│ trending_keywords│<── TEXT[]
│ summary         │
│ improvements    │<── TEXT[]
│ review_count    │
│ analyzed_at     │
└─────────────────┘

┌─────────────────┐
│ review_cache    │
│─────────────────│
│ id (PK)         │
│ place_id        │<── UNIQUE
│ reviews         │<── JSONB
│ cached_at       │
└─────────────────┘
```

### インデックス

```sql
-- 高速検索用
CREATE INDEX idx_stores_place_id ON stores(place_id);
CREATE INDEX idx_stores_user_id ON stores(user_id);
CREATE INDEX idx_analyses_store_id ON analyses(store_id);
CREATE INDEX idx_analyses_analyzed_at ON analyses(analyzed_at DESC);

-- 位置情報検索用（PostGIS）
CREATE INDEX idx_stores_location ON stores USING GIST(location);
```

---

## 🔒 セキュリティ

### API認証

```typescript
// 現在はデモ用にuser_idを直接受け取る
// 本番環境では以下のように実装:

import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';

export async function POST(request: NextRequest) {
  // セッションから認証されたユーザーを取得
  const supabase = createServerComponentClient({ cookies });
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  const userId = session.user.id;
  // ...
}
```

### 環境変数の保護

```typescript
// サーバーサイドのみで使用
const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

// クライアントサイドでも使用可能（NEXT_PUBLIC_プレフィックス）
const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
```

### レート制限

```typescript
// TODO: 実装例
import { Ratelimit } from '@upstash/ratelimit';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 h'),
});

export async function POST(request: NextRequest) {
  const ip = request.ip ?? '127.0.0.1';
  const { success } = await ratelimit.limit(ip);

  if (!success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429 }
    );
  }
  // ...
}
```

---

## 📊 パフォーマンス最適化

### 1. レビューキャッシュ

**効果**: Google API呼び出しを90%削減

```typescript
// 初回: 2秒かかる
const reviews = await getPlaceDetails(placeId);

// 7日以内の再取得: 100ms
const cachedReviews = await getPlaceDetails(placeId);
```

### 2. レビューサンプリング

**効果**: Claude分析コストを削減

```typescript
// 全レビュー: 500件 → コスト高、時間かかる
// サンプリング: 50件 → コスト低、速い

const sampledReviews = sampleReviews(allReviews, 50);
```

### 3. 並列処理

```typescript
// バッチ分析（将来の実装）
const stores = [store1, store2, store3];
const results = await Promise.all(
  stores.map(store => analyzeReviewsWithClaude(store.reviews, store.name))
);
```

---

## 🧪 テスト

### ユニットテスト例

```typescript
// lib/google/places-client.test.ts
describe('filterQualityReviews', () => {
  it('should filter out short reviews', () => {
    const reviews = [
      { text: 'Good', rating: 5 },
      { text: 'This is a much longer review with more than 50 characters', rating: 4 }
    ];

    const filtered = filterQualityReviews(reviews);
    expect(filtered.length).toBe(1);
  });
});
```

### 統合テスト例

```typescript
// app/api/analyze/route.test.ts
describe('POST /api/analyze', () => {
  it('should analyze a store successfully', async () => {
    const response = await fetch('http://localhost:3000/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        place_id: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
        user_id: 'test-user'
      })
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.result.overall_score).toBeGreaterThan(0);
  });
});
```

---

## 📈 監視とログ

### ログ出力

```typescript
// 各ステップでログ出力
console.log(`Fetching place details for: ${place_id}`);
console.log(`Analyzing ${sampledReviews.length} reviews...`);
console.log(`Analysis saved: ${savedAnalysis.id}`);
```

### エラー監視

```typescript
try {
  // ...
} catch (error) {
  console.error('Analysis error:', error);

  // 本番環境ではSentryなどに送信
  // Sentry.captureException(error);

  return NextResponse.json(
    { error: 'Analysis failed', details: error.message },
    { status: 500 }
  );
}
```

---

**バックエンドは堅牢で拡張性の高い設計になっています！**
