// components/KpiRow.tsx - KPI card row component

'use client';

import { Badge } from './ui';
import { KpiData } from '@/lib/types';

interface KpiCardProps {
  data: KpiData;
  className?: string;
}

const KpiCard = ({ data, className = '' }: KpiCardProps) => {
  const getTrendIcon = (trend?: 'up' | 'down' | 'neutral') => {
    if (trend === 'up') return '↑';
    if (trend === 'down') return '↓';
    return '±';
  };

  const getTrendVariant = (trend?: 'up' | 'down' | 'neutral') => {
    if (trend === 'up') return 'positive';
    if (trend === 'down') return 'negative';
    return 'neutral';
  };

  return (
    <div className={`bg-white border border-zinc-200 rounded-xl p-6 transition-shadow duration-200 hover:shadow-md ${className}`}>
      <div className="text-sm font-medium text-zinc-500 mb-2">
        {data.label}
      </div>
      <div className="text-4xl font-bold text-zinc-900 mb-2 leading-none">
        {data.value}
      </div>
      {data.change !== undefined && data.trend && (
        <Badge variant={getTrendVariant(data.trend)}>
          {getTrendIcon(data.trend)} {Math.abs(data.change)}{typeof data.change === 'number' && data.label.includes('率') ? '%' : 'pt'} vs 前期間
        </Badge>
      )}
    </div>
  );
};

interface KpiRowProps {
  kpis: KpiData[];
  className?: string;
}

export const KpiRow = ({ kpis, className = '' }: KpiRowProps) => {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}>
      {kpis.map((kpi, index) => (
        <KpiCard key={index} data={kpi} />
      ))}
    </div>
  );
};
