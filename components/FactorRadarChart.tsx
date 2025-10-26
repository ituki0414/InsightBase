'use client';

// components/FactorRadarChart.tsx
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { FactorScores } from '@/types';
import { FACTOR_LABELS } from '@/lib/constants';

// ===========================================
// 型定義
// ===========================================

interface FactorRadarChartProps {
  scores: FactorScores;
  comparison?: FactorScores; // 比較対象（オプション）
  showLegend?: boolean;
  height?: number;
}

// ===========================================
// FactorRadarChartコンポーネント
// ===========================================

export function FactorRadarChart({
  scores,
  comparison,
  showLegend = true,
  height = 400,
}: FactorRadarChartProps) {
  // データを整形
  const data = [
    {
      factor: FACTOR_LABELS.taste_quality,
      score: scores.taste_quality,
      comparison: comparison?.taste_quality,
    },
    {
      factor: FACTOR_LABELS.service,
      score: scores.service,
      comparison: comparison?.service,
    },
    {
      factor: FACTOR_LABELS.atmosphere,
      score: scores.atmosphere,
      comparison: comparison?.atmosphere,
    },
    {
      factor: FACTOR_LABELS.cleanliness,
      score: scores.cleanliness,
      comparison: comparison?.cleanliness,
    },
    {
      factor: FACTOR_LABELS.value_for_money,
      score: scores.value_for_money,
      comparison: comparison?.value_for_money,
    },
    {
      factor: FACTOR_LABELS.location_accessibility,
      score: scores.location_accessibility,
      comparison: comparison?.location_accessibility,
    },
  ];

  return (
    <div className="w-full bg-white rounded-lg p-4 shadow-sm">
      <ResponsiveContainer width="100%" height={height}>
        <RadarChart data={data}>
          <PolarGrid stroke="#E5E7EB" />
          <PolarAngleAxis
            dataKey="factor"
            tick={{ fill: '#6B7280', fontSize: 12 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: '#9CA3AF', fontSize: 10 }}
          />

          {/* メインスコア */}
          <Radar
            name="スコア"
            dataKey="score"
            stroke="#3B82F6"
            fill="#3B82F6"
            fillOpacity={0.5}
            strokeWidth={2}
          />

          {/* 比較スコア（オプション） */}
          {comparison && (
            <Radar
              name="比較"
              dataKey="comparison"
              stroke="#F59E0B"
              fill="#F59E0B"
              fillOpacity={0.3}
              strokeWidth={2}
            />
          )}

          <Tooltip
            contentStyle={{
              backgroundColor: '#1F2937',
              border: 'none',
              borderRadius: '8px',
              color: '#FFFFFF',
            }}
            formatter={(value: number) => `${value.toFixed(1)}点`}
          />

          {showLegend && <Legend />}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ===========================================
// 評価分布グラフ
// ===========================================

import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface RatingDistribution {
  rating_1: number;
  rating_2: number;
  rating_3: number;
  rating_4: number;
  rating_5: number;
}

interface RatingDistributionChartProps {
  distribution: RatingDistribution;
  height?: number;
}

export function RatingDistributionChart({
  distribution,
  height = 300,
}: RatingDistributionChartProps) {
  const data = [
    { rating: '★1', count: distribution.rating_1 },
    { rating: '★2', count: distribution.rating_2 },
    { rating: '★3', count: distribution.rating_3 },
    { rating: '★4', count: distribution.rating_4 },
    { rating: '★5', count: distribution.rating_5 },
  ];

  return (
    <div className="w-full bg-white rounded-lg p-4 shadow-sm">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">評価分布</h3>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis dataKey="rating" tick={{ fill: '#6B7280' }} />
          <YAxis tick={{ fill: '#6B7280' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1F2937',
              border: 'none',
              borderRadius: '8px',
              color: '#FFFFFF',
            }}
            formatter={(value: number) => `${value}件`}
          />
          <Bar dataKey="count" fill="#3B82F6" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ===========================================
// トレンドキーワードクラウド（簡易版）
// ===========================================

interface KeywordCloudProps {
  keywords: string[];
  maxKeywords?: number;
}

export function KeywordCloud({ keywords, maxKeywords = 10 }: KeywordCloudProps) {
  const displayKeywords = keywords.slice(0, maxKeywords);

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">
        トレンドキーワード
      </h3>
      <div className="flex flex-wrap gap-2">
        {displayKeywords.map((keyword, index) => {
          // キーワードの重要度に基づいてサイズを変更
          const size = Math.max(12, 20 - index * 1.5);
          const opacity = Math.max(0.5, 1 - index * 0.05);

          return (
            <span
              key={index}
              className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-medium transition-all hover:bg-blue-200"
              style={{
                fontSize: `${size}px`,
                opacity,
              }}
            >
              {keyword}
            </span>
          );
        })}
      </div>
    </div>
  );
}

// ===========================================
// スコアカード（数値表示）
// ===========================================

interface ScoreCardProps {
  title: string;
  score: number;
  maxScore?: number;
  trend?: 'up' | 'down' | 'neutral';
  comparison?: number;
}

export function ScoreCard({
  title,
  score,
  maxScore = 100,
  trend,
  comparison,
}: ScoreCardProps) {
  const percentage = (score / maxScore) * 100;

  // スコアに基づいて色を決定
  const getColor = (value: number) => {
    if (value >= 80) return 'text-green-600';
    if (value >= 60) return 'text-blue-600';
    if (value >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getBackgroundColor = (value: number) => {
    if (value >= 80) return 'bg-green-100';
    if (value >= 60) return 'bg-blue-100';
    if (value >= 40) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-gray-600">{title}</h4>
        {trend && (
          <span className="text-xs">
            {trend === 'up' && '↗️'}
            {trend === 'down' && '↘️'}
            {trend === 'neutral' && '→'}
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-2 mb-3">
        <span className={`text-4xl font-bold ${getColor(score)}`}>
          {score.toFixed(1)}
        </span>
        <span className="text-lg text-gray-400">/ {maxScore}</span>
      </div>

      {/* プログレスバー */}
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${getBackgroundColor(score)} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* 比較値 */}
      {comparison !== undefined && (
        <div className="mt-2 text-xs text-gray-500">
          平均: {comparison.toFixed(1)}点
          <span className={score > comparison ? 'text-green-600' : 'text-red-600'}>
            ({score > comparison ? '+' : ''}
            {(score - comparison).toFixed(1)})
          </span>
        </div>
      )}
    </div>
  );
}

// ===========================================
// 6因子スコアグリッド
// ===========================================

interface FactorScoreGridProps {
  scores: FactorScores;
  globalAverage?: FactorScores;
}

export function FactorScoreGrid({ scores, globalAverage }: FactorScoreGridProps) {
  const factors: (keyof FactorScores)[] = [
    'taste_quality',
    'service',
    'atmosphere',
    'cleanliness',
    'value_for_money',
    'location_accessibility',
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {factors.map((factor) => (
        <ScoreCard
          key={factor}
          title={FACTOR_LABELS[factor]}
          score={scores[factor]}
          comparison={globalAverage?.[factor]}
          trend={
            globalAverage
              ? scores[factor] > globalAverage[factor]
                ? 'up'
                : scores[factor] < globalAverage[factor]
                ? 'down'
                : 'neutral'
              : undefined
          }
        />
      ))}
    </div>
  );
}
