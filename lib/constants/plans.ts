/**
 * Subscription Plans Configuration
 */

export type PlanId = 'free' | 'light' | 'pro' | 'enterprise';

export interface PlanFeature {
  name: string;
  included: boolean | string | number;
  tooltip?: string;
}

export interface Plan {
  id: PlanId;
  name: string;
  price: number;
  priceLabel: string;
  description: string;
  maxStores: number;
  maxMembers: number;
  features: {
    // 分析機能
    competitorAnalysis: number | 'unlimited';
    reviewAnalysis: number | 'unlimited';
    timeseriesAnalysis: number | 'unlimited' | null;
    improvementSuggestions: number | 'unlimited' | null;
    positioningMap: boolean | 'standard' | 'advanced' | 'premium';

    // データ管理
    historyDays: number | 'unlimited';
    export: boolean | 'basic' | 'advanced' | 'custom';

    // 連携機能
    apiAccess: number | null;
    slackTeamsIntegration: boolean;
    webhook: boolean;

    // レポート
    autoReport: boolean | 'weekly' | 'daily';
    customDashboard: boolean;

    // サポート
    support: 'community' | 'email' | 'priority' | 'dedicated';
    sla: boolean;
    onboarding: boolean | 'docs' | 'dedicated';

    // その他
    whiteLabel: boolean;
    customDevelopment: boolean;
  };
  highlights: string[];
  cta: string;
  popular?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    priceLabel: '¥0',
    description: 'お試しで使いたい方向け',
    maxStores: 1,
    maxMembers: 1,
    features: {
      competitorAnalysis: 3,
      reviewAnalysis: 5,
      timeseriesAnalysis: null,
      improvementSuggestions: null,
      positioningMap: false,
      historyDays: 7,
      export: false,
      apiAccess: null,
      slackTeamsIntegration: false,
      webhook: false,
      autoReport: false,
      customDashboard: false,
      support: 'community',
      sla: false,
      onboarding: false,
      whiteLabel: false,
      customDevelopment: false,
    },
    highlights: [
      '店舗検索: 無制限',
      '競合分析: 月3回',
      'レビュー分析: 月5回',
      '分析履歴: 7日間',
    ],
    cta: '無料で始める',
  },
  {
    id: 'light',
    name: 'Light',
    price: 4980,
    priceLabel: '¥4,980〜',
    description: '個人店舗・小規模チェーン向け',
    maxStores: 3,
    maxMembers: 1,
    features: {
      competitorAnalysis: 30,
      reviewAnalysis: 50,
      timeseriesAnalysis: 15,
      improvementSuggestions: 15,
      positioningMap: 'standard',
      historyDays: 30,
      export: 'basic',
      apiAccess: null,
      slackTeamsIntegration: false,
      webhook: false,
      autoReport: false,
      customDashboard: false,
      support: 'email',
      sla: false,
      onboarding: false,
      whiteLabel: false,
      customDevelopment: false,
    },
    highlights: [
      '最大3店舗管理',
      '競合分析: 月30回',
      'レビュー分析: 月50回',
      'PDF/CSVエクスポート',
      '1店舗あたり¥1,660',
    ],
    cta: '14日間無料で試す',
    popular: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 19800,
    priceLabel: '¥19,800〜',
    description: '中規模チェーン・マーケティング担当者向け',
    maxStores: 15,
    maxMembers: 5,
    features: {
      competitorAnalysis: 100,
      reviewAnalysis: 150,
      timeseriesAnalysis: 50,
      improvementSuggestions: 50,
      positioningMap: 'advanced',
      historyDays: 90,
      export: 'advanced',
      apiAccess: 10000,
      slackTeamsIntegration: true,
      webhook: false,
      autoReport: 'weekly',
      customDashboard: false,
      support: 'priority',
      sla: false,
      onboarding: 'docs',
      whiteLabel: false,
      customDevelopment: false,
    },
    highlights: [
      '最大15店舗管理',
      '競合分析: 月100回',
      'API連携: 10,000 req/月',
      'チーム5名まで',
      '週次レポート自動配信',
      '1店舗あたり¥1,320',
    ],
    cta: '14日間無料で試す',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 0,
    priceLabel: 'お見積り',
    description: '大規模チェーン・代理店向け',
    maxStores: 999,
    maxMembers: 999,
    features: {
      competitorAnalysis: 'unlimited',
      reviewAnalysis: 'unlimited',
      timeseriesAnalysis: 'unlimited',
      improvementSuggestions: 'unlimited',
      positioningMap: 'premium',
      historyDays: 'unlimited',
      export: 'custom',
      apiAccess: 100000,
      slackTeamsIntegration: true,
      webhook: true,
      autoReport: 'daily',
      customDashboard: true,
      support: 'dedicated',
      sla: true,
      onboarding: 'dedicated',
      whiteLabel: true,
      customDevelopment: true,
    },
    highlights: [
      '無制限の店舗管理',
      'すべての機能: 無制限',
      'API連携: 100,000 req/月',
      '専任カスタマーサクセス',
      'SLA保証 (99.9%)',
      'ホワイトラベル対応',
    ],
    cta: 'お問い合わせ',
  },
];

export const PLAN_FEATURES_COMPARISON = [
  {
    category: '基本情報',
    features: [
      { name: '月額料金', key: 'price' },
      { name: '店舗数', key: 'maxStores' },
      { name: 'メンバー数', key: 'maxMembers' },
    ],
  },
  {
    category: '分析機能',
    features: [
      { name: '競合分析', key: 'competitorAnalysis' },
      { name: 'レビュー分析', key: 'reviewAnalysis' },
      { name: '時系列分析', key: 'timeseriesAnalysis' },
      { name: '改善提案', key: 'improvementSuggestions' },
      { name: 'ポジショニングマップ', key: 'positioningMap' },
    ],
  },
  {
    category: 'データ管理',
    features: [
      { name: '分析履歴', key: 'historyDays' },
      { name: 'エクスポート', key: 'export' },
    ],
  },
  {
    category: '連携機能',
    features: [
      { name: 'API連携', key: 'apiAccess' },
      { name: 'Slack/Teams', key: 'slackTeamsIntegration' },
      { name: 'Webhook', key: 'webhook' },
    ],
  },
  {
    category: 'レポート',
    features: [
      { name: '自動レポート', key: 'autoReport' },
      { name: 'カスタムダッシュボード', key: 'customDashboard' },
    ],
  },
  {
    category: 'サポート',
    features: [
      { name: 'サポート種類', key: 'support' },
      { name: 'SLA保証', key: 'sla' },
      { name: 'オンボーディング', key: 'onboarding' },
    ],
  },
  {
    category: 'その他',
    features: [
      { name: 'ホワイトラベル', key: 'whiteLabel' },
      { name: 'カスタム開発', key: 'customDevelopment' },
    ],
  },
];

export function getPlanById(planId: PlanId): Plan | undefined {
  return PLANS.find((plan) => plan.id === planId);
}

export function formatFeatureValue(value: any): string {
  if (value === null || value === false) return '❌';
  if (value === true) return '✅';
  if (value === 'unlimited' || value === 999) return '無制限';
  if (typeof value === 'number') {
    if (value === 0) return '¥0';
    if (value >= 1000) return value.toLocaleString() + ' req';
    return value + '回';
  }
  if (value === 'standard') return '標準';
  if (value === 'advanced') return '高精度';
  if (value === 'premium') return '最高精度';
  if (value === 'basic') return '基本';
  if (value === 'custom') return '完全カスタム';
  if (value === 'community') return 'コミュニティ';
  if (value === 'email') return 'メール';
  if (value === 'priority') return '優先';
  if (value === 'dedicated') return '専任担当';
  if (value === 'weekly') return '週次';
  if (value === 'daily') return '日次';
  if (value === 'docs') return 'ドキュメント';
  return String(value);
}
