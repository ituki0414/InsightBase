#!/bin/bash
# deploy.sh - GCPバックエンド一括デプロイスクリプト

set -e

# ===========================================
# カラー出力
# ===========================================
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

echo_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

echo_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# ===========================================
# 環境変数チェック
# ===========================================

if [ -z "$PROJECT_ID" ]; then
    echo_error "PROJECT_ID が設定されていません"
    echo "export PROJECT_ID=your-project-id を実行してください"
    exit 1
fi

echo_info "Project ID: $PROJECT_ID"
gcloud config set project $PROJECT_ID

# ===========================================
# リージョン設定
# ===========================================
REGION="asia-northeast1"
echo_info "Region: $REGION"

# ===========================================
# 1. APIの有効化
# ===========================================
echo_info "Enabling required APIs..."

gcloud services enable \
  bigquery.googleapis.com \
  run.googleapis.com \
  pubsub.googleapis.com \
  cloudbuild.googleapis.com \
  cloudscheduler.googleapis.com \
  secretmanager.googleapis.com \
  artifactregistry.googleapis.com

echo_info "APIs enabled successfully"

# ===========================================
# 2. BigQueryデータセット作成
# ===========================================
echo_info "Creating BigQuery dataset..."

if bq ls -d ${PROJECT_ID}:geo_reviews > /dev/null 2>&1; then
    echo_warn "Dataset geo_reviews already exists, skipping..."
else
    bq mk --dataset \
      --location=$REGION \
      --description="AI Review Location Analyst Data" \
      ${PROJECT_ID}:geo_reviews

    echo_info "Dataset created"
fi

# ===========================================
# 3. BigQueryスキーマ適用
# ===========================================
echo_info "Applying BigQuery schema..."

bq query --use_legacy_sql=false < database/bigquery/schema.sql

echo_info "Schema applied"

# ===========================================
# 4. Pub/Subトピック作成
# ===========================================
echo_info "Creating Pub/Sub topics..."

if gcloud pubsub topics describe analyze-requests > /dev/null 2>&1; then
    echo_warn "Topic analyze-requests already exists, skipping..."
else
    gcloud pubsub topics create analyze-requests
    echo_info "Topic created"
fi

if gcloud pubsub subscriptions describe analyze-requests-sub > /dev/null 2>&1; then
    echo_warn "Subscription analyze-requests-sub already exists, skipping..."
else
    gcloud pubsub subscriptions create analyze-requests-sub \
      --topic=analyze-requests \
      --ack-deadline=600
    echo_info "Subscription created"
fi

# ===========================================
# 5. Cloud Runサービスのデプロイ
# ===========================================

deploy_service() {
    local SERVICE_NAME=$1
    local SERVICE_DIR=$2
    local MEMORY=$3
    local TIMEOUT=$4
    local CPU=${5:-1}

    echo_info "Deploying $SERVICE_NAME..."

    # ビルド
    cd $SERVICE_DIR
    gcloud builds submit --tag gcr.io/${PROJECT_ID}/${SERVICE_NAME}:latest

    # デプロイ
    gcloud run deploy $SERVICE_NAME \
      --image gcr.io/${PROJECT_ID}/${SERVICE_NAME}:latest \
      --platform managed \
      --region $REGION \
      --allow-unauthenticated \
      --set-env-vars GCP_PROJECT_ID=${PROJECT_ID} \
      --memory $MEMORY \
      --timeout $TIMEOUT \
      --cpu $CPU \
      --min-instances 0 \
      --max-instances 10

    cd - > /dev/null

    # サービスURLを取得
    SERVICE_URL=$(gcloud run services describe $SERVICE_NAME \
      --region $REGION \
      --format 'value(status.url)')

    echo_info "$SERVICE_NAME deployed at: $SERVICE_URL"

    # 環境変数にエクスポート
    export ${SERVICE_NAME^^}_URL=$SERVICE_URL
}

# Collector
deploy_service "collector" "services/collector" "512Mi" "300" "1"

# Collectorに追加環境変数を設定
gcloud run services update collector \
  --region $REGION \
  --set-env-vars PUBSUB_ANALYZE_TOPIC=analyze-requests \
  --update-secrets GOOGLE_PLACES_API_KEY=google-places-api-key:latest

# Analyzer
deploy_service "analyzer" "services/analyzer" "1Gi" "600" "2"

# Analyzerに追加環境変数を設定
gcloud run services update analyzer \
  --region $REGION \
  --update-secrets GOOGLE_PLACES_API_KEY=google-places-api-key:latest \
  --update-secrets ANTHROPIC_API_KEY=anthropic-api-key:latest

# Aggregator
deploy_service "aggregator" "services/aggregator" "1Gi" "900" "2"

echo_info "All Cloud Run services deployed successfully"

# ===========================================
# 6. Pub/Sub Push Subscription
# ===========================================
echo_info "Creating Pub/Sub push subscription..."

if gcloud pubsub subscriptions describe analyze-requests-push > /dev/null 2>&1; then
    echo_warn "Push subscription already exists, updating..."
    gcloud pubsub subscriptions delete analyze-requests-push --quiet
fi

gcloud pubsub subscriptions create analyze-requests-push \
  --topic=analyze-requests \
  --push-endpoint=${ANALYZER_URL}/analyze/pubsub \
  --ack-deadline=600

echo_info "Push subscription created"

# ===========================================
# 7. Cloud Scheduler
# ===========================================
echo_info "Creating Cloud Scheduler jobs..."

create_scheduler_job() {
    local JOB_NAME=$1
    local SCHEDULE=$2
    local URI=$3
    local BODY=${4:-'{}'}

    if gcloud scheduler jobs describe $JOB_NAME --location=$REGION > /dev/null 2>&1; then
        echo_warn "Job $JOB_NAME already exists, updating..."
        gcloud scheduler jobs delete $JOB_NAME --location=$REGION --quiet
    fi

    gcloud scheduler jobs create http $JOB_NAME \
      --location=$REGION \
      --schedule="$SCHEDULE" \
      --time-zone="Asia/Tokyo" \
      --uri="$URI" \
      --http-method=POST \
      --headers="Content-Type=application/json" \
      --message-body="$BODY"

    echo_info "Job $JOB_NAME created"
}

# POI収集（毎日2時）
# Note: 初回は手動でplace_idsを設定してください
# create_scheduler_job "daily-poi-collection" "0 2 * * *" \
#   "${COLLECTOR_URL}/collect/batch" \
#   '{"place_ids":[],"force_update":false}'

# スコア集計（毎日4時）
create_scheduler_job "daily-score-aggregation" "0 4 * * *" \
  "${AGGREGATOR_URL}/aggregate/scores"

# エリア集計（毎日4時30分）
create_scheduler_job "daily-area-aggregation" "30 4 * * *" \
  "${AGGREGATOR_URL}/aggregate/areas"

echo_info "Cloud Scheduler jobs created"

# ===========================================
# 8. デプロイ完了サマリー
# ===========================================
echo_info "=========================================="
echo_info "Deployment Complete!"
echo_info "=========================================="
echo_info ""
echo_info "Service URLs:"
echo_info "  Collector:  $COLLECTOR_URL"
echo_info "  Analyzer:   $ANALYZER_URL"
echo_info "  Aggregator: $AGGREGATOR_URL"
echo_info ""
echo_info "Next Steps:"
echo_info "  1. Test the services:"
echo_info "     curl ${COLLECTOR_URL}/health"
echo_info "     curl ${ANALYZER_URL}/health"
echo_info "     curl ${AGGREGATOR_URL}/health"
echo_info ""
echo_info "  2. Configure secrets:"
echo_info "     gcloud secrets create google-places-api-key --data-file=-"
echo_info "     gcloud secrets create anthropic-api-key --data-file=-"
echo_info ""
echo_info "  3. View logs:"
echo_info "     gcloud logging read 'resource.type=cloud_run_revision' --limit 50"
echo_info ""
echo_info "  4. View BigQuery data:"
echo_info "     bq query 'SELECT * FROM geo_reviews.poi_raw_daily LIMIT 5'"
echo_info ""
echo_info "=========================================="
