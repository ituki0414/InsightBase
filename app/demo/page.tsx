'use client';

// app/demo/page.tsx
import { useState } from 'react';
import { MapView, POIMarker } from '@/components/MapView';
import {
  FactorRadarChart,
  RatingDistributionChart,
  KeywordCloud,
  FactorScoreGrid,
  ScoreCard,
} from '@/components/FactorRadarChart';
import { FactorScores } from '@/types';

// ===========================================
// サンプルデータ
// ===========================================

const samplePOIs: POIMarker[] = [
  {
    place_id: '1',
    name: 'カフェ A',
    lat: 35.6762,
    lng: 139.6503,
    score: 85.5,
    rating: 4.5,
    review_count: 120,
  },
  {
    place_id: '2',
    name: 'レストラン B',
    lat: 35.6812,
    lng: 139.6553,
    score: 78.2,
    rating: 4.2,
    review_count: 95,
  },
  {
    place_id: '3',
    name: 'カフェ C',
    lat: 35.6712,
    lng: 139.6453,
    score: 92.3,
    rating: 4.8,
    review_count: 200,
  },
  {
    place_id: '4',
    name: 'レストラン D',
    lat: 35.6850,
    lng: 139.6600,
    score: 65.4,
    rating: 3.8,
    review_count: 50,
  },
  {
    place_id: '5',
    name: 'カフェ E',
    lat: 35.6700,
    lng: 139.6580,
    score: 88.7,
    rating: 4.6,
    review_count: 150,
  },
];

const sampleFactorScores: FactorScores = {
  taste_quality: 85,
  service: 78,
  atmosphere: 92,
  cleanliness: 88,
  value_for_money: 75,
  location_accessibility: 82,
};

const comparisonFactorScores: FactorScores = {
  taste_quality: 70,
  service: 72,
  atmosphere: 75,
  cleanliness: 80,
  value_for_money: 68,
  location_accessibility: 78,
};

const globalAverage: FactorScores = {
  taste_quality: 72,
  service: 70,
  atmosphere: 73,
  cleanliness: 75,
  value_for_money: 68,
  location_accessibility: 74,
};

const sampleRatingDistribution = {
  rating_1: 5,
  rating_2: 8,
  rating_3: 15,
  rating_4: 45,
  rating_5: 80,
};

const sampleKeywords = [
  '美味しい',
  'おしゃれ',
  'コスパ良い',
  '混雑',
  '駅近',
  '雰囲気が良い',
  'Wi-Fi完備',
  '落ち着く',
  'デート向き',
  '夜景が綺麗',
];

// ===========================================
// デモページ
// ===========================================

export default function DemoPage() {
  const [selectedPOI, setSelectedPOI] = useState<POIMarker | null>(null);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            InsightBase - デモ
          </h1>
          <p className="mt-2 text-gray-600">
            地図表示とグラフ可視化のデモンストレーション
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 地図セクション */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            📍 POI地図表示
          </h2>
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <MapView
              pois={samplePOIs}
              center={{ lat: 35.6762, lng: 139.6503 }}
              zoom={13}
              height="500px"
              onMarkerClick={(poi) => {
                setSelectedPOI(poi);
                console.log('Selected POI:', poi);
              }}
            />
          </div>

          {selectedPOI && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-800">
                選択中: <strong>{selectedPOI.name}</strong> (スコア:{' '}
                {selectedPOI.score?.toFixed(1)}点)
              </p>
            </div>
          )}

          <div className="mt-4 grid grid-cols-1 md:grid-cols-5 gap-4">
            {samplePOIs.map((poi) => (
              <button
                key={poi.place_id}
                onClick={() => setSelectedPOI(poi)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  selectedPOI?.place_id === poi.place_id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white hover:border-blue-300'
                }`}
              >
                <div className="text-sm font-semibold text-gray-900">
                  {poi.name}
                </div>
                <div className="text-xs text-gray-600 mt-1">
                  スコア: {poi.score?.toFixed(1)}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 総合スコアセクション */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            📊 総合スコア
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ScoreCard
              title="総合AIスコア"
              score={83.5}
              comparison={72.0}
              trend="up"
            />
            <ScoreCard
              title="Google評価"
              score={4.6}
              maxScore={5}
              comparison={4.2}
              trend="up"
            />
            <ScoreCard
              title="レビュー数"
              score={153}
              maxScore={200}
              trend="neutral"
            />
          </div>
        </section>

        {/* 6因子スコアグリッド */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            🎯 6因子スコア
          </h2>
          <FactorScoreGrid
            scores={sampleFactorScores}
            globalAverage={globalAverage}
          />
        </section>

        {/* レーダーチャートセクション */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            🕸️ レーダーチャート
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 単一スコア */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                カフェ A のスコア
              </h3>
              <FactorRadarChart scores={sampleFactorScores} />
            </div>

            {/* 比較スコア */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                カフェ A vs 平均
              </h3>
              <FactorRadarChart
                scores={sampleFactorScores}
                comparison={comparisonFactorScores}
              />
            </div>
          </div>
        </section>

        {/* 評価分布とキーワード */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            📈 詳細分析
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 評価分布 */}
            <RatingDistributionChart distribution={sampleRatingDistribution} />

            {/* トレンドキーワード */}
            <KeywordCloud keywords={sampleKeywords} />
          </div>
        </section>

        {/* 改善提案 */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            💡 改善提案
          </h2>
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="text-green-500 text-xl">✓</span>
                <div>
                  <h4 className="font-semibold text-gray-900">
                    ピーク時のスタッフ増員
                  </h4>
                  <p className="text-sm text-gray-600">
                    混雑時のサービス品質向上のため、スタッフ配置を最適化
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-500 text-xl">✓</span>
                <div>
                  <h4 className="font-semibold text-gray-900">
                    予約システムの導入
                  </h4>
                  <p className="text-sm text-gray-600">
                    待ち時間の短縮とお客様の満足度向上
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-500 text-xl">✓</span>
                <div>
                  <h4 className="font-semibold text-gray-900">
                    メニュー説明の充実化
                  </h4>
                  <p className="text-sm text-gray-600">
                    写真付きメニューとアレルギー情報の明記
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </section>

        {/* センチメント分析 */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            😊 センチメント分析
          </h2>
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-semibold text-gray-800">
                総合センチメント
              </span>
              <span className="text-3xl">😊</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-24">
                  Very Positive
                </span>
                <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500"
                    style={{ width: '52%' }}
                  />
                </div>
                <span className="text-sm text-gray-700 w-12 text-right">
                  52%
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-24">Positive</span>
                <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500"
                    style={{ width: '29%' }}
                  />
                </div>
                <span className="text-sm text-gray-700 w-12 text-right">
                  29%
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-24">Neutral</span>
                <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gray-400"
                    style={{ width: '10%' }}
                  />
                </div>
                <span className="text-sm text-gray-700 w-12 text-right">
                  10%
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-24">Negative</span>
                <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-yellow-500"
                    style={{ width: '5%' }}
                  />
                </div>
                <span className="text-sm text-gray-700 w-12 text-right">
                  5%
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-24">
                  Very Negative
                </span>
                <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500" style={{ width: '3%' }} />
                </div>
                <span className="text-sm text-gray-700 w-12 text-right">
                  3%
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* フッター */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-500 text-sm">
            InsightBase - Powered by Claude 3.5 Sonnet & Google Places API
          </p>
        </div>
      </footer>
    </div>
  );
}
