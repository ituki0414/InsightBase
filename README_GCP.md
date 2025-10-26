# AI Review Location Analyst - GCPバックエンド

Google Places APIのレビューをAI分析し、統計的に正確なスコアリングを提供するGCPネイティブアーキテクチャ

---

## 🎯 主要機能

### データ処理
- **差分更新**: ratings_totalが増加したPOIのみを再分析（コスト最適化）
- **二段階サンプリング**: 軽量フィールド → 重いフィールドの順で取得
- **ベイズ統計**: Bayesian shrinkageでサンプル数の少ないPOIを補正
- **Wilson信頼区間**: より正確な信頼区間推定

### 法的コンプライアンス
- **Google Places API準拠**: 生のレビューテキストは保存しない
- **派生データのみ保存**: 因子スコア、キーワード頻度、評価分布のみ
- **データ保持期限**: パーティショニングで30日以内のデータのみ保持

### アーキテクチャ
- **イベント駆動**: Pub/Subによる非同期処理
- **スケーラブル**: Cloud Runの自動スケーリング
- **コスト最適**: 差分更新 + 二段階サンプリング
- **自動化**: n8nワークフローまたはCloud Scheduler

---

## 📊 システム構成図

```
┌─────────────────────────────────────────────────────────────┐
│                     フロントエンド                            │
│                  (Next.js on Vercel)                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                   BigQuery Views                             │
│   poi_scores_latest / area_top_pois / poi_needs_update      │
└─────────────────────────────────────────────────────────────┘
                     ▲
                     │
     ┌───────────────┴───────────────┐
     │                               │
     ▼                               ▼
┌─────────────┐              ┌──────────────┐
│ poi_scores  │              │ area_grid    │
│   _daily    │              │   _daily     │
└─────────────┘              └──────────────┘
     ▲                               ▲
     │                               │
     └───────────────┬───────────────┘
                     │
                     ▼
          ┌──────────────────┐
          │   Aggregator     │
          │  (Cloud Run)     │
          │                  │
          │ - Bayesian stats │
          │ - Wilson CI      │
          │ - Ranking        │
          └────────┬─────────┘
                   │
                   ▼
        ┌────────────────────┐
        │ review_features    │
        │     _daily         │
        └──────────┬─────────┘
                   │
                   ▼
          ┌────────────────┐
          │   Analyzer     │
          │  (Cloud Run)   │
          │                │
          │ - Claude AI    │
          │ - Feature      │
          │   extraction   │
          └────────┬───────┘
                   ▲
                   │
          ┌────────┴────────┐
          │    Pub/Sub      │
          │ analyze-requests│
          └────────┬────────┘
                   │
                   ▼
          ┌────────────────┐
          │   Collector    │
          │  (Cloud Run)   │
          │                │
          │ - Differential │
          │   update check │
          └────────┬───────┘
                   │
                   ▼
          ┌────────────────┐
          │  poi_raw_daily │
          └────────────────┘
                   ▲
                   │
          ┌────────┴────────┐
          │  Google Places  │
          │      API        │
          └─────────────────┘
```

---

## 🚀 クイックスタート

### 1. 前提条件

```bash
# Google Cloud SDKインストール
curl https://sdk.cloud.google.com | bash

# ログイン
gcloud auth login
```

### 2. デプロイ

```bash
# プロジェクトIDを設定
export PROJECT_ID="your-gcp-project-id"

# APIキーをSecret Managerに保存
echo -n "YOUR_GOOGLE_PLACES_API_KEY" | \
  gcloud secrets create google-places-api-key --data-file=-

echo -n "YOUR_ANTHROPIC_API_KEY" | \
  gcloud secrets create anthropic-api-key --data-file=-

# 自動デプロイ
./deploy.sh
```

### 3. 動作確認

```bash
# ヘルスチェック
curl ${COLLECTOR_URL}/health
curl ${ANALYZER_URL}/health
curl ${AGGREGATOR_URL}/health

# POI収集テスト
curl -X POST ${COLLECTOR_URL}/collect \
  -H "Content-Type: application/json" \
  -d '{"place_id":"ChIJN1t_tDeuEmsRUsoyG83frY4","force_update":true}'

# BigQueryデータ確認
bq query 'SELECT * FROM geo_reviews.poi_raw_daily LIMIT 5'
```

---

## 📁 プロジェクト構造

```
ai-review-location-analyst/
│
├── database/bigquery/
│   └── schema.sql                    # BigQuery DDL
│
├── lib/gcp/
│   ├── differential-updater.ts       # 差分更新ロジック
│   └── bayesian-stats.ts             # ベイズ統計
│
├── services/
│   ├── collector/                    # データ収集サービス
│   ├── analyzer/                     # AI分析サービス
│   └── aggregator/                   # 集計サービス
│
├── n8n-workflows/                    # 自動化ワークフロー
│
├── GCP_DEPLOYMENT_GUIDE.md           # 詳細デプロイ手順
├── GCP_BACKEND_IMPLEMENTATION_SUMMARY.md  # 実装詳細
└── deploy.sh                         # 自動デプロイスクリプト
```

---

## 📖 ドキュメント

| ドキュメント | 内容 |
|-------------|------|
| [GCP_DEPLOYMENT_GUIDE.md](GCP_DEPLOYMENT_GUIDE.md) | ステップバイステップのデプロイ手順 |
| [GCP_MIGRATION_GAP_ANALYSIS.md](GCP_MIGRATION_GAP_ANALYSIS.md) | Supabaseからの移行分析 |
| [GCP_BACKEND_IMPLEMENTATION_SUMMARY.md](GCP_BACKEND_IMPLEMENTATION_SUMMARY.md) | 実装の詳細と技術仕様 |
| [n8n-workflows/README.md](n8n-workflows/README.md) | ワークフロー自動化ガイド |

---

## 🔧 Cloud Runサービス

### Collector Service
**役割**: POI情報の収集と差分更新判定

**エンドポイント**:
- `POST /collect` - 単一POI収集
- `POST /collect/batch` - 一括収集
- `GET /health` - ヘルスチェック

### Analyzer Service
**役割**: Claude AIによるレビュー分析

**エンドポイント**:
- `POST /analyze` - レビュー分析
- `POST /analyze/pubsub` - Pub/Subハンドラー
- `GET /health` - ヘルスチェック

### Aggregator Service
**役割**: ベイズ統計によるスコア集計

**エンドポイント**:
- `POST /aggregate/scores` - POIスコア集計
- `POST /aggregate/areas` - エリア集計
- `GET /health` - ヘルスチェック

---

## 📊 BigQueryテーブル

### poi_raw_daily
POI基本情報（差分更新用）

**パーティション**: `snapshot_date`
**クラスタリング**: `place_id`, `types`

### review_features_daily
レビュー特徴量（派生データのみ）

**パーティション**: `snapshot_date`
**クラスタリング**: `place_id`

**重要**: 生のレビューテキストは保存しない（Google利用規約準拠）

### poi_scores_daily
ベイズ補正スコア（フロントエンド用）

**パーティション**: `snapshot_date`
**クラスタリング**: `place_id`, `types`

### area_grid_daily
エリア別集計

**パーティション**: `snapshot_date`
**クラスタリング**: `grid_id`

---

## 🤖 自動化

### n8nワークフロー
- `daily-poi-collection.json`: 毎日2時にPOI収集
- `daily-aggregation.json`: 毎日4時にスコア集計

### Cloud Scheduler
- `daily-score-aggregation`: 毎日4時
- `daily-area-aggregation`: 毎日4時30分

---

## 💰 コスト見積もり（月間）

| サービス | 使用量 | コスト |
|---------|--------|--------|
| BigQuery | ~1GB/月 | $0.02 |
| Cloud Run (3サービス) | ~100時間/月 | $2.00 |
| Pub/Sub | ~10K メッセージ/月 | $0.00 |
| Secret Manager | 3 secrets | $0.18 |
| **合計** | | **~$2.20/月** |

---

## 🔐 セキュリティ

- **Secret Manager**: APIキーの安全な保存
- **IAM**: サービスアカウントベースの権限管理
- **VPC**: オプションでプライベートネットワーク
- **RLS**: BigQueryの行レベルセキュリティ（今後）

---

## 📈 パフォーマンス

### 処理速度
- POI収集: ~1秒/件
- レビュー分析: ~10秒/件
- スコア集計（100件）: ~30秒

### スケーリング
- Cloud Runの自動スケーリング（0-10インスタンス）
- BigQueryのスロット自動調整
- Pub/Subの無制限スループット

---

## 🛠️ トラブルシューティング

### ログ確認

```bash
# Cloud Runログ
gcloud logging read "resource.type=cloud_run_revision" --limit 50

# 特定サービスのログ
gcloud logging read "resource.labels.service_name=collector" --limit 20
```

### デバッグ

```bash
# サービスの状態確認
gcloud run services describe collector --region asia-northeast1

# BigQueryジョブ確認
bq ls -j --all --max_results 10
```

### よくある問題

**Q: Pub/Subメッセージが処理されない**
A: Analyzerサービスが起動しているか確認。コールドスタートに最大30秒かかります。

**Q: BigQueryクエリがタイムアウト**
A: パーティションフィルタを使用（`WHERE snapshot_date = CURRENT_DATE()`）

**Q: Cloud Runのメモリ不足**
A: メモリを増やす: `gcloud run services update analyzer --memory 2Gi`

---

## 🎓 次のステップ

1. **フロントエンドAPIの接続**
   - BigQuery Viewsをフロントエンドに接続
   - `poi_scores_latest`からスコアを取得

2. **Slack連携**
   - n8nワークフローにSlack通知を追加
   - エラー通知の設定

3. **監視ダッシュボード**
   - Cloud Monitoringでアラート設定
   - カスタムダッシュボード作成

4. **認証機能**
   - Firebase Authenticationの統合
   - ユーザーごとのクレジット管理

---

## 📞 サポート

**問題報告**: GitHub Issues
**ドキュメント**: [GCP_DEPLOYMENT_GUIDE.md](GCP_DEPLOYMENT_GUIDE.md)
**技術仕様**: [GCP_BACKEND_IMPLEMENTATION_SUMMARY.md](GCP_BACKEND_IMPLEMENTATION_SUMMARY.md)

---

## 📄 ライセンス

MIT License

---

**Built with**:
- Google Cloud Platform
- TypeScript
- Claude 3.5 Sonnet
- n8n
