'use client';

import { useState } from 'react';
import { Star, TrendingUp, TrendingDown, Users, MessageSquare, MapPin, Clock, ChevronRight } from 'lucide-react';

interface AnalysisData {
  store_id: string;
  store_name: string;
  address: string;
  overall_score: number;
  factors: {
    accessibility: number;
    atmosphere: number;
    service: number;
    food_quality: number;
    value: number;
    cleanliness: number;
  };
  review_count: number;
  average_rating: number;
  sentiment_analysis: {
    positive: number;
    neutral: number;
    negative: number;
  };
  key_insights: string[];
  recommendations: string[];
  last_updated: string;
}

interface AnalysisCardProps {
  data: AnalysisData;
  onViewDetails?: () => void;
  className?: string;
}

export function AnalysisCard({ data, onViewDetails, className = '' }: AnalysisCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600 bg-green-50';
    if (score >= 6) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 7) return <TrendingUp className="h-4 w-4" />;
    return <TrendingDown className="h-4 w-4" />;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-200 hover:shadow-md ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {data.store_name}
            </h3>
            <div className="flex items-center text-sm text-gray-500 mb-3">
              <MapPin className="h-4 w-4 mr-1" />
              <span className="truncate">{data.address}</span>
            </div>
            
            {/* Overall Score */}
            <div className="flex items-center space-x-4">
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(data.overall_score)}`}>
                {getScoreIcon(data.overall_score)}
                <span className="ml-1">総合スコア: {data.overall_score.toFixed(1)}</span>
              </div>
              
              <div className="flex items-center text-sm text-gray-500">
                <Star className="h-4 w-4 text-yellow-400 mr-1" />
                <span>{data.average_rating.toFixed(1)}</span>
                <span className="ml-1">({data.review_count}件)</span>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="ml-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ChevronRight className={`h-5 w-5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
          </button>
        </div>
      </div>

      {/* Factor Scores */}
      <div className="p-6">
        <div className="grid grid-cols-2 gap-4 mb-4">
          {Object.entries(data.factors).map(([factor, score]) => (
            <div key={factor} className="flex items-center justify-between">
              <span className="text-sm text-gray-600 capitalize">
                {factor === 'accessibility' ? 'アクセシビリティ' :
                 factor === 'atmosphere' ? '雰囲気' :
                 factor === 'service' ? 'サービス' :
                 factor === 'food_quality' ? '料理の質' :
                 factor === 'value' ? 'コスパ' :
                 factor === 'cleanliness' ? '清潔さ' : factor}
              </span>
              <div className="flex items-center space-x-2">
                <div className="w-16 bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${score >= 7 ? 'bg-green-500' : score >= 5 ? 'bg-yellow-500' : 'bg-red-500'}`}
                    style={{ width: `${(score / 10) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-700 w-8">
                  {score.toFixed(1)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Sentiment Analysis */}
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">レビュー感情分析</h4>
          <div className="flex space-x-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <span className="text-sm text-gray-600">ポジティブ: {data.sentiment_analysis.positive}%</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-gray-400 rounded-full mr-2"></div>
              <span className="text-sm text-gray-600">ニュートラル: {data.sentiment_analysis.neutral}%</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
              <span className="text-sm text-gray-600">ネガティブ: {data.sentiment_analysis.negative}%</span>
            </div>
          </div>
        </div>

        {/* Expanded Content */}
        {isExpanded && (
          <div className="space-y-4 pt-4 border-t border-gray-100">
            {/* Key Insights */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">主要な洞察</h4>
              <ul className="space-y-1">
                {data.key_insights.map((insight, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                    {insight}
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommendations */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">改善提案</h4>
              <ul className="space-y-1">
                {data.recommendations.map((recommendation, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                    {recommendation}
                  </li>
                ))}
              </ul>
            </div>

            {/* Last Updated */}
            <div className="flex items-center text-xs text-gray-400">
              <Clock className="h-3 w-3 mr-1" />
              最終更新: {formatDate(data.last_updated)}
            </div>
          </div>
        )}
      </div>

      {/* Action Button */}
      {onViewDetails && (
        <div className="px-6 pb-6">
          <button
            onClick={onViewDetails}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
          >
            詳細分析を見る
          </button>
        </div>
      )}
    </div>
  );
}
