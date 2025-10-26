'use client';

import { useState, useEffect } from 'react';
import { MapSearch } from './MapSearch';
import { AnalysisCard } from './AnalysisCard';
import { RadarChartComponent } from './RadarChart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, Users, Star, MessageSquare, Clock, Filter, Search } from 'lucide-react';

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

interface DashboardProps {
  className?: string;
}

export function Dashboard({ className = '' }: DashboardProps) {
  const [selectedStore, setSelectedStore] = useState<AnalysisData | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisData[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'trends' | 'comparison'>('overview');

  // サンプルデータ（実際のAPIから取得するデータ）
  const sampleTrendData = [
    { month: '1月', reviews: 45, rating: 4.2 },
    { month: '2月', reviews: 52, rating: 4.3 },
    { month: '3月', reviews: 38, rating: 4.1 },
    { month: '4月', reviews: 61, rating: 4.4 },
    { month: '5月', reviews: 48, rating: 4.2 },
    { month: '6月', reviews: 55, rating: 4.5 }
  ];

  const handlePlaceSelect = async (place: any) => {
    setIsAnalyzing(true);
    
    try {
      // API呼び出しをシミュレート
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          place_id: place.place_id,
          user_id: 'current-user' // 実際の実装では認証されたユーザーIDを使用
        }),
      });

      if (response.ok) {
        const analysisData = await response.json();
        setSelectedStore(analysisData);
        setAnalysisHistory(prev => [analysisData, ...prev.slice(0, 4)]); // 最新5件を保持
      } else {
        console.error('Analysis failed');
      }
    } catch (error) {
      console.error('Error analyzing store:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleViewDetails = (storeId: string) => {
    // 詳細ページに遷移
    window.location.href = `/dashboard/${storeId}`;
  };

  return (
    <div className={`min-h-screen bg-gray-50 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">店舗分析ダッシュボード</h1>
          <p className="text-gray-600">AIを活用した店舗レビュー分析とインサイト</p>
        </div>

        {/* Search Section */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">店舗を検索・分析</h2>
            <MapSearch onPlaceSelect={handlePlaceSelect} />
            {isAnalyzing && (
              <div className="mt-4 flex items-center justify-center py-8">
                <div className="flex items-center space-x-3">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  <span className="text-gray-600">分析中...</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        {selectedStore ? (
          <div className="space-y-8">
            {/* Tabs */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'overview'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  概要
                </button>
                <button
                  onClick={() => setActiveTab('trends')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'trends'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  トレンド
                </button>
                <button
                  onClick={() => setActiveTab('comparison')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'comparison'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  比較
                </button>
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Analysis Card */}
                <div>
                  <AnalysisCard 
                    data={selectedStore} 
                    onViewDetails={() => handleViewDetails(selectedStore.store_id)}
                  />
                </div>

                {/* Radar Chart */}
                <div>
                  <RadarChartComponent data={selectedStore.factors} />
                </div>
              </div>
            )}

            {activeTab === 'trends' && (
              <div className="space-y-8">
                {/* Review Trends */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">レビュー推移</h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={sampleTrendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                        <XAxis dataKey="month" stroke="#6b7280" />
                        <YAxis stroke="#6b7280" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'white', 
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                          }} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="reviews" 
                          stroke="#3b82f6" 
                          strokeWidth={3}
                          dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Rating Trends */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">評価推移</h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={sampleTrendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                        <XAxis dataKey="month" stroke="#6b7280" />
                        <YAxis domain={[3.5, 5]} stroke="#6b7280" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'white', 
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                          }} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="rating" 
                          stroke="#10b981" 
                          strokeWidth={3}
                          dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'comparison' && (
              <div className="space-y-8">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">店舗比較</h3>
                  <p className="text-gray-500 mb-6">複数の店舗を比較して分析</p>
                  
                  {analysisHistory.length > 1 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {analysisHistory.slice(0, 2).map((store, index) => (
                        <div key={store.store_id}>
                          <h4 className="font-medium text-gray-900 mb-3">{store.store_name}</h4>
                          <RadarChartComponent data={store.factors} size="sm" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500">比較するには複数の店舗を分析してください</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-16">
            <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <Search className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">店舗を検索して分析を開始</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              上記の検索バーから店舗を検索し、AIによる詳細なレビュー分析を確認できます
            </p>
          </div>
        )}

        {/* Recent Analysis History */}
        {analysisHistory.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">最近の分析</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {analysisHistory.map((store) => (
                <AnalysisCard
                  key={store.store_id}
                  data={store}
                  onViewDetails={() => handleViewDetails(store.store_id)}
                  className="h-fit"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
