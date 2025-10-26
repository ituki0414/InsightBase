# 🎯 AI Review Location Analyst

GoogleレビューをAI（Claude 3.5 Sonnet）で分析し、店舗改善の示唆を提供するプラットフォーム

## 📋 機能概要

- **レビュー分析**: Googleレビューを6つの因子でスコアリング
  - 味・品質
  - サービス
  - 雰囲気
  - 清潔さ
  - コスパ
  - 立地・アクセス
- **感情分析**: レビュー全体のセンチメント判定
- **トレンドキーワード抽出**: 頻出する重要なキーワードを特定
- **改善提案**: AIによる具体的な改善アクション提案
- **地図表示**: Google Maps上での店舗表示・検索
- **競合比較**: 近隣店舗との比較分析
- **PDFレポート生成**: 分析結果をPDF化してダウンロード

## 🛠️ 技術スタック

### フロントエンド
- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Recharts** (グラフ描画)
- **Lucide React** (アイコン)

### バックエンド
- **Next.js API Routes**
- **Supabase** (PostgreSQL + PostGIS)
- **Google Places API** (店舗・レビューデータ)
- **Claude 3.5 Sonnet** (AI分析)

### インフラ
- **Vercel** (ホスティング)
- **Supabase** (データベース + ストレージ)
- **Stripe** (決済)

## 📁 プロジェクト構造

```
ai-review-location-analyst/
├── app/
│   ├── api/
│   │   └── analyze/
│   │       └── route.ts        # 分析APIエンドポイント
│   ├── layout.tsx              # ルートレイアウト
│   ├── page.tsx                # ホームページ
│   └── globals.css             # グローバルスタイル
├── lib/
│   ├── supabase.ts             # Supabaseクライアント
│   ├── google/
│   │   └── places-client.ts    # Google Places API統合
│   └── ai/
│       └── claude-analyzer.ts  # Claude分析エンジン
├── database/
│   └── schema.sql              # データベーススキーマ
├── .env.local                  # 環境変数（ローカル）
└── .env.example                # 環境変数テンプレート
```

## 🚀 セットアップ

### 1. リポジトリのクローン

```bash
cd ai-review-location-analyst
npm install
```

### 2. API Keysの取得

#### Google Maps API
1. [Google Cloud Console](https://console.cloud.google.com/) にアクセス
2. 新規プロジェクトを作成
3. 以下のAPIを有効化：
   - Maps JavaScript API
   - Places API (New)
4. APIキーを作成

#### Claude API
1. [Anthropic Console](https://console.anthropic.com/) にアクセス
2. API Keyを生成（$5の無料クレジットあり）

#### Supabase
1. [Supabase](https://supabase.com/) でプロジェクト作成
2. Settings → API でキーを取得
3. SQL Editorで `database/schema.sql` を実行

### 3. 環境変数の設定

`.env.local` ファイルを作成：

```bash
# Google Maps API
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key_here
GOOGLE_PLACES_API_KEY=your_key_here

# Anthropic Claude API
ANTHROPIC_API_KEY=your_key_here

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key_here
SUPABASE_SERVICE_KEY=your_service_key_here
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

→ http://localhost:3000 が開きます

## 🧪 APIテスト

### 店舗を分析

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "place_id": "ChIJN1t_tDeuEmsRUsoyG83frY4",
    "user_id": "test-user-id"
  }'
```

### 分析結果を取得

```bash
curl "http://localhost:3000/api/analyze?store_id=<store_id>"
```

## 📊 分析結果の例

```json
{
  "success": true,
  "store_id": "uuid",
  "analysis_id": "uuid",
  "result": {
    "store_name": "カフェ・ド・パリ",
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
    "trending_keywords": ["美味しい", "おしゃれ", "混雑", "コスパ良い"],
    "summary": "全体的に高評価。特に味と雰囲気が好評。",
    "improvements": [
      "ピーク時のスタッフ増員",
      "予約システムの導入",
      "メニュー説明の充実化"
    ],
    "review_count": 50
  }
}
```

## 🎨 実装状況

### Phase 1: 基盤 ✅
- [x] プロジェクト初期化
- [x] 型定義の一元化
- [x] UIコンポーネントの分離
- [x] カスタムフックの作成
- [x] API クライアントの抽象化
- [x] Supabaseクライアント
- [x] Google Places API統合
- [x] Claude分析エンジン
- [x] 分析API

### Phase 2: UI実装 🔨 **← 今ここ！**
- [ ] Google Maps統合コンポーネント
- [ ] 店舗検索UI（オートコンプリート）
- [ ] 分析ダッシュボードページ
- [ ] レーダーチャート
- [ ] 分析結果カード表示

### Phase 3: 機能拡張 📅
- [ ] 競合比較機能
- [ ] PDFレポート生成
- [ ] 認証機能
- [ ] サブスクリプション（Stripe）

---

## 📚 フロントエンド実装ガイド

フロントエンドの実装を開始する方には以下のガイドを用意しています：

### 🚀 [QUICKSTART.md](QUICKSTART.md) - 30分で始める
最速でフロントエンドを動かすための簡潔なガイド
- 環境設定（5分）
- MapSearchコンポーネント作成（10分）
- 動作確認（5分）

### 📖 [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md) - 完全ガイド
フロントエンド構築の包括的なガイド
- プロジェクト構造の説明
- 実装する全機能の詳細
- コンポーネント設計指針
- スタイリングガイドライン

### 📝 [IMPLEMENTATION_STEPS.md](IMPLEMENTATION_STEPS.md) - ステップバイステップ
詳細な実装手順とコード例
- 優先順位付き実装リスト
- 完全なコード例（コピペ可）
- テストシナリオ
- デザインガイドライン

### 🔧 [REFACTORING.md](REFACTORING.md) - リファクタリング完了レポート
実施したコード改善の詳細
- 型定義の一元化
- コンポーネント分割
- 保守性の向上

---

## 🔌 バックエンド解説（フロントエンド開発者向け）

バックエンドはすでに完成しています。以下のドキュメントでAPIの使い方を確認できます：

### 💡 [BACKEND_FOR_FRONTEND_DEVS.md](BACKEND_FOR_FRONTEND_DEVS.md) - バックエンド構成ガイド
**フロントエンド開発者必読！** バックエンドの使い方をわかりやすく解説
- APIエンドポイントの説明
- データフローの図解
- フロントエンドからの呼び出し方
- エラーハンドリング
- よくある質問とトラブルシューティング

### 🏗️ [BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md) - バックエンドアーキテクチャ詳細
技術的な詳細を知りたい方向け
- システム構成図
- 各モジュールの詳細
- データベース設計
- パフォーマンス最適化

### 📡 [API_SPECIFICATION.md](API_SPECIFICATION.md) - API仕様書
APIの詳細な仕様
- 全エンドポイントの詳細
- リクエスト/レスポンス例
- エラーコード一覧
- 型定義（TypeScript）

---

## 🎯 今すぐ始める

```bash
# 1. 環境変数を設定
cp .env.example .env.local
# .env.localを編集してAPIキーを設定

# 2. 開発サーバーを起動
npm run dev

# 3. クイックスタートガイドに従って実装
# → QUICKSTART.mdを参照
```

## 📝 ライセンス

MIT

## 👨‍💻 開発者

Created with Claude Code
