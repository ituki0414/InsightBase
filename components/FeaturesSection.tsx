// components/FeaturesSection.tsx
import React from 'react';
import { FeatureCard } from './FeatureCard';

const features = [
  {
    icon: '📊',
    title: '6因子スコアリング',
    description: '味・サービス・雰囲気・清潔さ・コスパ・立地の6つの観点から100点満点で評価',
    color: 'blue' as const,
  },
  {
    icon: '💡',
    title: '具体的な改善提案',
    description: 'AIが実行可能なアクションプランを自動生成。すぐに実践できる提案を提供',
    color: 'purple' as const,
  },
  {
    icon: '🗺️',
    title: '競合比較分析',
    description: '近隣の競合店舗と比較し、差別化ポイントと改善機会を明確化',
    color: 'green' as const,
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="apple-subtitle text-gray-900 mb-4">なぜReviewAIなのか</h2>
          <p className="apple-body max-w-2xl mx-auto">
            従来の手作業では見落としがちな重要なインサイトを、AIが自動で抽出します
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
      </div>
    </section>
  );
}
