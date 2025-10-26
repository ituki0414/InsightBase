'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapSearch } from '@/components/MapSearch';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Star, TrendingUp } from 'lucide-react';

interface PlaceResult {
  place_id: string;
  name: string;
  formatted_address: string;
  rating?: number;
  user_ratings_total?: number;
}

export default function SearchPage() {
  const router = useRouter();
  const [selectedPlace, setSelectedPlace] = useState<PlaceResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handlePlaceSelect = (place: PlaceResult) => {
    console.log('Place selected:', place);
    setSelectedPlace(place);
  };

  const handleStartAnalysis = async () => {
    if (!selectedPlace) return;

    // デバッグ: place_idの確認
    if (!selectedPlace.place_id) {
      alert('エラー: Place IDが見つかりません。もう一度店舗を選択してください。');
      console.error('Selected place:', selectedPlace);
      setIsAnalyzing(false);
      return;
    }

    setIsAnalyzing(true);

    try {
      // Step 1: 店舗詳細とレビューを取得
      const detailsResponse = await fetch(
        `/api/places/details?place_id=${encodeURIComponent(selectedPlace.place_id)}`
      );

      if (!detailsResponse.ok) {
        throw new Error('Failed to fetch place details');
      }

      const detailsData = await detailsResponse.json();
      const place = detailsData.place;

      // レビューが存在しない場合の処理
      if (!place.reviews || place.reviews.length === 0) {
        alert('この店舗にはレビューが見つかりませんでした。別の店舗を選択してください。');
        setIsAnalyzing(false);
        return;
      }

      // Step 2: レビューをAIで分析
      const analysisResponse = await fetch('/api/analyze/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reviews: place.reviews,
          store_name: place.name,
        }),
      });

      if (!analysisResponse.ok) {
        throw new Error('Failed to analyze reviews');
      }

      const analysisData = await analysisResponse.json();

      // Step 3: 分析結果をlocalStorageに保存（本番環境ではデータベースに保存）
      const analysisResult = {
        place: place,
        analysis: analysisData.analysis,
        metadata: analysisData.metadata,
        analyzed_at: new Date().toISOString(),
      };

      localStorage.setItem(
        `analysis_${selectedPlace.place_id}`,
        JSON.stringify(analysisResult)
      );

      // Step 4: ダッシュボードに遷移
      const encodedPlaceId = encodeURIComponent(selectedPlace.place_id);
      router.push(`/dashboard/${encodedPlaceId}`);

    } catch (error) {
      console.error('Analysis error:', error);
      alert('分析中にエラーが発生しました。もう一度お試しください。');
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <LandingNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold text-zinc-900 mb-4">
            店舗を検索
          </h1>
          <p className="text-lg text-zinc-600 max-w-2xl mx-auto">
            Google Mapsから店舗を検索し、AIによるレビュー分析を開始します。
          </p>
        </motion.div>

        {/* Search Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12"
        >
          {/* Map Search */}
          <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-zinc-900 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-500" />
              店舗検索
            </h2>
            <MapSearch onPlaceSelect={handlePlaceSelect} />
          </div>

          {/* Selected Place Info */}
          <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-zinc-900 mb-4">選択した店舗</h2>

            {selectedPlace ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                {/* Store Name */}
                <div>
                  <div className="text-sm font-medium text-zinc-500 mb-1">店舗名</div>
                  <div className="text-lg font-semibold text-zinc-900">{selectedPlace.name}</div>
                </div>

                {/* Address */}
                <div>
                  <div className="text-sm font-medium text-zinc-500 mb-1">住所</div>
                  <div className="text-sm text-zinc-700">{selectedPlace.formatted_address}</div>
                </div>

                {/* Rating */}
                {selectedPlace.rating && (
                  <div className="flex items-center gap-4">
                    <div>
                      <div className="text-sm font-medium text-zinc-500 mb-1">評価</div>
                      <div className="flex items-center gap-2">
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        <span className="text-lg font-semibold text-zinc-900">
                          {selectedPlace.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                    {selectedPlace.user_ratings_total && (
                      <div>
                        <div className="text-sm font-medium text-zinc-500 mb-1">レビュー数</div>
                        <div className="text-lg font-semibold text-zinc-900">
                          {selectedPlace.user_ratings_total.toLocaleString()}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Place ID */}
                <div>
                  <div className="text-sm font-medium text-zinc-500 mb-1">Place ID</div>
                  <div className="text-xs font-mono text-zinc-600 bg-zinc-50 p-2 rounded border border-zinc-200 break-all">
                    {selectedPlace.place_id}
                  </div>
                </div>

                {/* Start Analysis Button */}
                <motion.button
                  onClick={handleStartAnalysis}
                  disabled={isAnalyzing}
                  className="w-full mt-6 inline-flex items-center justify-center gap-2 px-6 py-4 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
                  whileHover={{ scale: isAnalyzing ? 1 : 1.02 }}
                  whileTap={{ scale: isAnalyzing ? 1 : 0.98 }}
                >
                  {isAnalyzing ? (
                    <>
                      <motion.div
                        className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      分析開始中...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-5 h-5" />
                      分析を開始
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </motion.button>
              </motion.div>
            ) : (
              <div className="h-full flex items-center justify-center text-center py-12">
                <div>
                  <MapPin className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                  <p className="text-zinc-500 text-sm">
                    左の検索ボックスから店舗を選択してください
                  </p>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Features Highlight */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {[
            {
              icon: '🎯',
              title: '6評価軸で分析',
              description: '味・接客・雰囲気・清潔・コスパ・立地の6軸で詳細分析',
            },
            {
              icon: '📊',
              title: '競合比較',
              description: 'エリア内の競合店舗とスコアを比較',
            },
            {
              icon: '💡',
              title: '改善提案',
              description: 'AIが具体的なアクションプランを自動生成',
            },
          ].map((feature, index) => (
            <div
              key={index}
              className="bg-white border border-zinc-200 rounded-xl p-6 text-center hover:border-blue-200 hover:shadow-sm transition-all duration-200"
            >
              <div className="text-4xl mb-3">{feature.icon}</div>
              <h3 className="text-lg font-semibold text-zinc-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-zinc-600">{feature.description}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
