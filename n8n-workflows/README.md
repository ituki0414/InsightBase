# n8n Workflow定義

このディレクトリには、GCPバックエンドの自動化ワークフローが含まれています。

## ワークフロー一覧

### 1. daily-poi-collection.json
**説明**: 毎日POI情報を収集し、差分更新判定を行う

**スケジュール**: 毎日 2:00 AM JST

**処理フロー**:
1. BigQueryから最新のPOIリストを取得
2. 10件ずつバッチ処理
3. Collector Serviceを呼び出し
4. 更新があればSlackに通知
5. レート制限対策で1秒待機

**環境変数**:
- `GCP_PROJECT_ID`: GCPプロジェクトID
- `COLLECTOR_SERVICE_URL`: Collector ServiceのURL
- `SLACK_CHANNEL_ID`: Slack通知先チャンネルID

---

### 2. daily-aggregation.json
**説明**: 毎日集計処理を実行し、ベイズ統計を適用

**スケジュール**: 毎日 4:00 AM JST（収集処理の2時間後）

**処理フロー**:
1. Aggregator Serviceでスコア集計
2. 成功したらエリア集計を実行
3. 各ステップでSlackに通知

**環境変数**:
- `GCP_PROJECT_ID`: GCPプロジェクトID
- `AGGREGATOR_SERVICE_URL`: Aggregator ServiceのURL
- `SLACK_CHANNEL_ID`: Slack通知先チャンネルID

---

## n8nへのインポート方法

### 1. n8nのセットアップ

```bash
# n8nをDockerで起動
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n
```

### 2. ワークフローのインポート

1. ブラウザで http://localhost:5678 を開く
2. 左メニューから「Workflows」をクリック
3. 右上の「Import from File」をクリック
4. `daily-poi-collection.json` を選択
5. 同様に `daily-aggregation.json` もインポート

### 3. 環境変数の設定

n8nの設定画面で以下の環境変数を設定：

```bash
GCP_PROJECT_ID=your-project-id
COLLECTOR_SERVICE_URL=https://collector-xxxxx.a.run.app
AGGREGATOR_SERVICE_URL=https://aggregator-xxxxx.a.run.app
SLACK_CHANNEL_ID=C1234567890
```

### 4. Slackクレデンシャルの設定

1. n8nの「Credentials」メニューを開く
2. 「Create New」→「Slack OAuth2 API」を選択
3. Slack App のトークンを入力
4. 各ワークフローのSlackノードでクレデンシャルを選択

---

## ワークフローのカスタマイズ

### POI収集の頻度を変更

`daily-poi-collection.json` の `Schedule - Daily 2AM JST` ノードで：

```json
{
  "expression": "0 2 * * *"  // 毎日2時
}
```

変更例:
- `0 */6 * * *` → 6時間ごと
- `0 2,14 * * *` → 毎日2時と14時
- `0 2 * * 1` → 毎週月曜2時

### バッチサイズの変更

`Split Into Batches` ノードで：

```json
{
  "batchSize": 10  // 10件ずつ処理
}
```

### タイムアウトの変更

`Aggregate POI Scores` ノードで：

```json
{
  "options": {
    "timeout": 300000  // 5分（ミリ秒）
  }
}
```

---

## トラブルシューティング

### ワークフローが実行されない
- n8nのスケジュールトリガーが有効になっているか確認
- n8nがバックグラウンドで起動しているか確認

### Slack通知が届かない
- Slackクレデンシャルが正しく設定されているか確認
- チャンネルIDが正しいか確認（`C`で始まる文字列）

### API呼び出しがタイムアウト
- Cloud Runサービスが起動しているか確認
- タイムアウト設定を増やす（`options.timeout`）

---

## 本番環境へのデプロイ

### GCP Cloud Workflowsへの移行（推奨）

n8nの代わりにGCP Cloud Workflowsを使用する場合：

```yaml
# workflows/daily-collection.yaml
main:
  steps:
    - init:
        assign:
          - project_id: ${sys.get_env("GOOGLE_CLOUD_PROJECT_ID")}
    - get_pois:
        call: googleapis.bigquery.v2.jobs.query
        args:
          projectId: ${project_id}
          body:
            query: "SELECT place_id FROM `geo_reviews.poi_raw_daily` LIMIT 100"
        result: pois
    - process_pois:
        for:
          value: poi
          in: ${pois.rows}
          steps:
            - call_collector:
                call: http.post
                args:
                  url: ${COLLECTOR_URL}/collect
                  body:
                    place_id: ${poi.f[0].v}
```

デプロイ:
```bash
gcloud workflows deploy daily-collection \
  --source=workflows/daily-collection.yaml \
  --location=asia-northeast1
```

---

## モニタリング

### n8nのログ確認

```bash
docker logs n8n
```

### 実行履歴の確認

n8nのWebUI → 「Executions」タブで確認

---

## 参考リンク

- [n8n公式ドキュメント](https://docs.n8n.io/)
- [n8n Slack統合](https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.slack/)
- [GCP Cloud Workflows](https://cloud.google.com/workflows/docs)
