// components/StatsSection.tsx
import React from 'react';
import { StatCard } from './StatCard';

const stats = [
  { value: '50+', label: '分析店舗数' },
  { value: '95%', label: '精度' },
  { value: '3分', label: '平均分析時間' },
];

export function StatsSection() {
  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-12">
          {stats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>
      </div>
    </section>
  );
}
