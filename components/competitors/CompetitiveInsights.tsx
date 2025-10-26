// components/competitors/CompetitiveInsights.tsx - Competitive Analysis Insights Display

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Target, TrendingUp, AlertTriangle, Lightbulb,
  Trophy, Zap, ChevronDown, ChevronUp, Award, Flag
} from 'lucide-react';

interface CompetitiveAdvantage {
  factor: string;
  description: string;
  strength_level: 'high' | 'medium' | 'low';
}

interface CompetitiveGap {
  factor: string;
  gap_description: string;
  priority: 'high' | 'medium' | 'low';
  catch_up_difficulty: 'easy' | 'medium' | 'hard';
}

interface DifferentiationOpportunity {
  opportunity: string;
  description: string;
  feasibility: 'high' | 'medium' | 'low';
  expected_impact: string;
}

interface CompetitorThreat {
  competitor_name: string;
  threat_description: string;
  severity: 'high' | 'medium' | 'low';
}

interface StrategicRecommendation {
  priority: number;
  recommendation: string;
  rationale: string;
  expected_outcome: string;
  timeframe: 'short' | 'medium' | 'long';
}

interface InsightsData {
  competitive_position: {
    overall_ranking: string;
    market_position: string;
    positioning_statement: string;
  };
  competitive_advantages: CompetitiveAdvantage[];
  competitive_gaps: CompetitiveGap[];
  differentiation_opportunities: DifferentiationOpportunity[];
  competitor_threats: CompetitorThreat[];
  strategic_recommendations: StrategicRecommendation[];
  benchmarking_insights: {
    best_in_class_factors: string[];
    areas_for_improvement: string[];
    quick_wins: string[];
  };
}

interface CompetitiveInsightsProps {
  baseStore: any;
  competitors: any[];
}

export function CompetitiveInsights({ baseStore, competitors }: CompetitiveInsightsProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [insights, setInsights] = useState<InsightsData | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['position']));

  const generateInsights = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/competitors/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base_store: {
            place_id: baseStore.place_id,
            name: baseStore.place.name,
            rating: baseStore.place.rating,
            ratings_total: baseStore.place.ratings_total,
            scores: baseStore.analysis.scores,
            strengths: baseStore.analysis.strengths,
            weaknesses: baseStore.analysis.weaknesses,
          },
          competitors: competitors.map(comp => ({
            place_id: comp.place_id,
            name: comp.place.name,
            rating: comp.place.rating,
            ratings_total: comp.place.ratings_total,
            scores: comp.analysis.scores,
            strengths: comp.analysis.strengths,
            weaknesses: comp.analysis.weaknesses,
          })),
        }),
      });

      const data = await response.json();
      if (data.success) {
        setInsights(data.insights);
        setExpandedSections(new Set(['position', 'advantages', 'recommendations']));
      }
    } catch (error) {
      console.error('Failed to generate insights:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(section)) {
        newSet.delete(section);
      } else {
        newSet.add(section);
      }
      return newSet;
    });
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-green-100 text-green-700 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-zinc-100 text-zinc-700 border-zinc-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-zinc-100 text-zinc-700 border-zinc-200';
    }
  };

  const getTimeframeLabel = (timeframe: string) => {
    switch (timeframe) {
      case 'short': return '短期（1-3ヶ月）';
      case 'medium': return '中期（3-6ヶ月）';
      case 'long': return '長期（6ヶ月以上）';
      default: return timeframe;
    }
  };

  if (!insights) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
        <Sparkles className="w-8 h-8 text-blue-600 mx-auto mb-3" />
        <h3 className="text-sm font-semibold text-gray-900 mb-1.5">AI競合分析インサイト</h3>
        <p className="text-xs text-gray-600 mb-4">
          競合店舗との詳細な比較分析と戦略的提言をAIが生成します
        </p>
        <button
          onClick={generateInsights}
          disabled={isLoading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? '分析中...' : 'インサイトを生成'}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Competitive Position */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSection('position')}
          className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-semibold text-gray-900">競合ポジション</h3>
          </div>
          {expandedSections.has('position') ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>
        <AnimatePresence>
          {expandedSections.has('position') && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="border-t border-gray-200 p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-amber-50 border border-amber-200 rounded-md p-3">
                  <div className="text-xs text-amber-700 font-medium mb-1">順位</div>
                  <div className="text-xl font-bold text-amber-900">{insights.competitive_position.overall_ranking}</div>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                  <div className="text-xs text-blue-700 font-medium mb-1">市場ポジション</div>
                  <div className="text-base font-semibold text-blue-900">{insights.competitive_position.market_position}</div>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-md p-3 md:col-span-1">
                  <div className="text-xs text-gray-700 font-medium mb-1">戦略</div>
                  <div className="text-xs text-gray-800">{insights.competitive_position.positioning_statement}</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Competitive Advantages */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <button onClick={() => toggleSection('advantages')} className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-green-600" />
            <h3 className="text-sm font-semibold text-gray-900">競合優位性</h3>
            <span className="text-xs text-gray-500">({insights.competitive_advantages.length})</span>
          </div>
          {expandedSections.has('advantages') ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>
        <AnimatePresence>
          {expandedSections.has('advantages') && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="border-t border-gray-200 p-4 space-y-2">
              {insights.competitive_advantages.map((adv, index) => (
                <div key={index} className="flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-md">
                  <div className={`px-2 py-0.5 rounded text-xs font-semibold border ${getLevelColor(adv.strength_level)}`}>
                    {adv.strength_level === 'high' ? '強' : adv.strength_level === 'medium' ? '中' : '弱'}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-green-900 text-xs mb-0.5">{adv.factor}</h4>
                    <p className="text-xs text-green-800">{adv.description}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Strategic Recommendations */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <button onClick={() => toggleSection('recommendations')} className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-semibold text-gray-900">戦略的推奨事項</h3>
            <span className="text-xs text-gray-500">({insights.strategic_recommendations.length})</span>
          </div>
          {expandedSections.has('recommendations') ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>
        <AnimatePresence>
          {expandedSections.has('recommendations') && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="border-t border-gray-200 p-4 space-y-2">
              {insights.strategic_recommendations.sort((a, b) => a.priority - b.priority).map((rec, index) => (
                <div key={index} className="border border-blue-200 rounded-md p-3 bg-blue-50">
                  <div className="flex items-start gap-2">
                    <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                      {rec.priority}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 mb-1">
                        <h4 className="font-semibold text-blue-900 text-xs">{rec.recommendation}</h4>
                        <span className="px-1.5 py-0.5 bg-blue-200 text-blue-800 text-xs rounded">
                          {getTimeframeLabel(rec.timeframe)}
                        </span>
                      </div>
                      <p className="text-xs text-blue-800 mb-1.5">{rec.rationale}</p>
                      <div className="bg-white border border-blue-200 rounded p-2 text-xs">
                        <strong className="text-blue-900">期待される結果:</strong>
                        <p className="text-blue-800 mt-0.5">{rec.expected_outcome}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Quick Wins */}
      {insights.benchmarking_insights.quick_wins.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-green-600" />
            <h3 className="text-sm font-semibold text-green-900">すぐに取り組める改善項目</h3>
          </div>
          <ul className="space-y-1.5">
            {insights.benchmarking_insights.quick_wins.map((win, index) => (
              <li key={index} className="flex items-start gap-2 text-xs text-green-800">
                <span className="text-green-600 mt-0.5 flex-shrink-0">✓</span>
                <span>{win}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}
    </div>
  );
}
