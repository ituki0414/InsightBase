'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Clock,
  Star,
  MapPin,
  TrendingUp,
  Trash2,
  Heart,
  Filter,
  SortAsc,
  SortDesc,
  Calendar
} from 'lucide-react';
import { LandingNavbar } from '@/components/landing/LandingNavbar';

interface AnalysisHistoryItem {
  place_id: string;
  place: {
    name: string;
    address: string;
    rating?: number;
    ratings_total?: number;
  };
  analysis: {
    scores: Record<string, number>;
    summary: {
      overall_impression: string;
      strengths: string[];
      weaknesses: string[];
    };
    average_rating: number;
    review_count: number;
  };
  analyzed_at: string;
  isFavorite?: boolean;
}

type SortOption = 'date-desc' | 'date-asc' | 'rating-desc' | 'rating-asc' | 'score-desc';

export default function HistoryPage() {
  const router = useRouter();
  const [historyItems, setHistoryItems] = useState<AnalysisHistoryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<AnalysisHistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // localStorageから分析履歴を読み込み
  useEffect(() => {
    const loadHistory = () => {
      try {
        const items: AnalysisHistoryItem[] = [];

        // localStorageから全ての分析データを取得
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key?.startsWith('analysis_')) {
            const data = localStorage.getItem(key);
            if (data) {
              const parsed = JSON.parse(data);
              items.push({
                place_id: key.replace('analysis_', ''),
                ...parsed,
                isFavorite: localStorage.getItem(`favorite_${parsed.place.place_id}`) === 'true',
              });
            }
          }
        }

        setHistoryItems(items);
        setFilteredItems(items);
      } catch (error) {
        console.error('Failed to load history:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadHistory();
  }, []);

  // 検索・フィルター・ソート
  useEffect(() => {
    let filtered = [...historyItems];

    // 検索フィルター
    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.place.address.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // お気に入りフィルター
    if (showFavoritesOnly) {
      filtered = filtered.filter(item => item.isFavorite);
    }

    // ソート
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return new Date(b.analyzed_at).getTime() - new Date(a.analyzed_at).getTime();
        case 'date-asc':
          return new Date(a.analyzed_at).getTime() - new Date(b.analyzed_at).getTime();
        case 'rating-desc':
          return (b.analysis.average_rating || 0) - (a.analysis.average_rating || 0);
        case 'rating-asc':
          return (a.analysis.average_rating || 0) - (b.analysis.average_rating || 0);
        case 'score-desc':
          const avgScoreA = Object.values(a.analysis.scores).reduce((sum, val) => sum + val, 0) / 6;
          const avgScoreB = Object.values(b.analysis.scores).reduce((sum, val) => sum + val, 0) / 6;
          return avgScoreB - avgScoreA;
        default:
          return 0;
      }
    });

    setFilteredItems(filtered);
  }, [historyItems, searchQuery, sortBy, showFavoritesOnly]);

  const handleDelete = (placeId: string) => {
    if (confirm('この分析履歴を削除しますか?')) {
      localStorage.removeItem(`analysis_${placeId}`);
      localStorage.removeItem(`favorite_${placeId}`);
      setHistoryItems(prev => prev.filter(item => item.place_id !== placeId));
    }
  };

  const toggleFavorite = (placeId: string) => {
    const item = historyItems.find(i => i.place_id === placeId);
    if (!item) return;

    const newFavoriteState = !item.isFavorite;
    localStorage.setItem(`favorite_${placeId}`, String(newFavoriteState));

    setHistoryItems(prev =>
      prev.map(i =>
        i.place_id === placeId ? { ...i, isFavorite: newFavoriteState } : i
      )
    );
  };

  const calculateAverageScore = (scores: Record<string, number>) => {
    const values = Object.values(scores);
    return Math.round(values.reduce((sum, val) => sum + val, 0) / values.length);
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <LandingNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-extrabold text-zinc-900 mb-2">分析履歴</h1>
          <p className="text-lg text-zinc-600">
            過去に分析した店舗の履歴を確認できます
          </p>
        </motion.div>

        {/* Search & Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white border border-zinc-200 rounded-xl p-6 mb-8 shadow-sm"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="店舗名や住所で検索..."
                className="w-full pl-10 pr-4 py-3 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Sort */}
            <div className="relative">
              <SortDesc className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full pl-10 pr-4 py-3 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none bg-white"
              >
                <option value="date-desc">新しい順</option>
                <option value="date-asc">古い順</option>
                <option value="rating-desc">評価が高い順</option>
                <option value="rating-asc">評価が低い順</option>
                <option value="score-desc">総合スコアが高い順</option>
              </select>
            </div>

            {/* Favorites Filter */}
            <button
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
                showFavoritesOnly
                  ? 'bg-red-50 text-red-600 border-2 border-red-200'
                  : 'bg-zinc-50 text-zinc-600 border border-zinc-300 hover:bg-zinc-100'
              }`}
            >
              <Heart className={`w-5 h-5 ${showFavoritesOnly ? 'fill-red-600' : ''}`} />
              お気に入りのみ
            </button>
          </div>
        </motion.div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-zinc-600">読み込み中...</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredItems.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border border-zinc-200 rounded-xl p-12 text-center"
          >
            <Clock className="w-16 h-16 text-zinc-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-zinc-900 mb-2">
              {showFavoritesOnly ? 'お気に入りが見つかりません' : '分析履歴がありません'}
            </h3>
            <p className="text-zinc-600 mb-6">
              {showFavoritesOnly
                ? 'まだお気に入りに追加された店舗がありません'
                : '店舗を検索して分析を開始しましょう'}
            </p>
            <Link
              href="/search"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Search className="w-5 h-5" />
              店舗を検索
            </Link>
          </motion.div>
        )}

        {/* History List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredItems.map((item, index) => {
              const avgScore = calculateAverageScore(item.analysis.scores);

              return (
                <motion.div
                  key={item.place_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="bg-white border border-zinc-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-200 group"
                >
                  {/* Card Header */}
                  <div className="p-6 border-b border-zinc-100">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-lg font-bold text-zinc-900 line-clamp-1 flex-1">
                        {item.place.name}
                      </h3>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          toggleFavorite(item.place_id);
                        }}
                        className="ml-2 p-2 hover:bg-zinc-100 rounded-lg transition-colors"
                      >
                        <Heart
                          className={`w-5 h-5 ${
                            item.isFavorite ? 'fill-red-500 text-red-500' : 'text-zinc-400'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-zinc-600 mb-2">
                      <MapPin className="w-4 h-4" />
                      <span className="line-clamp-1">{item.place.address}</span>
                    </div>

                    <div className="flex items-center gap-4 text-sm">
                      {item.analysis.average_rating && (
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="font-semibold text-zinc-900">
                            {item.analysis.average_rating.toFixed(1)}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-zinc-600">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(item.analyzed_at).toLocaleDateString('ja-JP')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6">
                    {/* Score */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-zinc-600">総合スコア</span>
                        <span className="text-2xl font-bold text-blue-600">{avgScore}</span>
                      </div>
                      <div className="w-full bg-zinc-200 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${avgScore}%` }}
                        />
                      </div>
                    </div>

                    {/* Summary */}
                    <p className="text-sm text-zinc-600 line-clamp-3 mb-4">
                      {item.analysis.summary.overall_impression}
                    </p>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/${encodeURIComponent(item.place_id)}`}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        <TrendingUp className="w-4 h-4" />
                        詳細を見る
                      </Link>
                      <button
                        onClick={() => handleDelete(item.place_id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Results Count */}
        {!isLoading && filteredItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center mt-8 text-sm text-zinc-600"
          >
            {filteredItems.length}件の分析履歴
            {searchQuery && ` (検索結果: "${searchQuery}")`}
          </motion.div>
        )}
      </div>
    </div>
  );
}
