'use client';

import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, ResponsiveContainer, Tooltip } from 'recharts';
import { FactorScores, FACTOR_LABELS } from '@/lib/types';
import { motion } from 'framer-motion';

interface FactorRadarChartProps {
  scores: FactorScores;
  competitorScores?: FactorScores;
  showLegend?: boolean;
}

export const FactorRadarChart = ({ scores, competitorScores, showLegend = true }: FactorRadarChartProps) => {
  // データを変換
  const data = Object.entries(scores).map(([key, value]) => {
    const factorKey = key as keyof FactorScores;
    return {
      factor: FACTOR_LABELS[factorKey],
      自店舗: value,
      ...(competitorScores && { 競合平均: competitorScores[factorKey] }),
    };
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
      className="w-full h-full"
    >
      <ResponsiveContainer width="100%" height="100%" minHeight={300}>
        <RadarChart data={data}>
          <PolarGrid stroke="#e4e4e7" strokeWidth={1} />
          <PolarAngleAxis
            dataKey="factor"
            tick={{ fill: '#52525b', fontSize: 12, fontWeight: 500 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: '#a1a1aa', fontSize: 10 }}
          />

          {/* 自店舗のスコア */}
          <Radar
            name="自店舗"
            dataKey="自店舗"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.6}
            strokeWidth={2}
          />

          {/* 競合平均のスコア */}
          {competitorScores && (
            <Radar
              name="競合平均"
              dataKey="競合平均"
              stroke="#f59e0b"
              fill="#f59e0b"
              fillOpacity={0.3}
              strokeWidth={2}
            />
          )}

          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #e4e4e7',
              borderRadius: '8px',
              padding: '8px 12px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            }}
            labelStyle={{
              color: '#18181b',
              fontWeight: 600,
              marginBottom: '4px',
            }}
            itemStyle={{
              color: '#52525b',
              fontSize: '12px',
            }}
          />

          {showLegend && (
            <Legend
              wrapperStyle={{
                paddingTop: '20px',
              }}
              iconType="circle"
            />
          )}
        </RadarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};
