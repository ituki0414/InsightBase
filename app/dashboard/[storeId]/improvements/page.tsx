// app/dashboard/[storeId]/improvements/page.tsx - Improvement Action Plan Page

'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Lightbulb,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  DollarSign,
  Target,
  Zap,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface ImprovementAction {
  title: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  issue: string;
  action_plan: string;
  expected_impact: string;
  implementation_difficulty: 'easy' | 'medium' | 'hard';
  estimated_cost: 'low' | 'medium' | 'high';
  estimated_timeframe: string;
  kpi: string;
}

interface ImprovementData {
  improvement_actions: ImprovementAction[];
  quick_wins: string[];
  strategic_recommendations: string;
  priority_matrix: {
    urgent_important: string[];
    important_not_urgent: string[];
    urgent_not_important: string[];
  };
}

export default function ImprovementsPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;

  const [isLoading, setIsLoading] = useState(true);
  const [storeName, setStoreName] = useState('');
  const [improvements, setImprovements] = useState<ImprovementData | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    const loadImprovements = async () => {
      try {
        const decodedPlaceId = decodeURIComponent(storeId);

        // 分析データを取得（place情報も含まれている）
        const analysisDataKey = `analysis_${decodedPlaceId}`;
        const analysisData = localStorage.getItem(analysisDataKey);

        if (!analysisData) {
          alert('店舗データが見つかりません。再度検索ページから店舗を分析してください。');
          router.push('/search');
          return;
        }

        const data = JSON.parse(analysisData);
        const place = data.place;
        const analysis = data.analysis;

        console.log('📊 Loaded improvement data:', { place, analysis });

        setStoreName(place.name);

        // 改善提案APIを呼び出し
        const response = await fetch('/api/analyze/improvements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            reviews: place.reviews,
            store_name: place.name,
            analysis: analysis.analysis,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to generate improvements');
        }

        const result = await response.json();
        setImprovements(result.improvements);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load improvements:', error);
        alert('改善提案の生成に失敗しました。');
        setIsLoading(false);
      }
    };

    loadImprovements();
  }, [storeId, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="text-zinc-600">改善施策を生成中...</p>
        </div>
      </div>
    );
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'medium':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-red-600" />;
    }
  };

  const getCostIcon = (cost: string) => {
    const count = cost === 'low' ? 1 : cost === 'medium' ? 2 : 3;
    return (
      <div className="flex gap-0.5">
        {[...Array(3)].map((_, i) => (
          <DollarSign
            key={i}
            className={`w-3 h-3 ${i < count ? 'text-zinc-900' : 'text-zinc-300'}`}
          />
        ))}
      </div>
    );
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'service':
        return '👥';
      case 'quality':
        return '⭐';
      case 'atmosphere':
        return '🏠';
      case 'cleanliness':
        return '✨';
      case 'value':
        return '💰';
      default:
        return '⚙️';
    }
  };

  const filteredActions = improvements?.improvement_actions.filter(
    (action) => selectedCategory === 'all' || action.category === selectedCategory
  );

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <div className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link
            href={`/dashboard/${encodeURIComponent(storeId)}`}
            className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            ダッシュボードに戻る
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                <Lightbulb className="w-6 h-6 text-yellow-500" />
                {storeName}
              </h1>
              <p className="text-sm text-zinc-600 mt-1">AI生成 改善施策提案</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Wins */}
        {improvements?.quick_wins && (
          <section className="mb-8">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-green-600" />
                <h2 className="text-lg font-bold text-zinc-900">クイックウィン（すぐ実行できる改善策）</h2>
              </div>
              <ul className="space-y-2">
                {improvements.quick_wins.map((win, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-zinc-700">{win}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Priority Matrix */}
        {improvements?.priority_matrix && (
          <section className="mb-8">
            <h2 className="text-lg font-bold text-zinc-900 mb-4">優先度マトリックス</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Urgent & Important */}
              <div className="bg-white border-2 border-red-200 rounded-xl p-5">
                <h3 className="text-sm font-bold text-red-800 mb-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  緊急 & 重要
                </h3>
                <ul className="space-y-2">
                  {improvements.priority_matrix.urgent_important.map((item, index) => (
                    <li key={index} className="text-xs text-zinc-700 flex items-start gap-2">
                      <span className="text-red-600 flex-shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Important but Not Urgent */}
              <div className="bg-white border-2 border-blue-200 rounded-xl p-5">
                <h3 className="text-sm font-bold text-blue-800 mb-3 flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  重要（計画的に）
                </h3>
                <ul className="space-y-2">
                  {improvements.priority_matrix.important_not_urgent.map((item, index) => (
                    <li key={index} className="text-xs text-zinc-700 flex items-start gap-2">
                      <span className="text-blue-600 flex-shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Urgent but Not Important */}
              <div className="bg-white border-2 border-yellow-200 rounded-xl p-5">
                <h3 className="text-sm font-bold text-yellow-800 mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  緊急（効率化）
                </h3>
                <ul className="space-y-2">
                  {improvements.priority_matrix.urgent_not_important.map((item, index) => (
                    <li key={index} className="text-xs text-zinc-700 flex items-start gap-2">
                      <span className="text-yellow-600 flex-shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* Category Filter */}
        <section className="mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
              }`}
            >
              全て
            </button>
            {['service', 'quality', 'atmosphere', 'cleanliness', 'value', 'operations'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
                }`}
              >
                {getCategoryIcon(cat)}{' '}
                {cat === 'service'
                  ? 'サービス'
                  : cat === 'quality'
                  ? '品質'
                  : cat === 'atmosphere'
                  ? '雰囲気'
                  : cat === 'cleanliness'
                  ? '清潔さ'
                  : cat === 'value'
                  ? 'コスパ'
                  : '運営'}
              </button>
            ))}
          </div>
        </section>

        {/* Improvement Actions */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-zinc-900 mb-4">詳細な改善施策</h2>
          <div className="space-y-6">
            {filteredActions?.map((action, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white border border-zinc-200 rounded-xl p-6"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{getCategoryIcon(action.category)}</span>
                      <h3 className="text-lg font-bold text-zinc-900">{action.title}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPriorityColor(
                          action.priority
                        )}`}
                      >
                        {action.priority === 'high' ? '高優先度' : action.priority === 'medium' ? '中優先度' : '低優先度'}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-600">{action.issue}</p>
                  </div>
                </div>

                {/* Metrics */}
                <div className="flex items-center gap-4 mb-4 pb-4 border-b border-zinc-200">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-600">
                    {getDifficultyIcon(action.implementation_difficulty)}
                    <span>
                      {action.implementation_difficulty === 'easy'
                        ? '実装容易'
                        : action.implementation_difficulty === 'medium'
                        ? '中程度'
                        : '実装困難'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-zinc-600">
                    {getCostIcon(action.estimated_cost)}
                    <span>コスト</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-zinc-600">
                    <Clock className="w-4 h-4" />
                    <span>{action.estimated_timeframe}</span>
                  </div>
                </div>

                {/* Action Plan */}
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-zinc-900 mb-2">実行計画</h4>
                  <div className="bg-zinc-50 rounded-lg p-4">
                    <p className="text-sm text-zinc-700 whitespace-pre-wrap">{action.action_plan}</p>
                  </div>
                </div>

                {/* Expected Impact & KPI */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-900 mb-2 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      期待される効果
                    </h4>
                    <p className="text-sm text-zinc-700">{action.expected_impact}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-900 mb-2 flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-blue-600" />
                      測定指標（KPI）
                    </h4>
                    <p className="text-sm text-zinc-700">{action.kpi}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Strategic Recommendations */}
        {improvements?.strategic_recommendations && (
          <section>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-zinc-900 mb-3 flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600" />
                戦略的提言
              </h2>
              <p className="text-sm text-zinc-700 leading-relaxed">{improvements.strategic_recommendations}</p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
