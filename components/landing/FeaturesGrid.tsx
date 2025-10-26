'use client';

import { motion, Variants } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  BarChart3,
  Map,
  FileText,
  MapPin,
  Shield,
  Bell,
} from 'lucide-react';

const features = [
  {
    icon: BarChart3,
    title: '6項目でレビューを自動分析',
    description: '味/接客/雰囲気/清潔/コスパ/速度の6つの評価軸でレビューを自動分類。弱点を一目で把握。',
  },
  {
    icon: Map,
    title: '地図ヒートマップ',
    description: '評価項目ごとに色分けされた地図表示。競合店舗との比較が視覚的に可能。',
  },
  {
    icon: FileText,
    title: '競合比較PDF出力',
    description: 'CI帯・トレンド含む詳細レポートをPDF化。経営会議や稟議に最適。',
  },
  {
    icon: MapPin,
    title: '立地Lightスコア',
    description: 'レビュー密度/空白度から立地ポテンシャルを算出。出店判断を支援。',
  },
  {
    icon: Shield,
    title: '信頼度つきスコア',
    description: 'ベイズ補正×Wilson区間で少レビュー店舗も安定評価。過大評価を防止。',
  },
  {
    icon: Bell,
    title: 'Slack自動通知',
    description: '週次トレンド・異常値検知を自動配信。PDCAサイクルを高速化。',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
    },
  },
};

export const FeaturesGrid = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="features" className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 mb-4">
            主な機能
          </h2>
          <p className="text-lg text-zinc-600 max-w-2xl mx-auto">
            レビュー分析から地図可視化、自動レポート配信まで。
            <br className="hidden sm:block" />
            店舗運営に必要な機能をオールインワンで提供。
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                whileHover={{
                  y: -4,
                  transition: { duration: 0.3, ease: 'easeOut' },
                }}
                className="group"
              >
                <div className="h-full bg-white border border-zinc-200 rounded-xl p-6 hover:border-blue-200 hover:shadow-md transition-all duration-300">
                  {/* Icon */}
                  <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors duration-300">
                    <Icon className="w-6 h-6 text-blue-500" />
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold text-zinc-900 mb-2">
                    {feature.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* CTA Link */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-12"
        >
          <a
            href="#all-features"
            className="inline-flex items-center gap-2 text-blue-500 font-semibold hover:text-blue-600 transition-colors duration-200"
          >
            すべての機能を見る
            <span className="group-hover:translate-x-1 transition-transform duration-200">
              →
            </span>
          </a>
        </motion.div>
      </div>
    </section>
  );
};
