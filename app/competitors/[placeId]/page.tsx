'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, AlertCircle, MapPin, Star, TrendingUp, Building2, Filter, Download, ChevronDown, ChevronUp, Info } from 'lucide-react';

interface CompetitorResult {
  success: boolean;
  target_store: {
    place_id: string;
    name: string;
    location: { lat: number; lng: number };
    rating?: number;
    user_ratings_total?: number;
  };
  competitors: {
    direct: any[];
    regional: any[];
    experiential: any[];
  };
  stats: {
    total_candidates_found: number;
    after_blocking: number;
    direct_competitors: number;
    regional_competitors: number;
    experiential_competitors: number;
  };
}

type FilterType = 'all' | 'direct' | 'regional' | 'experiential';

export default function CompetitorResultPage({ params }: { params: { placeId: string } }) {
  const { placeId } = params;
  const [result, setResult] = useState<CompetitorResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('all');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [positioningAnalysis, setPositioningAnalysis] = useState<any | null>(null);
  const [positioningLoading, setPositioningLoading] = useState(false);
  const [positioningError, setPositioningError] = useState<string | null>(null);

  // Fetch competitors directly from V2 API
  useEffect(() => {
    const fetchCompetitors = async () => {
      try {
        setLoading(true);

        const response = await fetch('/api/competitors/from-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            maps_url: placeId,
            maxResults: 20
          })
        });

        const data = await response.json();

        if (!data.success) {
          setError(data.error || 'Failed to analyze competitors');
          setLoading(false);
          return;
        }

        setResult(data);
        setLoading(false);
      } catch (err: any) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchCompetitors();
  }, [placeId]);

  // Fetch positioning analysis on demand
  const handlePositioningAnalysis = async () => {
    if (!result) return;

    try {
      setPositioningLoading(true);
      setPositioningError(null);

      // Prepare data for positioning API
      const allCompetitors = [
        ...result.competitors.direct,
        ...result.competitors.regional,
        ...result.competitors.experiential
      ];

      const response = await fetch('/api/competitors/positioning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_store: {
            place_id: result.target_store.place_id,
            name: result.target_store.name,
            rating: result.target_store.rating,
            user_ratings_total: result.target_store.user_ratings_total,
            distance_m: 0
          },
          competitors: allCompetitors,
          category: '競合店舗' // You can make this dynamic if needed
        })
      });

      const data = await response.json();

      if (!data.success) {
        setPositioningError(data.error || 'Failed to analyze positioning');
        setPositioningLoading(false);
        return;
      }

      setPositioningAnalysis(data.positioning_analysis);
      setPositioningLoading(false);
    } catch (err: any) {
      setPositioningError(err.message);
      setPositioningLoading(false);
    }
  };

  // Calculate totals
  const totalCompetitors = result
    ? result.competitors.direct.length +
      result.competitors.regional.length +
      result.competitors.experiential.length
    : 0;

  // Get filtered competitors
  const getFilteredCompetitors = () => {
    if (!result) return [];

    switch (filter) {
      case 'direct':
        return result.competitors.direct.map(c => ({ ...c, type: 'direct' }));
      case 'regional':
        return result.competitors.regional.map(c => ({ ...c, type: 'regional' }));
      case 'experiential':
        return result.competitors.experiential.map(c => ({ ...c, type: 'experiential' }));
      default:
        return [
          ...result.competitors.direct.map(c => ({ ...c, type: 'direct' })),
          ...result.competitors.regional.map(c => ({ ...c, type: 'regional' })),
          ...result.competitors.experiential.map(c => ({ ...c, type: 'experiential' }))
        ];
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'direct': return '超直接競合';
      case 'regional': return '地域競合';
      case 'experiential': return 'コンセプト競合';
      default: return type;
    }
  };

  const getTypeBadgeClass = (type: string) => {
    switch (type) {
      case 'direct': return 'bg-red-50 text-red-700 border-red-200';
      case 'regional': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'experiential': return 'bg-blue-50 text-blue-700 border-blue-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const toggleRow = (placeId: string) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(placeId)) {
        newSet.delete(placeId);
      } else {
        newSet.add(placeId);
      }
      return newSet;
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <Link
              href="/competitors"
              className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>戻る</span>
            </Link>
            <h1 className="text-lg font-semibold text-gray-900">競合分析</h1>
            <div className="w-16"></div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" />
            <p className="text-sm text-gray-600">競合店舗を分析中...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-red-50 rounded-full mb-4">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">エラーが発生しました</h2>
            <p className="text-sm text-gray-600 mb-6">{error}</p>
            <Link
              href="/competitors"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              戻る
            </Link>
          </div>
        )}

        {/* Success State */}
        {result && !loading && (
          <div className="space-y-6">
            {/* Target Store Card */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">対象店舗</p>
                  <h2 className="text-xl font-semibold text-gray-900">{result.target_store.name}</h2>
                </div>
                {result.target_store.rating && (
                  <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-md">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-medium text-gray-900">{result.target_store.rating.toFixed(1)}</span>
                    {result.target_store.user_ratings_total && (
                      <span className="text-xs text-gray-500">({result.target_store.user_ratings_total})</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <p className="text-xs text-gray-500 mb-1">合計</p>
                <p className="text-2xl font-bold text-gray-900">{totalCompetitors}</p>
                <p className="text-xs text-gray-600 mt-1">検出された競合</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <p className="text-xs text-gray-500 mb-1">超直接競合</p>
                <p className="text-2xl font-bold text-red-600">{result.competitors.direct.length}</p>
                <p className="text-xs text-gray-600 mt-1">同業態・同商圏</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <p className="text-xs text-gray-500 mb-1">地域競合</p>
                <p className="text-2xl font-bold text-amber-600">{result.competitors.regional.length}</p>
                <p className="text-xs text-gray-600 mt-1">隣駅・沿線</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <p className="text-xs text-gray-500 mb-1">コンセプト競合</p>
                <p className="text-2xl font-bold text-blue-600">{result.competitors.experiential.length}</p>
                <p className="text-xs text-gray-600 mt-1">目的地型</p>
              </div>
            </div>

            {/* Positioning Analysis */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              {!positioningAnalysis && !positioningLoading && (
                <div className="text-center py-8">
                  <h3 className="text-base font-semibold text-gray-900 mb-2">📊 ポジショニング分析</h3>
                  <p className="text-sm text-gray-600 mb-4">競合店舗の2軸マップ分析を実行します</p>
                  <button
                    onClick={handlePositioningAnalysis}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2"
                  >
                    <TrendingUp className="w-4 h-4" />
                    ポジショニング分析を開始
                  </button>
                </div>
              )}

              {positioningLoading && (
                <div className="text-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
                  <p className="text-sm text-gray-600">ポジショニング分析中...</p>
                  <p className="text-xs text-gray-500 mt-1">Gemini APIで競合配置を解析しています</p>
                </div>
              )}

              {positioningError && (
                <div className="text-center py-8">
                  <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-3" />
                  <p className="text-sm text-red-600 mb-3">{positioningError}</p>
                  <button
                    onClick={handlePositioningAnalysis}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm rounded-md transition-colors"
                  >
                    再試行
                  </button>
                </div>
              )}

              {positioningAnalysis && (
                <>
                  <h3 className="text-base font-semibold text-gray-900 mb-4">📊 ポジショニング分析</h3>

                {/* Positioning Table */}
                <div className="overflow-x-auto mb-6">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">店舗名</th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">{positioningAnalysis.x_axis.name}</th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">{positioningAnalysis.y_axis.name}</th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">距離</th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">ポジション</th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">クラスタ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {positioningAnalysis.competitors.map((pos: any, idx: number) => (
                        <tr key={pos.place_id} className="hover:bg-gray-50">
                          <td className="px-3 py-2 text-xs font-medium text-gray-900">{pos.name}</td>
                          <td className="px-3 py-2 text-xs text-gray-600">{pos.price_score}/100</td>
                          <td className="px-3 py-2 text-xs text-gray-600">{pos.brand_experience_score}/100</td>
                          <td className="px-3 py-2 text-xs text-gray-600">
                            {pos.distance_m >= 1000
                              ? `${(pos.distance_m / 1000).toFixed(1)}km`
                              : `${Math.round(pos.distance_m)}m`
                            }
                          </td>
                          <td className="px-3 py-2 text-xs text-gray-700">{pos.position_label}</td>
                          <td className="px-3 py-2">
                            <span className="px-2 py-0.5 bg-purple-50 text-purple-700 text-xs rounded border border-purple-200">
                              {pos.cluster}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Clusters */}
                {positioningAnalysis.clusters.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">クラスタ分析</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {positioningAnalysis.clusters.map((cluster: any, idx: number) => (
                        <div key={idx} className="bg-purple-50 border border-purple-200 rounded-md p-3">
                          <div className="font-semibold text-sm text-purple-900 mb-1">{cluster.name}</div>
                          <div className="text-xs text-purple-800 mb-2">{cluster.description}</div>
                          <div className="text-xs text-purple-700">{cluster.competitors.length}店舗</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* White Spaces */}
                {positioningAnalysis.white_spaces.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">💡 差別化機会（ホワイトスペース）</h4>
                    <div className="space-y-3">
                      {positioningAnalysis.white_spaces.map((space: any, idx: number) => (
                        <div key={idx} className="bg-green-50 border border-green-200 rounded-md p-3">
                          <div className="font-semibold text-sm text-green-900 mb-1">{space.area}</div>
                          <div className="text-xs text-green-800 mb-2">{space.description}</div>
                          <div className="text-xs text-green-700 italic">{space.opportunity}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Strategic Recommendations */}
                {positioningAnalysis.strategic_recommendations.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">戦略提言</h4>
                    <ul className="space-y-2">
                      {positioningAnalysis.strategic_recommendations.map((rec: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-gray-700">
                          <span className="text-blue-600 mt-0.5 flex-shrink-0">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                </>
              )}
            </div>

            {/* Competitors Table */}
            <div className="bg-white rounded-lg border border-gray-200">
              {/* Table Header */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">競合店舗一覧</h3>
                  <div className="flex items-center gap-2">
                    {/* Filter */}
                    <div className="flex items-center gap-1 bg-gray-50 rounded-md p-1">
                      <button
                        onClick={() => setFilter('all')}
                        className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                          filter === 'all'
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        全て
                      </button>
                      <button
                        onClick={() => setFilter('direct')}
                        className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                          filter === 'direct'
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        超直接
                      </button>
                      <button
                        onClick={() => setFilter('regional')}
                        className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                          filter === 'regional'
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        地域
                      </button>
                      <button
                        onClick={() => setFilter('experiential')}
                        className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                          filter === 'experiential'
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        コンセプト
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Table Content */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        店舗名
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        タイプ
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        距離
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        評価
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        口コミ数
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {getFilteredCompetitors().map((comp, idx) => (
                      <>
                        <tr
                          key={comp.place_id}
                          className="hover:bg-gray-50 transition-colors cursor-pointer"
                          onClick={() => toggleRow(comp.place_id)}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {expandedRows.has(comp.place_id) ? (
                                <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                              )}
                              <div className="text-sm font-medium text-gray-900">{comp.name}</div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium border ${getTypeBadgeClass(comp.type)}`}>
                              {getTypeLabel(comp.type)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5 text-sm text-gray-600">
                              <MapPin className="w-3.5 h-3.5" />
                              {comp.distance_m >= 1000
                                ? `${(comp.distance_m / 1000).toFixed(1)}km`
                                : `${Math.round(comp.distance_m)}m`
                              }
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {comp.rating ? (
                              <div className="flex items-center gap-1.5">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                <span className="text-sm font-medium text-gray-900">{comp.rating.toFixed(1)}</span>
                              </div>
                            ) : (
                              <span className="text-sm text-gray-400">-</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {comp.user_ratings_total ? (
                              <span className="text-sm text-gray-600">{comp.user_ratings_total.toLocaleString()}</span>
                            ) : (
                              <span className="text-sm text-gray-400">-</span>
                            )}
                          </td>
                        </tr>
                        {expandedRows.has(comp.place_id) && (
                          <tr key={`${comp.place_id}-details`} className="bg-gray-50">
                            <td colSpan={5} className="px-4 py-4">
                              <div className="space-y-3">
                                {/* 住所 */}
                                {comp.formatted_address && (
                                  <div>
                                    <div className="text-xs font-medium text-gray-500 mb-1">住所</div>
                                    <div className="text-sm text-gray-700">{comp.formatted_address}</div>
                                  </div>
                                )}

                                {/* 分類理由 */}
                                {comp.reasoning && (
                                  <div>
                                    <div className="text-xs font-medium text-gray-500 mb-1">分類理由</div>
                                    <div className="text-sm text-gray-700 bg-white rounded-md p-3 border border-gray-200">
                                      {comp.reasoning}
                                    </div>
                                  </div>
                                )}

                                {/* 店舗タイプ */}
                                {comp.types && comp.types.length > 0 && (
                                  <div>
                                    <div className="text-xs font-medium text-gray-500 mb-1">カテゴリー</div>
                                    <div className="flex flex-wrap gap-1">
                                      {comp.types.slice(0, 5).map((type, i) => (
                                        <span key={i} className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded border border-blue-200">
                                          {type}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* 顧客心理・選択動機 */}
                                {comp.customer_psychology && comp.customer_psychology.customer_motives.length > 0 && (
                                  <div>
                                    <div className="text-xs font-medium text-gray-500 mb-2">💡 顧客がこの店を選ぶ理由</div>
                                    <div className="space-y-2">
                                      {/* 選択動機 */}
                                      {comp.customer_psychology.customer_motives.length > 0 && (
                                        <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                                          <div className="text-xs font-semibold text-blue-900 mb-1.5">選択動機</div>
                                          <ul className="space-y-1">
                                            {comp.customer_psychology.customer_motives.map((motive, i) => (
                                              <li key={i} className="text-xs text-blue-800 flex items-start gap-1.5">
                                                <span className="text-blue-600 mt-0.5">•</span>
                                                <span>{motive}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}

                                      {/* 選択キーワード */}
                                      {comp.customer_psychology.selection_keywords.length > 0 && (
                                        <div>
                                          <div className="text-xs font-medium text-gray-600 mb-1">選択キーワード</div>
                                          <div className="flex flex-wrap gap-1">
                                            {comp.customer_psychology.selection_keywords.map((keyword, i) => (
                                              <span key={i} className="px-2 py-0.5 bg-purple-50 text-purple-700 text-xs rounded border border-purple-200">
                                                {keyword}
                                              </span>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {/* 感情的訴求ポイント */}
                                      {comp.customer_psychology.emotional_drivers.length > 0 && (
                                        <div>
                                          <div className="text-xs font-medium text-gray-600 mb-1">感情的訴求</div>
                                          <div className="flex flex-wrap gap-1">
                                            {comp.customer_psychology.emotional_drivers.map((driver, i) => (
                                              <span key={i} className="px-2 py-0.5 bg-pink-50 text-pink-700 text-xs rounded border border-pink-200">
                                                {driver}
                                              </span>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {/* ユニーク価値 */}
                                      {comp.customer_psychology.unique_value_propositions.length > 0 && (
                                        <div>
                                          <div className="text-xs font-medium text-gray-600 mb-1">独自の価値</div>
                                          <div className="flex flex-wrap gap-1">
                                            {comp.customer_psychology.unique_value_propositions.map((value, i) => (
                                              <span key={i} className="px-2 py-0.5 bg-green-50 text-green-700 text-xs rounded border border-green-200">
                                                {value}
                                              </span>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {/* 信頼度 */}
                                      <div className="text-xs text-gray-500 italic">
                                        分析信頼度: {comp.customer_psychology.confidence === 'high' ? '高' : comp.customer_psychology.confidence === 'medium' ? '中' : '低'}
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {/* ウェブサイト・電話番号 */}
                                <div className="flex gap-4 text-xs">
                                  {comp.website && (
                                    <a
                                      href={comp.website}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:text-blue-700 underline"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      ウェブサイト →
                                    </a>
                                  )}
                                  {comp.phone_number && (
                                    <span className="text-gray-600">
                                      電話: {comp.phone_number}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Empty State */}
              {getFilteredCompetitors().length === 0 && (
                <div className="px-4 py-12 text-center">
                  <p className="text-sm text-gray-500">該当する競合店舗がありません</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
