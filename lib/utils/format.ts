// lib/utils/format.ts
import { Sentiment } from '@/types';
import { SENTIMENT_LABELS, FACTOR_LABELS } from '../constants';

// ===========================================
// 日付フォーマット
// ===========================================

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d);
}

export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInMs = now.getTime() - d.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) return '今日';
  if (diffInDays === 1) return '昨日';
  if (diffInDays < 7) return `${diffInDays}日前`;
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)}週間前`;
  if (diffInDays < 365) return `${Math.floor(diffInDays / 30)}ヶ月前`;
  return `${Math.floor(diffInDays / 365)}年前`;
}

// ===========================================
// 数値フォーマット
// ===========================================

export function formatScore(score: number): string {
  return score.toFixed(0);
}

export function formatPercentage(value: number): string {
  return `${value}%`;
}

// ===========================================
// センチメント関連
// ===========================================

export function getSentimentLabel(sentiment: Sentiment): string {
  return SENTIMENT_LABELS[sentiment];
}

export function sentimentToScore(sentiment: Sentiment): number {
  const scores = {
    very_positive: 100,
    positive: 75,
    neutral: 50,
    negative: 25,
    very_negative: 0,
  };
  return scores[sentiment];
}

// ===========================================
// 因子関連
// ===========================================

export function getFactorLabel(factorKey: keyof typeof FACTOR_LABELS): string {
  return FACTOR_LABELS[factorKey];
}

// ===========================================
// テキスト処理
// ===========================================

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
