// app/dashboard/[storeId]/trends/page.tsx - Time Series Trends Analysis Page

'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { TimeSeriesChart } from '@/components/dashboard/TimeSeriesChart';
import { ArrowLeft, TrendingUp, TrendingDown, Minus, Calendar, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

interface TimeSeriesDataPoint {
  date: string;
  month: string;
  year: number;
  review_count: number;
  average_rating: number;
}

interface TrendAnalysis {
  trend_direction: 'improving' | 'stable' | 'declining';
  trend_description: string;
  key_observations: string[];
  seasonal_patterns: string;
  recommendations: string[];
  forecast: string;
}

export default function TrendsPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;

  const [isLoading, setIsLoading] = useState(true);
  const [storeName, setStoreName] = useState('');
  const [timeSeriesData, setTimeSeriesData] = useState<TimeSeriesDataPoint[]>([]);
  const [trendAnalysis, setTrendAnalysis] = useState<TrendAnalysis | null>(null);
  const [chartType, setChartType] = useState<'line' | 'bar' | 'combined'>('combined');

  useEffect(() => {
    const loadTimeSeriesData = async () => {
      try {
        const decodedPlaceId = decodeURIComponent(storeId);

        // 分析データを取得（place情報も含まれている）
        const analysisDataKey = `analysis_${decodedPlaceId}`;
        const analysisData = localStorage.getItem(analysisDataKey);

        if (!analysisData) {
          alert('店舗データが見つかりません。再度検索ページから店舗を分析してください。');
          router.push('/search');
          return;
        }

        const data = JSON.parse(analysisData);
        const place = data.place;

        console.log('📈 Loaded time series data:', { place });

        setStoreName(place.name);

        if (!place.reviews || place.reviews.length === 0) {
          alert('この店舗にはレビューがありません。');
          return;
        }

        // 時系列分析APIを呼び出し
        const response = await fetch('/api/analyze/timeseries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            reviews: place.reviews,
            store_name: place.name,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to analyze time series');
        }

        const result = await response.json();
        setTimeSeriesData(result.timeseries);
        setTrendAnalysis(result.trend_analysis);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load time series data:', error);
        alert('時系列データの読み込みに失敗しました。');
        setIsLoading(false);
      }
    };

    loadTimeSeriesData();
  }, [storeId, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="text-zinc-600">時系列データを分析中...</p>
        </div>
      </div>
    );
  }

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'improving':
        return <TrendingUp className="w-6 h-6 text-green-600" />;
      case 'declining':
        return <TrendingDown className="w-6 h-6 text-red-600" />;
      default:
        return <Minus className="w-6 h-6 text-zinc-600" />;
    }
  };

  const getTrendColor = (direction: string) => {
    switch (direction) {
      case 'improving':
        return 'bg-green-100 text-green-800';
      case 'declining':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-zinc-100 text-zinc-800';
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <div className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link
            href={`/dashboard/${encodeURIComponent(storeId)}`}
            className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            ダッシュボードに戻る
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900">{storeName}</h1>
              <p className="text-sm text-zinc-600 mt-1">時系列トレンド分析</p>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-zinc-400" />
              <span className="text-sm text-zinc-600">
                {timeSeriesData.length > 0 && `${timeSeriesData[0].month} 〜 ${timeSeriesData[timeSeriesData.length - 1].month}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Trend Overview */}
        {trendAnalysis && (
          <section className="mb-8">
            <div className="bg-white border border-zinc-200 rounded-xl p-6">
              <div className="flex items-start gap-4 mb-4">
                {getTrendIcon(trendAnalysis.trend_direction)}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-lg font-bold text-zinc-900">トレンド概要</h2>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getTrendColor(trendAnalysis.trend_direction)}`}>
                      {trendAnalysis.trend_direction === 'improving' ? '改善傾向' : trendAnalysis.trend_direction === 'declining' ? '低下傾向' : '安定'}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-700 leading-relaxed">{trendAnalysis.trend_description}</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Chart */}
        <section className="mb-8">
          <div className="bg-white border border-zinc-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-zinc-900">評価推移</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setChartType('combined')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    chartType === 'combined'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  複合
                </button>
                <button
                  onClick={() => setChartType('line')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    chartType === 'line'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  折れ線
                </button>
                <button
                  onClick={() => setChartType('bar')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    chartType === 'bar'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  棒グラフ
                </button>
              </div>
            </div>
            <TimeSeriesChart data={timeSeriesData} chartType={chartType} height={400} />
          </div>
        </section>

        {/* Key Observations & Patterns */}
        {trendAnalysis && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Key Observations */}
            <div className="bg-white border border-zinc-200 rounded-xl p-6">
              <h3 className="text-base font-bold text-zinc-900 mb-4">主要な観察事項</h3>
              <ul className="space-y-3">
                {trendAnalysis.key_observations.map((observation, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-semibold">
                      {index + 1}
                    </span>
                    <span className="text-sm text-zinc-700 leading-relaxed">{observation}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Seasonal Patterns */}
            <div className="bg-white border border-zinc-200 rounded-xl p-6">
              <h3 className="text-base font-bold text-zinc-900 mb-4">季節性・パターン</h3>
              <p className="text-sm text-zinc-700 leading-relaxed">{trendAnalysis.seasonal_patterns}</p>
            </div>
          </div>
        )}

        {/* Recommendations & Forecast */}
        {trendAnalysis && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recommendations */}
            <div className="bg-white border border-zinc-200 rounded-xl p-6">
              <h3 className="text-base font-bold text-zinc-900 mb-4">推奨アクション</h3>
              <ul className="space-y-3">
                {trendAnalysis.recommendations.map((recommendation, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="text-green-600 mt-0.5">✓</span>
                    <span className="text-sm text-zinc-700 leading-relaxed">{recommendation}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Forecast */}
            <div className="bg-white border border-zinc-200 rounded-xl p-6">
              <h3 className="text-base font-bold text-zinc-900 mb-4">今後の予測</h3>
              <p className="text-sm text-zinc-700 leading-relaxed">{trendAnalysis.forecast}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
