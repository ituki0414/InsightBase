'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

type BillingPeriod = 'monthly' | 'yearly';

const pricingPlans = [
  {
    name: 'Free',
    price: {
      monthly: 0,
      yearly: 0,
    },
    description: 'お試しで使いたい方向け',
    features: [
      '1店舗まで',
      '競合分析: 月3回',
      'レビュー分析: 月5回',
      '分析履歴: 7日間',
      'コミュニティサポート',
    ],
    cta: '無料で始める',
    ctaVariant: 'secondary' as const,
    popular: false,
  },
  {
    name: 'Light',
    price: {
      monthly: 4980,
      yearly: 3984, // 20% off
    },
    description: '個人店舗・小規模チェーン向け',
    features: [
      '3店舗まで',
      '競合分析: 月30回',
      'レビュー分析: 月50回',
      '時系列分析: 月15回',
      '改善提案: 月15回',
      'PDF/CSVエクスポート',
      'メールサポート',
    ],
    cta: '14日間無料で試す',
    ctaVariant: 'primary' as const,
    popular: true,
  },
  {
    name: 'Pro',
    price: {
      monthly: 19800,
      yearly: 15840, // 20% off
    },
    description: '中規模チェーン・マーケティング担当者向け',
    features: [
      '15店舗まで',
      '競合分析: 月100回',
      'レビュー分析: 月150回',
      'API連携: 10,000 req/月',
      'チーム5名まで',
      '週次レポート自動配信',
      '優先サポート',
    ],
    cta: '14日間無料で試す',
    ctaVariant: 'secondary' as const,
    popular: false,
  },
  {
    name: 'Enterprise',
    price: {
      monthly: 0,
      yearly: 0,
    },
    priceLabel: 'お見積り',
    description: '大規模チェーン・代理店向け',
    features: [
      '無制限の店舗管理',
      'すべての機能: 無制限',
      'API連携: 100,000 req/月',
      '専任カスタマーサクセス',
      'SLA保証 (99.9%)',
      'ホワイトラベル対応',
    ],
    cta: 'お問い合わせ',
    ctaVariant: 'secondary' as const,
    popular: false,
  },
];

export const PricingSection = () => {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>('monthly');

  return (
    <section id="pricing" className="py-16 md:py-24 bg-zinc-50">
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
            料金プラン
          </h2>
          <p className="text-lg text-zinc-600 max-w-2xl mx-auto mb-8">
            店舗数や利用頻度に応じて選べるプラン。
            <br className="hidden sm:block" />
            年払いなら20%オフでさらにお得に。
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center bg-white border border-zinc-200 rounded-lg p-1">
            <button
              onClick={() => setBillingPeriod('monthly')}
              className={`px-6 py-2 text-sm font-semibold rounded-md transition-all duration-200 ${
                billingPeriod === 'monthly'
                  ? 'bg-blue-500 text-white'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              月払い
            </button>
            <button
              onClick={() => setBillingPeriod('yearly')}
              className={`px-6 py-2 text-sm font-semibold rounded-md transition-all duration-200 relative ${
                billingPeriod === 'yearly'
                  ? 'bg-blue-500 text-white'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              年払い
              <span className="absolute -top-2 -right-2 px-1.5 py-0.5 bg-green-500 text-white text-xs font-bold rounded">
                20% OFF
              </span>
            </button>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {pricingPlans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{
                y: plan.popular ? -8 : -4,
                transition: { duration: 0.3, ease: 'easeOut' },
              }}
              className="relative"
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                  <span className="inline-flex items-center px-4 py-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-xs font-bold rounded-full shadow-md">
                    おすすめ
                  </span>
                </div>
              )}

              <div
                className={`h-full bg-white rounded-xl p-8 transition-all duration-300 ${
                  plan.popular
                    ? 'border-2 border-blue-500 shadow-lg'
                    : 'border border-zinc-200 hover:border-blue-200 hover:shadow-md'
                }`}
              >
                {/* Plan Name */}
                <h3 className="text-2xl font-bold text-zinc-900 mb-2">
                  {plan.name}
                </h3>

                {/* Description */}
                <p className="text-sm text-zinc-600 mb-6">
                  {plan.description}
                </p>

                {/* Price */}
                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-zinc-900">
                      {('priceLabel' in plan && plan.priceLabel) || `¥${plan.price[billingPeriod].toLocaleString()}`}
                    </span>
                    {plan.price.monthly > 0 && !('priceLabel' in plan) && (
                      <span className="text-zinc-600">/月</span>
                    )}
                  </div>
                  {billingPeriod === 'yearly' && plan.price.monthly > 0 && (
                    <p className="text-xs text-green-600 font-semibold mt-1">
                      年間 ¥{(plan.price.yearly * 12 - plan.price.monthly * 12).toLocaleString()} お得
                    </p>
                  )}
                </div>

                {/* CTA Button */}
                <motion.button
                  onClick={() => {
                    if (plan.cta === '問い合わせ') {
                      window.location.href = '#contact';
                    } else {
                      window.location.href = '#signup';
                    }
                  }}
                  className={`w-full py-3 px-6 text-sm font-semibold rounded-lg transition-all duration-200 mb-6 ${
                    plan.ctaVariant === 'primary'
                      ? 'bg-blue-500 text-white hover:bg-blue-600 shadow-sm hover:shadow-md'
                      : 'bg-white text-blue-500 border border-blue-500 hover:bg-blue-50'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {plan.cta}
                </motion.button>

                {/* Features List */}
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm text-zinc-700"
                    >
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Additional Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-12"
        >
          <p className="text-sm text-zinc-600">
            Light・Proプランは14日間の無料トライアル付き（クレジットカード登録が必要です）
          </p>
        </motion.div>
      </div>
    </section>
  );
};
