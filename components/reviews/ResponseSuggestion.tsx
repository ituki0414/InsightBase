// components/reviews/ResponseSuggestion.tsx - Review Response Suggestion Component

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Copy, Check, RefreshCw, MessageSquare } from 'lucide-react';

interface Review {
  author_name: string;
  rating: number;
  text: string;
  time: number;
}

interface ResponseOption {
  text: string;
  style: string;
  word_count: number;
}

interface ResponseSuggestionProps {
  review: Review;
  storeName: string;
}

export function ResponseSuggestion({ review, storeName }: ResponseSuggestionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [responses, setResponses] = useState<ResponseOption[]>([]);
  const [keyPoints, setKeyPoints] = useState<string[]>([]);
  const [sentiment, setSentiment] = useState<string>('');
  const [selectedTone, setSelectedTone] = useState<'professional' | 'friendly' | 'casual'>('professional');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const generateSuggestions = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/reviews/suggest-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          review,
          store_name: storeName,
          tone: selectedTone,
          language: 'ja',
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResponses(data.responses);
        setKeyPoints(data.key_points);
        setSentiment(data.sentiment);
      }
    } catch (error) {
      console.error('Failed to generate suggestions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpen = () => {
    setIsOpen(true);
    if (responses.length === 0) {
      generateSuggestions();
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const toneLabels = {
    professional: '丁寧',
    friendly: '親しみやすい',
    casual: 'カジュアル',
  };

  const sentimentColors = {
    positive: 'text-green-600 bg-green-50',
    neutral: 'text-yellow-600 bg-yellow-50',
    negative: 'text-red-600 bg-red-50',
  };

  const sentimentLabels = {
    positive: 'ポジティブ',
    neutral: '中立',
    negative: 'ネガティブ',
  };

  return (
    <div>
      {!isOpen ? (
        <button
          onClick={handleOpen}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all text-sm font-medium"
        >
          <Sparkles className="w-4 h-4" />
          AI返信文を生成
        </button>
      ) : (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 border-t border-zinc-200 pt-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-purple-600" />
              <h3 className="text-base font-bold text-zinc-900">AI返信文提案</h3>
              {sentiment && (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${sentimentColors[sentiment as keyof typeof sentimentColors]}`}>
                  {sentimentLabels[sentiment as keyof typeof sentimentLabels]}
                </span>
              )}
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-sm text-zinc-500 hover:text-zinc-700"
            >
              閉じる
            </button>
          </div>

          {/* Tone Selector */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-zinc-700 mb-2">トーン選択</label>
            <div className="flex gap-2">
              {(['professional', 'friendly', 'casual'] as const).map((tone) => (
                <button
                  key={tone}
                  onClick={() => {
                    setSelectedTone(tone);
                    generateSuggestions();
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedTone === tone
                      ? 'bg-purple-600 text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  {toneLabels[tone]}
                </button>
              ))}
            </div>
          </div>

          {/* Key Points */}
          {keyPoints.length > 0 && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="text-sm font-semibold text-blue-900 mb-2">レビューの重要ポイント:</h4>
              <ul className="space-y-1">
                {keyPoints.map((point, index) => (
                  <li key={index} className="text-sm text-blue-800 flex items-start gap-2">
                    <span className="text-blue-600 mt-0.5">•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 text-purple-600 animate-spin" />
              <span className="ml-2 text-sm text-zinc-600">返信文を生成中...</span>
            </div>
          )}

          {/* Response Options */}
          {!isLoading && responses.length > 0 && (
            <div className="space-y-3">
              {responses.map((response, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 bg-white border border-zinc-200 rounded-xl hover:border-purple-300 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-purple-600 bg-purple-100 px-2 py-1 rounded">
                        案 {index + 1}
                      </span>
                      <span className="text-xs text-zinc-500">{response.style}</span>
                      <span className="text-xs text-zinc-400">• {response.word_count}文字</span>
                    </div>
                    <button
                      onClick={() => handleCopy(response.text, index)}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors"
                    >
                      {copiedIndex === index ? (
                        <>
                          <Check className="w-3 h-3 text-green-600" />
                          <span className="text-green-600">コピー済み</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          コピー
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-sm text-zinc-800 leading-relaxed whitespace-pre-wrap">
                    {response.text}
                  </p>
                </motion.div>
              ))}
            </div>
          )}

          {/* Regenerate Button */}
          {!isLoading && responses.length > 0 && (
            <button
              onClick={generateSuggestions}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-purple-600 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              再生成
            </button>
          )}
        </motion.div>
      )}
    </div>
  );
}
