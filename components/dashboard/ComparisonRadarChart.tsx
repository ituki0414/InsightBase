// components/dashboard/ComparisonRadarChart.tsx - Multi-store Radar Chart Comparison

'use client';

import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, ResponsiveContainer } from 'recharts';
import { FACTOR_LABELS } from '@/lib/types';

interface StoreScores {
  name: string;
  scores: {
    food_quality: number;
    service: number;
    ambiance: number;
    value: number;
    cleanliness: number;
    location: number;
  };
  color: string;
}

interface ComparisonRadarChartProps {
  stores: StoreScores[];
}

const COLORS = [
  '#3b82f6', // blue-500
  '#ef4444', // red-500
  '#10b981', // green-500
  '#f59e0b', // amber-500
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
];

export function ComparisonRadarChart({ stores }: ComparisonRadarChartProps) {
  // Transform data for radar chart
  const chartData = Object.keys(FACTOR_LABELS).map((factorKey) => {
    const dataPoint: any = {
      factor: FACTOR_LABELS[factorKey as keyof typeof FACTOR_LABELS],
    };

    stores.forEach((store, index) => {
      dataPoint[store.name] = store.scores[factorKey as keyof typeof store.scores] || 0;
    });

    return dataPoint;
  });

  return (
    <div className="w-full h-full min-h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={chartData}>
          <PolarGrid stroke="#e4e4e7" />
          <PolarAngleAxis
            dataKey="factor"
            tick={{ fill: '#71717a', fontSize: 12 }}
            stroke="#d4d4d8"
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 5]}
            tick={{ fill: '#a1a1aa', fontSize: 11 }}
            stroke="#e4e4e7"
          />

          {stores.map((store, index) => (
            <Radar
              key={store.name}
              name={store.name}
              dataKey={store.name}
              stroke={store.color || COLORS[index % COLORS.length]}
              fill={store.color || COLORS[index % COLORS.length]}
              fillOpacity={0.2}
              strokeWidth={2}
            />
          ))}

          <Legend
            wrapperStyle={{
              paddingTop: '20px',
              fontSize: '13px',
            }}
            iconType="circle"
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
