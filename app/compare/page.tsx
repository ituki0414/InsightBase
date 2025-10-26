// app/compare/page.tsx - Multi-Store Comparison Dashboard

'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button, Badge, Spinner } from '@/components/ui';
import { ComparisonRadarChart } from '@/components/dashboard/ComparisonRadarChart';
import { ArrowLeft, Star, Users, TrendingUp, FileDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { exportComparisonToCSV } from '@/lib/export/csvExport';
import { FACTOR_LABELS, FACTOR_ICONS } from '@/lib/types';
import { CompetitiveInsights } from '@/components/competitors/CompetitiveInsights';

interface StoreAnalysis {
  place_id: string;
  place: {
    name: string;
    address: string;
    rating?: number;
    ratings_total?: number;
  };
  analysis: {
    scores: {
      food_quality: number;
      service: number;
      ambiance: number;
      value: number;
      cleanliness: number;
      location: number;
    };
    strengths: string[];
    weaknesses: string[];
    overall_impression: string;
  };
  analyzed_at: string;
  color: string;
}

const COLORS = [
  '#3b82f6', // blue-500
  '#ef4444', // red-500
  '#10b981', // green-500
  '#f59e0b', // amber-500
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
];

export default function ComparePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const baseStoreId = searchParams.get('base');

  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [stores, setStores] = useState<StoreAnalysis[]>([]);

  useEffect(() => {
    const loadAndAnalyzeStores = async () => {
      try {
        if (!baseStoreId) {
          alert('基準店舗が指定されていません。');
          router.push('/search');
          return;
        }

        // Load base store
        const decodedBaseId = decodeURIComponent(baseStoreId);
        const baseDataKey = `analysis_${decodedBaseId}`;
        const baseStored = localStorage.getItem(baseDataKey);

        if (!baseStored) {
          alert('基準店舗のデータが見つかりません。');
          router.push('/search');
          return;
        }

        const baseStore = JSON.parse(baseStored);

        // Load selected competitors
        const competitorsData = localStorage.getItem('comparison_competitors');
        if (!competitorsData) {
          alert('比較する競合店舗が選択されていません。');
          router.push(`/competitors/${baseStoreId}`);
          return;
        }

        const competitors = JSON.parse(competitorsData);
        setIsLoading(false);
        setIsAnalyzing(true);

        // Analyze competitors that haven't been analyzed yet
        const analyzedStores: StoreAnalysis[] = [
          { ...baseStore, color: COLORS[0] },
        ];

        for (let i = 0; i < competitors.length; i++) {
          const competitor = competitors[i];
          setAnalysisProgress(Math.round(((i + 1) / competitors.length) * 100));

          // Check if already analyzed
          const existingAnalysis = localStorage.getItem(`analysis_${competitor.place_id}`);

          if (existingAnalysis) {
            // Use existing analysis
            analyzedStores.push({
              ...JSON.parse(existingAnalysis),
              color: COLORS[(i + 1) % COLORS.length],
            });
          } else {
            // Fetch and analyze new store
            try {
              // Step 1: Get place details
              const detailsResponse = await fetch(
                `/api/places/details?place_id=${competitor.place_id}`
              );

              if (!detailsResponse.ok) {
                console.error(`Failed to fetch details for ${competitor.name}`);
                continue;
              }

              const detailsData = await detailsResponse.json();

              // Step 2: Analyze reviews with AI
              const analysisResponse = await fetch('/api/analyze/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  reviews: detailsData.place.reviews || [],
                  store_name: detailsData.place.name,
                }),
              });

              if (!analysisResponse.ok) {
                console.error(`Failed to analyze ${competitor.name}`);
                continue;
              }

              const analysisResult = await analysisResponse.json();

              // Step 3: Store analysis
              const newAnalysis: StoreAnalysis = {
                place_id: competitor.place_id,
                place: {
                  name: detailsData.place.name,
                  address: detailsData.place.address,
                  rating: detailsData.place.rating,
                  ratings_total: detailsData.place.ratings_total,
                },
                analysis: analysisResult.analysis,
                analyzed_at: new Date().toISOString(),
                color: COLORS[(i + 1) % COLORS.length],
              };

              localStorage.setItem(
                `analysis_${competitor.place_id}`,
                JSON.stringify(newAnalysis)
              );

              analyzedStores.push(newAnalysis);
            } catch (error) {
              console.error(`Error analyzing ${competitor.name}:`, error);
            }
          }
        }

        setStores(analyzedStores);
        setIsAnalyzing(false);
      } catch (error) {
        console.error('Failed to load comparison data:', error);
        alert('比較データの読み込みに失敗しました。');
        setIsLoading(false);
        setIsAnalyzing(false);
      }
    };

    loadAndAnalyzeStores();
  }, [baseStoreId, router]);

  const calculateAverage = (scores: any) => {
    const values = Object.values(scores) as number[];
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  };

  const handleExportComparison = () => {
    const exportData = stores.map((store) => ({
      store: {
        name: store.place.name,
        address: store.place.address,
        rating: store.place.rating || 0,
        ratings_total: store.place.ratings_total || 0,
      },
      analysis: {
        scores: store.analysis.scores,
        summary: {
          overall_impression: store.analysis.overall_impression,
          strengths: store.analysis.strengths,
          weaknesses: store.analysis.weaknesses,
        },
        average_rating: store.place.rating || 0,
        review_count: store.place.ratings_total || 0,
      },
      analyzed_at: store.analyzed_at,
    }));

    exportComparisonToCSV(exportData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" className="mx-auto mb-4 text-blue-500" />
          <p className="text-zinc-600">データを読み込み中...</p>
        </div>
      </div>
    );
  }

  if (isAnalyzing) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="mb-8">
            <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <TrendingUp className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-zinc-900 mb-2">AI分析中...</h2>
            <p className="text-zinc-600">競合店舗のレビューを分析しています</p>
          </div>

          <div className="w-full bg-zinc-200 rounded-full h-3 mb-4">
            <motion.div
              className="bg-blue-500 h-3 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${analysisProgress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <p className="text-sm text-zinc-500">{analysisProgress}% 完了</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href={`/competitors/${baseStoreId}`}
                className="text-zinc-600 hover:text-zinc-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-zinc-900">競合比較分析</h1>
                <p className="text-sm text-zinc-600 mt-1">{stores.length}店舗を比較中</p>
              </div>
            </div>

            <Button variant="secondary" size="sm" onClick={handleExportComparison}>
              <FileDown className="w-4 h-4" />
              比較結果をエクスポート
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-8">
        {/* Radar Chart Comparison */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-zinc-900 mb-4">6評価軸スコア比較</h2>
          <div className="bg-white border border-zinc-200 rounded-xl p-8">
            <ComparisonRadarChart
              stores={stores.map((store) => ({
                name: store.place.name,
                scores: store.analysis.scores,
                color: store.color,
              }))}
            />
          </div>
        </section>

        {/* Score Comparison Table */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-zinc-900 mb-4">詳細スコア比較</h2>
          <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-zinc-50 border-b border-zinc-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-zinc-900">
                      評価軸
                    </th>
                    {stores.map((store) => (
                      <th
                        key={store.place_id}
                        className="px-6 py-4 text-left text-sm font-bold text-zinc-900"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: store.color }}
                          />
                          <span className="max-w-[150px] truncate">{store.place.name}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {Object.entries(FACTOR_LABELS).map(([key, label]) => (
                    <tr key={key} className="hover:bg-zinc-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-zinc-900">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">
                            {FACTOR_ICONS[key as keyof typeof FACTOR_ICONS]}
                          </span>
                          {label}
                        </div>
                      </td>
                      {stores.map((store) => {
                        const score =
                          store.analysis.scores[key as keyof typeof store.analysis.scores];
                        return (
                          <td key={store.place_id} className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <span className="text-lg font-bold text-zinc-900">
                                {score.toFixed(1)}
                              </span>
                              <div className="flex-1 max-w-[100px]">
                                <div className="h-2 bg-zinc-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all"
                                    style={{
                                      width: `${(score / 5) * 100}%`,
                                      backgroundColor: store.color,
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr className="bg-blue-50 font-bold">
                    <td className="px-6 py-4 text-sm font-bold text-zinc-900">平均スコア</td>
                    {stores.map((store) => (
                      <td key={store.place_id} className="px-6 py-4">
                        <span className="text-lg font-bold text-blue-600">
                          {calculateAverage(store.analysis.scores).toFixed(2)}
                        </span>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Store Details Cards */}
        <section>
          <h2 className="text-lg font-bold text-zinc-900 mb-4">店舗詳細</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {stores.map((store) => (
              <motion.div
                key={store.place_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border-2 rounded-xl overflow-hidden"
                style={{ borderColor: store.color }}
              >
                {/* Header */}
                <div className="p-6 border-b border-zinc-200" style={{ backgroundColor: `${store.color}10` }}>
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-bold text-zinc-900">{store.place.name}</h3>
                    <div
                      className="px-3 py-1 rounded-full text-white text-sm font-semibold"
                      style={{ backgroundColor: store.color }}
                    >
                      {calculateAverage(store.analysis.scores).toFixed(2)}
                    </div>
                  </div>

                  <p className="text-sm text-zinc-600 mb-3">{store.place.address}</p>

                  <div className="flex items-center gap-4 text-sm">
                    {store.place.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-medium">{store.place.rating.toFixed(1)}</span>
                      </div>
                    )}
                    {store.place.ratings_total && (
                      <div className="flex items-center gap-1 text-zinc-600">
                        <Users className="w-4 h-4" />
                        <span>{store.place.ratings_total}件</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Analysis Details */}
                <div className="p-6 space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 mb-2">✅ 強み</h4>
                    <ul className="space-y-1">
                      {(store.analysis?.strengths || []).slice(0, 3).map((strength, idx) => (
                        <li key={idx} className="text-sm text-zinc-700 pl-4 relative">
                          <span className="absolute left-0">•</span>
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 mb-2">⚠️ 改善点</h4>
                    <ul className="space-y-1">
                      {(store.analysis?.weaknesses || []).slice(0, 3).map((weakness, idx) => (
                        <li key={idx} className="text-sm text-zinc-700 pl-4 relative">
                          <span className="absolute left-0">•</span>
                          {weakness}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <Link
                      href={`/dashboard/${encodeURIComponent(store.place_id)}`}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-1"
                    >
                      詳細を見る →
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* AI Competitive Insights */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-zinc-900 mb-4">AI競合分析インサイト</h2>
          <CompetitiveInsights
            baseStore={stores[0]}
            competitors={stores.slice(1)}
          />
        </section>
      </main>
    </div>
  );
}
