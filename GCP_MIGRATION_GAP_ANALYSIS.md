# GCP移行ギャップ分析

## 現在のアーキテクチャ vs 要求されるアーキテクチャ

### 現状（Supabase/Next.js）
- **データベース**: Supabase PostgreSQL + PostGIS
- **APIサーバー**: Next.js API Routes (Vercel)
- **AI分析**: Claude 3.5 Sonnet (直接呼び出し)
- **データフロー**: 同期処理（APIリクエスト → Google Places → Claude → Supabase）
- **更新戦略**: 全件取得・分析
- **統計処理**: 単純平均のみ

### 要求仕様（GCP）
- **データベース**: BigQuery
- **APIサーバー**: Cloud Run（3サービス: collector, analyzer, aggregator）
- **メッセージング**: Pub/Sub
- **AI分析**: Claude 3.5 Sonnet（Pub/Sub経由）
- **データフロー**: 非同期処理（イベント駆動）
- **更新戦略**: 差分更新（ratings_total増加時のみ）
- **統計処理**: Bayesian shrinkage + Wilson信頼区間
- **自動化**: n8n workflows
- **監視**: Cloud Monitoring + Logging
- **Slack連携**: Bolt API

---

## ギャップ項目一覧

### ✅ すでに実装済み
1. Claude 3.5 Sonnet統合（`lib/ai/claude-analyzer.ts`）
2. Google Places API統合（`lib/google/places-client.ts`）
3. 6因子スコアリング
4. 基本的な型定義（`types/index.ts`）
5. APIエンドポイント構造

### ❌ 未実装（構築必要）

#### データ層
- [ ] BigQueryスキーマ（4テーブル）
  - `poi_raw_daily`: POI基本情報
  - `review_features_daily`: レビュー特徴量
  - `area_grid_daily`: エリア集計
  - `poi_scores_daily`: POIスコア
- [ ] 差分更新ロジック（ratings_total比較）
- [ ] Bayesian shrinkage計算
- [ ] Wilson信頼区間計算

#### サービス層
- [ ] Cloud Run Collector Service
- [ ] Cloud Run Analyzer Service
- [ ] Cloud Run Aggregator Service
- [ ] Pub/Subトピック設定
- [ ] Cloud Scheduler設定

#### 統計処理
- [ ] ベイズ統計モジュール
- [ ] 信頼区間計算モジュール
- [ ] 二段階サンプリング

#### 自動化・連携
- [ ] n8n workflow定義
- [ ] Slack Bolt API統合
- [ ] Cloud Monitoring設定

#### 法的コンプライアンス
- [ ] 生データ非保存ロジック
- [ ] 派生特徴量のみ保存
- [ ] データ保持期限管理

---

## 移行戦略

### Phase 1: データ層の構築（優先度: 高）
1. BigQueryスキーマ作成
2. 差分更新ロジック実装
3. 統計計算モジュール実装

### Phase 2: サービス層の構築（優先度: 高）
1. Cloud Run Collector実装
2. Cloud Run Analyzer実装
3. Pub/Sub統合

### Phase 3: 集計・自動化（優先度: 中）
1. Aggregator実装
2. n8n workflows作成
3. Cloud Scheduler設定

### Phase 4: 監視・連携（優先度: 低）
1. Slack連携
2. 監視ダッシュボード
3. アラート設定

---

## 互換性マッピング

| 現在のモジュール | 新アーキテクチャでの役割 |
|----------------|----------------------|
| `app/api/analyze/route.ts` | Cloud Run Collector + Analyzerに分割 |
| `lib/google/places-client.ts` | Collector内で再利用 |
| `lib/ai/claude-analyzer.ts` | Analyzer内で再利用 |
| `lib/supabase.ts` | BigQueryクライアントに置き換え |
| `database/schema.sql` | BigQuery DDLに変換 |
| `types/index.ts` | 拡張して継続使用 |

---

## 実装優先順位

### 🔴 Critical（即時実装）
1. BigQueryスキーマファイル
2. 差分更新ロジック
3. Bayesian shrinkage + Wilson区間計算
4. Cloud Run Collector基盤

### 🟡 High（1週間以内）
1. Cloud Run Analyzer
2. Pub/Sub統合
3. Aggregator基盤

### 🟢 Medium（2週間以内）
1. n8n workflows
2. Slack連携
3. 完全な監視設定

---

## 次のステップ

1. ✅ このギャップ分析を確認
2. ▶️ BigQueryスキーマファイルを作成
3. ▶️ 統計計算モジュールを実装
4. ▶️ Cloud Run Collectorを実装
5. ▶️ デプロイスクリプトを作成
