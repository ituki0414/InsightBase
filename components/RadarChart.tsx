'use client';

import { useMemo } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface FactorData {
  accessibility: number;
  atmosphere: number;
  service: number;
  food_quality: number;
  value: number;
  cleanliness: number;
}

interface RadarChartProps {
  data: FactorData;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function RadarChartComponent({ data, className = '', size = 'md' }: RadarChartProps) {
  const chartData = useMemo(() => {
    const factorLabels = {
      accessibility: 'アクセシビリティ',
      atmosphere: '雰囲気',
      service: 'サービス',
      food_quality: '料理の質',
      value: 'コスパ',
      cleanliness: '清潔さ'
    };

    return Object.entries(data).map(([key, value]) => ({
      factor: factorLabels[key as keyof typeof factorLabels],
      score: value,
      fullMark: 10
    }));
  }, [data]);

  const sizeClasses = {
    sm: 'h-64',
    md: 'h-80',
    lg: 'h-96'
  };

  return (
    <div className={`bg-white rounded-2xl p-6 shadow-sm border border-gray-100 ${className}`}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">6因子分析</h3>
        <p className="text-sm text-gray-500">各要素のスコアを可視化</p>
      </div>
      
      <div className={sizeClasses[size]}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={chartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <PolarGrid 
              stroke="#e5e7eb" 
              strokeWidth={1}
              gridType="polygon"
            />
            <PolarAngleAxis 
              dataKey="factor" 
              tick={{ fontSize: 12, fill: '#6b7280' }}
              axisLine={false}
            />
            <PolarRadiusAxis 
              angle={0} 
              domain={[0, 10]} 
              tick={{ fontSize: 10, fill: '#9ca3af' }}
              axisLine={false}
              tickLine={false}
            />
            <Radar
              name="スコア"
              dataKey="score"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.2}
              strokeWidth={2}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        {chartData.map((item, index) => (
          <div key={index} className="flex items-center justify-between text-sm">
            <span className="text-gray-600">{item.factor}</span>
            <div className="flex items-center space-x-2">
              <div className="w-12 bg-gray-200 rounded-full h-1.5">
                <div 
                  className="h-1.5 rounded-full bg-blue-500"
                  style={{ width: `${(item.score / 10) * 100}%` }}
                />
              </div>
              <span className="text-gray-700 font-medium w-6 text-right">
                {item.score.toFixed(1)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 比較用のレーダーチャート（複数店舗の比較）
interface ComparisonRadarChartProps {
  data: Array<{
    name: string;
    factors: FactorData;
    color?: string;
  }>;
  className?: string;
}

export function ComparisonRadarChart({ data, className = '' }: ComparisonRadarChartProps) {
  const chartData = useMemo(() => {
    const factorLabels = {
      accessibility: 'アクセシビリティ',
      atmosphere: '雰囲気',
      service: 'サービス',
      food_quality: '料理の質',
      value: 'コスパ',
      cleanliness: '清潔さ'
    };

    const factors = Object.keys(factorLabels);
    
    return factors.map(factor => {
      const result: any = { factor: factorLabels[factor as keyof typeof factorLabels] };
      data.forEach((item, index) => {
        result[item.name] = item.factors[factor as keyof FactorData];
      });
      return result;
    });
  }, [data]);

  const colors = [
    '#3b82f6', // blue
    '#ef4444', // red
    '#10b981', // green
    '#f59e0b', // yellow
    '#8b5cf6', // purple
    '#06b6d4'  // cyan
  ];

  return (
    <div className={`bg-white rounded-2xl p-6 shadow-sm border border-gray-100 ${className}`}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">店舗比較分析</h3>
        <p className="text-sm text-gray-500">複数店舗の6因子スコア比較</p>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={chartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <PolarGrid stroke="#e5e7eb" strokeWidth={1} />
            <PolarAngleAxis 
              dataKey="factor" 
              tick={{ fontSize: 12, fill: '#6b7280' }}
            />
            <PolarRadiusAxis 
              angle={0} 
              domain={[0, 10]} 
              tick={{ fontSize: 10, fill: '#9ca3af' }}
            />
            {data.map((item, index) => (
              <Radar
                key={item.name}
                name={item.name}
                dataKey={item.name}
                stroke={item.color || colors[index % colors.length]}
                fill={item.color || colors[index % colors.length]}
                fillOpacity={0.1}
                strokeWidth={2}
                dot={{ fill: item.color || colors[index % colors.length], strokeWidth: 2, r: 3 }}
              />
            ))}
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-4">
        {data.map((item, index) => (
          <div key={item.name} className="flex items-center space-x-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: item.color || colors[index % colors.length] }}
            />
            <span className="text-sm text-gray-700">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
