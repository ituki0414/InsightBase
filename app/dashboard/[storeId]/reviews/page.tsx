// app/dashboard/[storeId]/reviews/page.tsx - Review Details Page

'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, Select, Badge, Spinner } from '@/components/ui';
import { ArrowLeft, Star, ThumbsUp, ThumbsDown, Meh, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ResponseSuggestion } from '@/components/reviews/ResponseSuggestion';

interface Review {
  author_name: string;
  rating: number;
  text: string;
  time: number;
  relative_time_description?: string;
}

interface SentimentAnalysis {
  sentiment: 'positive' | 'neutral' | 'negative';
  sentiment_score: number;
  emotions: string[];
  keywords: {
    positive: string[];
    negative: string[];
    neutral: string[];
  };
  aspects: {
    [key: string]: {
      mentioned: boolean;
      sentiment: string;
      phrases: string[];
    };
  };
  summary: string;
}

interface ReviewWithAnalysis extends Review {
  analysis?: SentimentAnalysis;
  isAnalyzing?: boolean;
}

export default function ReviewsPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;

  const [isLoading, setIsLoading] = useState(true);
  const [storeName, setStoreName] = useState('');
  const [reviews, setReviews] = useState<ReviewWithAnalysis[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<ReviewWithAnalysis[]>([]);

  // Filters
  const [sentimentFilter, setSentimentFilter] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('date-desc');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadReviews = () => {
      try {
        const decodedPlaceId = decodeURIComponent(storeId);
        const dataKey = `analysis_${decodedPlaceId}`;
        const storedData = localStorage.getItem(dataKey);

        if (!storedData) {
          alert('分析データが見つかりません。');
          router.push('/search');
          return;
        }

        const parsed = JSON.parse(storedData);
        const place = parsed.place;

        console.log('📝 Loaded reviews data:', { place, reviewCount: place.reviews?.length });

        setStoreName(place.name);

        // Load reviews from analysis data
        if (place.reviews && place.reviews.length > 0) {
          setReviews(place.reviews);
          setFilteredReviews(place.reviews);
        } else {
          alert('この店舗にはレビューがありません。');
        }

        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load reviews:', error);
        alert('レビューの読み込みに失敗しました。');
        setIsLoading(false);
      }
    };

    loadReviews();
  }, [storeId, router]);

  // Apply filters and sorting
  useEffect(() => {
    let filtered = [...reviews];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter((review) =>
        review.text?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        review.author_name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Rating filter
    if (ratingFilter !== 'all') {
      const rating = parseInt(ratingFilter);
      filtered = filtered.filter((review) => review.rating === rating);
    }

    // Sentiment filter (requires analysis)
    if (sentimentFilter !== 'all') {
      filtered = filtered.filter((review) => review.analysis?.sentiment === sentimentFilter);
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return (b.time || 0) - (a.time || 0);
        case 'date-asc':
          return (a.time || 0) - (b.time || 0);
        case 'rating-desc':
          return (b.rating || 0) - (a.rating || 0);
        case 'rating-asc':
          return (a.rating || 0) - (b.rating || 0);
        case 'sentiment-desc':
          return (b.analysis?.sentiment_score || 0) - (a.analysis?.sentiment_score || 0);
        case 'sentiment-asc':
          return (a.analysis?.sentiment_score || 0) - (b.analysis?.sentiment_score || 0);
        default:
          return 0;
      }
    });

    setFilteredReviews(filtered);
  }, [reviews, searchQuery, ratingFilter, sentimentFilter, sortBy]);

  const analyzeSentiment = async (index: number) => {
    const review = filteredReviews[index];
    if (!review.text || review.isAnalyzing || review.analysis) return;

    // Mark as analyzing
    const updatedReviews = [...reviews];
    const reviewIndex = updatedReviews.findIndex(r => r.time === review.time && r.author_name === review.author_name);
    if (reviewIndex !== -1) {
      updatedReviews[reviewIndex].isAnalyzing = true;
      setReviews(updatedReviews);
    }

    try {
      const response = await fetch('/api/analyze/sentiment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ review_text: review.text }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze sentiment');
      }

      const data = await response.json();

      // Update with analysis
      const newReviews = [...reviews];
      if (reviewIndex !== -1) {
        newReviews[reviewIndex].analysis = data.analysis;
        newReviews[reviewIndex].isAnalyzing = false;
        setReviews(newReviews);
      }
    } catch (error) {
      console.error('Sentiment analysis error:', error);
      const errorReviews = [...reviews];
      if (reviewIndex !== -1) {
        errorReviews[reviewIndex].isAnalyzing = false;
        setReviews(errorReviews);
      }
    }
  };

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return <Badge variant="positive" className="gap-1 text-sm"><ThumbsUp className="w-3 h-3" />ポジティブ</Badge>;
      case 'negative':
        return <Badge variant="negative" className="gap-1 text-sm"><ThumbsDown className="w-3 h-3" />ネガティブ</Badge>;
      case 'neutral':
        return <Badge variant="neutral" className="gap-1 text-sm"><Meh className="w-3 h-3" />中立</Badge>;
      default:
        return null;
    }
  };

  const highlightKeywords = (text: string, keywords: SentimentAnalysis['keywords']) => {
    if (!keywords) return text;

    let highlightedText = text;
    const allKeywords = [
      ...keywords.positive.map(k => ({ word: k, type: 'positive' })),
      ...keywords.negative.map(k => ({ word: k, type: 'negative' })),
      ...keywords.neutral.map(k => ({ word: k, type: 'neutral' })),
    ];

    // Sort by length (longest first) to avoid partial matches
    allKeywords.sort((a, b) => b.word.length - a.word.length);

    allKeywords.forEach(({ word, type }) => {
      const regex = new RegExp(`(${word})`, 'gi');
      const colorClass = type === 'positive' ? 'bg-green-200 text-green-900' :
                        type === 'negative' ? 'bg-red-200 text-red-900' :
                        'bg-blue-200 text-blue-900';
      highlightedText = highlightedText.replace(
        regex,
        `<mark class="${colorClass} px-1 rounded">$1</mark>`
      );
    });

    return highlightedText;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" className="mx-auto mb-4 text-blue-500" />
          <p className="text-zinc-600">レビューを読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center gap-4 mb-4">
            <Link
              href={`/dashboard/${encodeURIComponent(storeId)}`}
              className="text-zinc-600 hover:text-zinc-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-zinc-900">レビュー詳細</h1>
              <p className="text-sm text-zinc-600 mt-1">{storeName}</p>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                placeholder="レビューを検索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Rating Filter */}
            <Select value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)}>
              <option value="all">全ての評価</option>
              <option value="5">⭐️⭐️⭐️⭐️⭐️ (5)</option>
              <option value="4">⭐️⭐️⭐️⭐️ (4)</option>
              <option value="3">⭐️⭐️⭐️ (3)</option>
              <option value="2">⭐️⭐️ (2)</option>
              <option value="1">⭐️ (1)</option>
            </Select>

            {/* Sentiment Filter */}
            <Select value={sentimentFilter} onChange={(e) => setSentimentFilter(e.target.value)}>
              <option value="all">全ての感情</option>
              <option value="positive">ポジティブ</option>
              <option value="neutral">中立</option>
              <option value="negative">ネガティブ</option>
            </Select>

            {/* Sort */}
            <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="date-desc">新しい順</option>
              <option value="date-asc">古い順</option>
              <option value="rating-desc">評価が高い順</option>
              <option value="rating-asc">評価が低い順</option>
              <option value="sentiment-desc">ポジティブ順</option>
              <option value="sentiment-asc">ネガティブ順</option>
            </Select>
          </div>

          <div className="mt-4 text-sm text-zinc-600">
            {filteredReviews.length}件のレビュー
          </div>
        </div>
      </header>

      {/* Reviews List */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        <div className="space-y-6">
          {filteredReviews.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center">
              <Filter className="w-12 h-12 text-zinc-400 mx-auto mb-4" />
              <p className="text-zinc-600">条件に一致するレビューが見つかりませんでした。</p>
            </div>
          ) : (
            filteredReviews.map((review, index) => (
              <motion.div
                key={`${review.author_name}-${review.time}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white border border-zinc-200 rounded-xl p-6 hover:shadow-md transition-shadow"
              >
                {/* Review Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-zinc-900">{review.author_name}</h3>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? 'text-yellow-500 fill-yellow-500'
                                : 'text-zinc-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-zinc-500">
                      {review.relative_time_description || new Date(review.time * 1000).toLocaleDateString('ja-JP')}
                    </p>
                  </div>

                  {review.analysis && (
                    <div className="flex items-center gap-2">
                      {getSentimentBadge(review.analysis.sentiment)}
                      <span className="text-sm font-medium text-zinc-700">
                        {review.analysis.sentiment_score}/100
                      </span>
                    </div>
                  )}
                </div>

                {/* Review Text */}
                {review.text && (
                  <div className="mb-4">
                    {review.analysis ? (
                      <p
                        className="text-zinc-700 leading-relaxed"
                        dangerouslySetInnerHTML={{
                          __html: highlightKeywords(review.text, review.analysis.keywords),
                        }}
                      />
                    ) : (
                      <p className="text-zinc-700 leading-relaxed">{review.text}</p>
                    )}
                  </div>
                )}

                {/* Analysis Section */}
                {review.analysis ? (
                  <div className="border-t border-zinc-200 pt-4 mt-4">
                    {/* Summary */}
                    <div className="mb-4">
                      <h4 className="text-sm font-bold text-zinc-900 mb-2">要約</h4>
                      <p className="text-sm text-zinc-700">{review.analysis.summary}</p>
                    </div>

                    {/* Emotions */}
                    {review.analysis.emotions.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-bold text-zinc-900 mb-2">検出された感情</h4>
                        <div className="flex flex-wrap gap-2">
                          {review.analysis.emotions.map((emotion, idx) => (
                            <Badge key={idx} variant="neutral" className="text-sm">
                              {emotion}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Aspects */}
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900 mb-2">言及された評価軸</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {Object.entries(review.analysis.aspects)
                          .filter(([_, aspect]) => aspect.mentioned)
                          .map(([key, aspect]) => (
                            <div
                              key={key}
                              className={`px-3 py-2 rounded-lg text-sm ${
                                aspect.sentiment === 'positive'
                                  ? 'bg-green-50 text-green-700 border border-green-200'
                                  : aspect.sentiment === 'negative'
                                  ? 'bg-red-50 text-red-700 border border-red-200'
                                  : 'bg-zinc-50 text-zinc-700 border border-zinc-200'
                              }`}
                            >
                              {key === 'food_quality' ? '料理の質' :
                               key === 'service' ? 'サービス' :
                               key === 'ambiance' ? '雰囲気' :
                               key === 'value' ? 'コスパ' :
                               key === 'cleanliness' ? '清潔さ' :
                               key === 'location' ? '立地' : key}
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-zinc-200 pt-4 mt-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => analyzeSentiment(index)}
                      disabled={review.isAnalyzing || !review.text}
                    >
                      {review.isAnalyzing ? (
                        <>
                          <Spinner size="sm" className="mr-2" />
                          分析中...
                        </>
                      ) : (
                        'AI感情分析を実行'
                      )}
                    </Button>
                  </div>
                )}

                {/* AI Response Suggestion */}
                {review.text && (
                  <div className="border-t border-zinc-200 pt-4 mt-4">
                    <ResponseSuggestion review={review} storeName={storeName} />
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
