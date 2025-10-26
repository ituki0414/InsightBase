-- ============================================
-- BigQuery スキーマ定義
-- Dataset: geo_reviews
-- ============================================

-- ============================================
-- 1. poi_raw_daily - POI基本情報（差分更新用）
-- ============================================
CREATE TABLE IF NOT EXISTS `geo_reviews.poi_raw_daily` (
  -- 主キー
  place_id STRING NOT NULL,
  snapshot_date DATE NOT NULL,

  -- POI基本情報（Google Places由来）
  name STRING,
  formatted_address STRING,
  lat FLOAT64,
  lng FLOAT64,
  types ARRAY<STRING>,

  -- レビュー統計（差分更新判定用）
  rating_google FLOAT64,
  ratings_total INT64,  -- これが増えたら再分析

  -- 価格情報
  price_level INT64,

  -- メタデータ
  fetched_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP(),

  -- クラスタリング・パーティショニング
  PRIMARY KEY (place_id, snapshot_date) NOT ENFORCED
)
PARTITION BY snapshot_date
CLUSTER BY place_id, types;

-- ============================================
-- 2. review_features_daily - レビュー特徴量（派生データ）
-- ============================================
-- Google利用規約準拠: 生のレビューテキストは保存しない
-- 特徴量のみを保存（因子スコア、キーワード頻度など）
CREATE TABLE IF NOT EXISTS `geo_reviews.review_features_daily` (
  -- 主キー
  review_feature_id STRING NOT NULL,  -- UUID
  place_id STRING NOT NULL,
  snapshot_date DATE NOT NULL,

  -- 分析対象メタデータ
  review_count_analyzed INT64,  -- 分析したレビュー数

  -- 6因子スコア（Claude分析結果）
  factor_taste_quality FLOAT64,
  factor_service FLOAT64,
  factor_atmosphere FLOAT64,
  factor_cleanliness FLOAT64,
  factor_value_for_money FLOAT64,
  factor_location_accessibility FLOAT64,

  -- 総合スコア
  overall_score FLOAT64,

  -- センチメント
  sentiment STRING,  -- very_positive, positive, neutral, negative, very_negative

  -- トレンドキーワード（配列）
  trending_keywords ARRAY<STRING>,

  -- 改善提案（配列）
  improvements ARRAY<STRING>,

  -- サマリー
  summary STRING,

  -- キーワード頻度（STRUCT配列）
  keyword_frequencies ARRAY<STRUCT<
    keyword STRING,
    frequency INT64
  >>,

  -- 評価分布
  rating_distribution STRUCT<
    rating_1 INT64,
    rating_2 INT64,
    rating_3 INT64,
    rating_4 INT64,
    rating_5 INT64
  >,

  -- メタデータ
  analyzed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP(),

  PRIMARY KEY (review_feature_id) NOT ENFORCED
)
PARTITION BY snapshot_date
CLUSTER BY place_id;

-- ============================================
-- 3. area_grid_daily - エリア集計（地域分析用）
-- ============================================
CREATE TABLE IF NOT EXISTS `geo_reviews.area_grid_daily` (
  -- 主キー
  grid_id STRING NOT NULL,  -- H3インデックスまたは緯度経度ベースのグリッドID
  snapshot_date DATE NOT NULL,

  -- グリッド情報
  center_lat FLOAT64,
  center_lng FLOAT64,
  resolution INT64,  -- H3の場合は解像度レベル

  -- エリア統計
  poi_count INT64,
  avg_rating FLOAT64,
  avg_overall_score FLOAT64,

  -- 因子別平均スコア
  avg_factor_taste_quality FLOAT64,
  avg_factor_service FLOAT64,
  avg_factor_atmosphere FLOAT64,
  avg_factor_cleanliness FLOAT64,
  avg_factor_value_for_money FLOAT64,
  avg_factor_location_accessibility FLOAT64,

  -- センチメント集計
  sentiment_distribution STRUCT<
    very_positive INT64,
    positive INT64,
    neutral INT64,
    negative INT64,
    very_negative INT64
  >,

  -- カテゴリ別POI数
  category_counts ARRAY<STRUCT<
    category STRING,
    count INT64
  >>,

  -- メタデータ
  calculated_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP(),

  PRIMARY KEY (grid_id, snapshot_date) NOT ENFORCED
)
PARTITION BY snapshot_date
CLUSTER BY grid_id;

-- ============================================
-- 4. poi_scores_daily - POIスコア（フロントエンド用集計）
-- ============================================
CREATE TABLE IF NOT EXISTS `geo_reviews.poi_scores_daily` (
  -- 主キー
  place_id STRING NOT NULL,
  snapshot_date DATE NOT NULL,

  -- POI基本情報（非正規化）
  name STRING,
  lat FLOAT64,
  lng FLOAT64,
  types ARRAY<STRING>,

  -- スコア（Bayesian shrinkage適用済み）
  score_bayesian FLOAT64,  -- ベイズ補正スコア
  score_raw FLOAT64,       -- 生スコア

  -- 因子スコア（Bayesian shrinkage適用済み）
  factor_taste_quality_bayesian FLOAT64,
  factor_service_bayesian FLOAT64,
  factor_atmosphere_bayesian FLOAT64,
  factor_cleanliness_bayesian FLOAT64,
  factor_value_for_money_bayesian FLOAT64,
  factor_location_accessibility_bayesian FLOAT64,

  -- Wilson信頼区間
  wilson_lower FLOAT64,
  wilson_upper FLOAT64,

  -- 信頼度指標
  confidence_level FLOAT64,  -- 0.0-1.0（サンプル数に基づく）
  sample_size INT64,         -- レビュー数

  -- センチメント
  sentiment STRING,
  sentiment_score FLOAT64,  -- 数値化されたセンチメント

  -- トレンドキーワード（TOP5）
  top_keywords ARRAY<STRING>,

  -- ランキング情報
  rank_overall INT64,      -- 全体ランキング
  rank_category INT64,     -- カテゴリ内ランキング
  rank_area INT64,         -- エリア内ランキング

  -- 改善提案（要約版）
  improvement_summary STRING,

  -- メタデータ
  last_updated TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP(),

  PRIMARY KEY (place_id, snapshot_date) NOT ENFORCED
)
PARTITION BY snapshot_date
CLUSTER BY place_id, types;

-- ============================================
-- インデックス作成（BigQueryでは自動的にクラスタリング）
-- ============================================

-- poi_raw_daily: place_id + snapshot_date でクラスタリング済み
-- review_features_daily: place_id でクラスタリング済み
-- area_grid_daily: grid_id でクラスタリング済み
-- poi_scores_daily: place_id + types でクラスタリング済み

-- ============================================
-- ビュー: 最新のPOIスコア
-- ============================================
CREATE OR REPLACE VIEW `geo_reviews.poi_scores_latest` AS
SELECT
  place_id,
  name,
  lat,
  lng,
  types,
  score_bayesian,
  factor_taste_quality_bayesian,
  factor_service_bayesian,
  factor_atmosphere_bayesian,
  factor_cleanliness_bayesian,
  factor_value_for_money_bayesian,
  factor_location_accessibility_bayesian,
  wilson_lower,
  wilson_upper,
  confidence_level,
  sample_size,
  sentiment,
  top_keywords,
  rank_overall,
  rank_category,
  rank_area,
  improvement_summary,
  last_updated
FROM `geo_reviews.poi_scores_daily`
WHERE snapshot_date = (SELECT MAX(snapshot_date) FROM `geo_reviews.poi_scores_daily`)
ORDER BY score_bayesian DESC;

-- ============================================
-- ビュー: 差分更新が必要なPOI検出
-- ============================================
CREATE OR REPLACE VIEW `geo_reviews.poi_needs_update` AS
WITH latest_snapshots AS (
  SELECT
    place_id,
    MAX(snapshot_date) AS latest_date
  FROM `geo_reviews.poi_raw_daily`
  GROUP BY place_id
),
current_counts AS (
  SELECT
    p.place_id,
    p.ratings_total AS current_ratings_total,
    p.snapshot_date
  FROM `geo_reviews.poi_raw_daily` p
  INNER JOIN latest_snapshots l
    ON p.place_id = l.place_id
    AND p.snapshot_date = l.latest_date
)
SELECT
  c.place_id,
  c.current_ratings_total,
  c.snapshot_date AS last_analyzed_date,
  -- 前回より評価数が増えているかチェック
  CASE
    WHEN c.current_ratings_total > LAG(c.current_ratings_total) OVER (PARTITION BY c.place_id ORDER BY c.snapshot_date)
    THEN TRUE
    ELSE FALSE
  END AS needs_update
FROM current_counts c
WHERE needs_update = TRUE;

-- ============================================
-- ビュー: エリア別トップPOI
-- ============================================
CREATE OR REPLACE VIEW `geo_reviews.area_top_pois` AS
WITH ranked_pois AS (
  SELECT
    place_id,
    name,
    lat,
    lng,
    types,
    score_bayesian,
    rank_area,
    -- H3グリッドID計算（簡易版: 0.01度グリッド）
    CONCAT(
      CAST(FLOOR(lat / 0.01) AS STRING),
      '_',
      CAST(FLOOR(lng / 0.01) AS STRING)
    ) AS grid_id,
    ROW_NUMBER() OVER (
      PARTITION BY CONCAT(CAST(FLOOR(lat / 0.01) AS STRING), '_', CAST(FLOOR(lng / 0.01) AS STRING))
      ORDER BY score_bayesian DESC
    ) AS rank_in_grid
  FROM `geo_reviews.poi_scores_latest`
)
SELECT
  grid_id,
  place_id,
  name,
  lat,
  lng,
  types,
  score_bayesian,
  rank_in_grid
FROM ranked_pois
WHERE rank_in_grid <= 10  -- エリア内TOP10のみ
ORDER BY grid_id, rank_in_grid;

-- ============================================
-- サンプルクエリ: 差分更新対象POIの抽出
-- ============================================
-- 実行例:
-- SELECT * FROM `geo_reviews.poi_needs_update` WHERE needs_update = TRUE LIMIT 100;

-- ============================================
-- サンプルクエリ: カテゴリ別TOP10
-- ============================================
-- 実行例:
-- SELECT
--   place_id,
--   name,
--   types[SAFE_OFFSET(0)] AS primary_type,
--   score_bayesian,
--   rank_category
-- FROM `geo_reviews.poi_scores_latest`
-- WHERE 'restaurant' IN UNNEST(types)
-- ORDER BY score_bayesian DESC
-- LIMIT 10;
