# GCP デプロイメントガイド

完全な手順書：ゼロからGCPバックエンドを構築する

---

## 📋 前提条件

- GCPアカウント（無料枠で開始可能）
- Google Cloud SDK（gcloud CLI）インストール済み
- Docker インストール済み
- 以下のAPIキー:
  - Google Places API Key
  - Anthropic Claude API Key

---

## 🚀 初日タスクリスト（順にやるだけ）

### ステップ1: GCPプロジェクト作成

```bash
# プロジェクトID（任意の名前）
export PROJECT_ID="ai-review-analyst-prod"

# プロジェクト作成
gcloud projects create $PROJECT_ID --name="AI Review Location Analyst"

# プロジェクトを選択
gcloud config set project $PROJECT_ID

# 課金アカウントを有効化（GCP Consoleから）
# https://console.cloud.google.com/billing
```

---

### ステップ2: 必要なAPIを有効化

```bash
# 必要なGCP APIを有効化
gcloud services enable \
  bigquery.googleapis.com \
  run.googleapis.com \
  pubsub.googleapis.com \
  cloudbuild.googleapis.com \
  cloudscheduler.googleapis.com \
  secretmanager.googleapis.com \
  artifactregistry.googleapis.com
```

---

### ステップ3: Secret Managerにキーを投入

```bash
# Anthropic API Key
echo -n "YOUR_ANTHROPIC_API_KEY" | \
  gcloud secrets create anthropic-api-key --data-file=-

# Google Places API Key
echo -n "YOUR_GOOGLE_PLACES_API_KEY" | \
  gcloud secrets create google-places-api-key --data-file=-

# 確認
gcloud secrets list
```

---

### ステップ4: BigQuery データセット作成

```bash
# データセット作成
bq mk --dataset \
  --location=asia-northeast1 \
  --description="AI Review Location Analyst Data" \
  ${PROJECT_ID}:geo_reviews

# スキーマ適用
bq query --use_legacy_sql=false < database/bigquery/schema.sql
```

---

### ステップ5: Pub/Sub トピック作成

```bash
# 分析リクエスト用トピック
gcloud pubsub topics create analyze-requests

# サブスクリプション作成
gcloud pubsub subscriptions create analyze-requests-sub \
  --topic=analyze-requests \
  --ack-deadline=600
```

---

### ステップ6: Cloud Run サービスのビルド＆デプロイ

#### 6-1. Collector サービス

```bash
# Dockerイメージをビルド
cd services/collector
gcloud builds submit --tag gcr.io/${PROJECT_ID}/collector:latest

# Cloud Runにデプロイ
gcloud run deploy collector \
  --image gcr.io/${PROJECT_ID}/collector:latest \
  --platform managed \
  --region asia-northeast1 \
  --allow-unauthenticated \
  --set-env-vars GCP_PROJECT_ID=${PROJECT_ID} \
  --set-env-vars PUBSUB_ANALYZE_TOPIC=analyze-requests \
  --set-secrets GOOGLE_PLACES_API_KEY=google-places-api-key:latest \
  --memory 512Mi \
  --timeout 300

# サービスURLを取得
export COLLECTOR_URL=$(gcloud run services describe collector \
  --region asia-northeast1 \
  --format 'value(status.url)')

echo "Collector URL: $COLLECTOR_URL"
```

#### 6-2. Analyzer サービス

```bash
# Dockerイメージをビルド
cd services/analyzer
gcloud builds submit --tag gcr.io/${PROJECT_ID}/analyzer:latest

# Cloud Runにデプロイ
gcloud run deploy analyzer \
  --image gcr.io/${PROJECT_ID}/analyzer:latest \
  --platform managed \
  --region asia-northeast1 \
  --allow-unauthenticated \
  --set-env-vars GCP_PROJECT_ID=${PROJECT_ID} \
  --set-secrets GOOGLE_PLACES_API_KEY=google-places-api-key:latest \
  --set-secrets ANTHROPIC_API_KEY=anthropic-api-key:latest \
  --memory 1Gi \
  --timeout 600

# サービスURLを取得
export ANALYZER_URL=$(gcloud run services describe analyzer \
  --region asia-northeast1 \
  --format 'value(status.url)')

echo "Analyzer URL: $ANALYZER_URL"
```

#### 6-3. Aggregator サービス

```bash
# Dockerイメージをビルド
cd services/aggregator
gcloud builds submit --tag gcr.io/${PROJECT_ID}/aggregator:latest

# Cloud Runにデプロイ
gcloud run deploy aggregator \
  --image gcr.io/${PROJECT_ID}/aggregator:latest \
  --platform managed \
  --region asia-northeast1 \
  --allow-unauthenticated \
  --set-env-vars GCP_PROJECT_ID=${PROJECT_ID} \
  --memory 1Gi \
  --timeout 900 \
  --cpu 2

# サービスURLを取得
export AGGREGATOR_URL=$(gcloud run services describe aggregator \
  --region asia-northeast1 \
  --format 'value(status.url)')

echo "Aggregator URL: $AGGREGATOR_URL"
```

---

### ステップ7: Pub/Sub → Analyzer の接続

```bash
# Pub/SubからAnalyzerを呼び出すサブスクリプションを作成
gcloud pubsub subscriptions create analyze-requests-push \
  --topic=analyze-requests \
  --push-endpoint=${ANALYZER_URL}/analyze/pubsub \
  --ack-deadline=600
```

---

### ステップ8: Cloud Scheduler でスケジュール実行

```bash
# 毎日2:00 AM JST にCollectorを実行（POI収集）
gcloud scheduler jobs create http daily-poi-collection \
  --schedule="0 2 * * *" \
  --time-zone="Asia/Tokyo" \
  --uri="${COLLECTOR_URL}/collect/batch" \
  --http-method=POST \
  --headers="Content-Type=application/json" \
  --message-body='{"place_ids": ["ChIJ..."], "force_update": false}'

# 毎日4:00 AM JST にAggregatorを実行（スコア集計）
gcloud scheduler jobs create http daily-score-aggregation \
  --schedule="0 4 * * *" \
  --time-zone="Asia/Tokyo" \
  --uri="${AGGREGATOR_URL}/aggregate/scores" \
  --http-method=POST

# 毎日4:30 AM JST にAggregatorを実行（エリア集計）
gcloud scheduler jobs create http daily-area-aggregation \
  --schedule="30 4 * * *" \
  --time-zone="Asia/Tokyo" \
  --uri="${AGGREGATOR_URL}/aggregate/areas" \
  --http-method=POST
```

---

### ステップ9: 動作確認

#### テスト1: Collectorの動作確認

```bash
# POI収集をテスト
curl -X POST ${COLLECTOR_URL}/collect \
  -H "Content-Type: application/json" \
  -d '{
    "place_id": "ChIJN1t_tDeuEmsRUsoyG83frY4",
    "force_update": true
  }'

# 期待されるレスポンス:
# {"status":"success","place_id":"...","snapshot_saved":true,"analyze_request_sent":true}
```

#### テスト2: Analyzerの動作確認

```bash
# 分析をテスト
curl -X POST ${ANALYZER_URL}/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "place_id": "ChIJN1t_tDeuEmsRUsoyG83frY4",
    "priority": "high"
  }'

# 期待されるレスポンス:
# {"status":"success","place_id":"...","review_count":50,"features_saved":true}
```

#### テスト3: Aggregatorの動作確認

```bash
# スコア集計をテスト
curl -X POST ${AGGREGATOR_URL}/aggregate/scores

# 期待されるレスポンス:
# {"status":"success","processed":10,"saved":10}
```

#### テスト4: BigQueryでデータ確認

```bash
# POI情報を確認
bq query --use_legacy_sql=false \
  'SELECT * FROM `geo_reviews.poi_raw_daily` LIMIT 5'

# レビュー特徴量を確認
bq query --use_legacy_sql=false \
  'SELECT * FROM `geo_reviews.review_features_daily` LIMIT 5'

# POIスコアを確認
bq query --use_legacy_sql=false \
  'SELECT * FROM `geo_reviews.poi_scores_daily` LIMIT 5'
```

---

### ステップ10: n8n ワークフローのセットアップ（オプション）

```bash
# n8nをDockerで起動
docker run -d \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  -e GCP_PROJECT_ID=${PROJECT_ID} \
  -e COLLECTOR_SERVICE_URL=${COLLECTOR_URL} \
  -e AGGREGATOR_SERVICE_URL=${AGGREGATOR_URL} \
  n8nio/n8n

# ブラウザで http://localhost:5678 を開く
# n8n-workflows/*.json をインポート
```

---

## 📊 モニタリングとログ

### Cloud Runのログ確認

```bash
# Collectorのログ
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=collector" --limit 50

# Analyzerのログ
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=analyzer" --limit 50

# Aggregatorのログ
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=aggregator" --limit 50
```

### Cloud Runのメトリクス確認

GCP Console:
https://console.cloud.google.com/run?project=${PROJECT_ID}

### BigQueryのコスト確認

```bash
# クエリコストの確認
bq ls -j --all --max_results 10

# テーブルサイズの確認
bq show --format=prettyjson ${PROJECT_ID}:geo_reviews.poi_raw_daily
```

---

## 🔧 トラブルシューティング

### エラー: "Permission denied"

```bash
# サービスアカウントに権限を付与
gcloud projects add-iam-policy-binding ${PROJECT_ID} \
  --member="serviceAccount:${PROJECT_ID}@appspot.gserviceaccount.com" \
  --role="roles/bigquery.dataEditor"

gcloud projects add-iam-policy-binding ${PROJECT_ID} \
  --member="serviceAccount:${PROJECT_ID}@appspot.gserviceaccount.com" \
  --role="roles/pubsub.publisher"
```

### エラー: "Timeout"

Cloud Runのタイムアウトを延長:

```bash
gcloud run services update analyzer \
  --region asia-northeast1 \
  --timeout 900
```

### エラー: "Out of memory"

メモリを増やす:

```bash
gcloud run services update analyzer \
  --region asia-northeast1 \
  --memory 2Gi
```

---

## 💰 コスト最適化

### 1. Cloud Runのスケーリング設定

```bash
# 最小インスタンス数を0に（コスト削減）
gcloud run services update collector \
  --region asia-northeast1 \
  --min-instances 0 \
  --max-instances 10
```

### 2. BigQueryのパーティション設定

スキーマで既にパーティショニングが設定されています：
- `PARTITION BY snapshot_date`

### 3. Cloud Schedulerの調整

本番環境では頻度を調整：
- POI収集: 1日1回（深夜2時）
- 集計: 1日1回（深夜4時）

---

## 🔒 セキュリティ強化

### 1. Cloud Runの認証を有効化

```bash
# 認証を有効化
gcloud run services update collector \
  --region asia-northeast1 \
  --no-allow-unauthenticated

# サービスアカウントにアクセス権を付与
gcloud run services add-iam-policy-binding collector \
  --region asia-northeast1 \
  --member="serviceAccount:${PROJECT_ID}@appspot.gserviceaccount.com" \
  --role="roles/run.invoker"
```

### 2. VPCの設定（オプション）

```bash
# VPC Connectorを作成
gcloud compute networks vpc-access connectors create vpc-connector \
  --region asia-northeast1 \
  --range 10.8.0.0/28

# Cloud RunにVPCを接続
gcloud run services update collector \
  --region asia-northeast1 \
  --vpc-connector vpc-connector
```

---

## 📈 スケーリングガイド

### 現在の構成（MVP）
- Collector: 512Mi RAM, 1 CPU
- Analyzer: 1Gi RAM, 1 CPU
- Aggregator: 1Gi RAM, 2 CPU

### 本番環境（~1000 POI/日）
- Collector: 1Gi RAM, 2 CPU
- Analyzer: 2Gi RAM, 4 CPU
- Aggregator: 4Gi RAM, 4 CPU

### エンタープライズ（~10000 POI/日）
- Collector: 2Gi RAM, 4 CPU, min-instances 2
- Analyzer: 4Gi RAM, 8 CPU, min-instances 5
- Aggregator: 8Gi RAM, 8 CPU

---

## 🔄 アップデート手順

### サービスの更新

```bash
# 1. コードを変更
# 2. 再ビルド
gcloud builds submit --tag gcr.io/${PROJECT_ID}/collector:v2

# 3. デプロイ
gcloud run deploy collector \
  --image gcr.io/${PROJECT_ID}/collector:v2 \
  --region asia-northeast1

# 4. 動作確認
curl ${COLLECTOR_URL}/health
```

---

## 📚 参考リンク

- [Google Cloud Run Documentation](https://cloud.google.com/run/docs)
- [BigQuery Best Practices](https://cloud.google.com/bigquery/docs/best-practices)
- [Pub/Sub Documentation](https://cloud.google.com/pubsub/docs)
- [Secret Manager](https://cloud.google.com/secret-manager/docs)

---

**デプロイ完了！**

次のステップ:
1. フロントエンドをVercelにデプロイ
2. BigQueryビューをフロントエンドAPIに接続
3. ユーザー認証を追加
4. Slack通知を設定
