// app/dashboard/[storeId]/page.tsx - Store Analysis Dashboard (SocialDog-inspired)

'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, Select, Badge, Chip, Spinner } from '@/components/ui';
import { KpiRow } from '@/components/KpiRow';
import { Recommended } from '@/components/Recommended';
import { FactorRadarChart } from '@/components/dashboard/FactorRadarChart';
import { KpiData, RecommendedAction, FACTOR_LABELS, FACTOR_ICONS, PeriodRange } from '@/lib/types';
import { exportToPDF } from '@/lib/export/pdfExport';
import { exportToCSV } from '@/lib/export/csvExport';
import { FileDown, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function StoreAnalysisPage() {
  const params = useParams();
  const router = useRouter();
  const storeId = params.storeId as string;

  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState<PeriodRange>('30d');
  const [selectedKeyword, setSelectedKeyword] = useState<string | null>(null);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  // データ読み込み
  useEffect(() => {
    const loadAnalysisData = () => {
      try {
        // localStorageから分析データを取得
        const decodedPlaceId = decodeURIComponent(storeId);
        const dataKey = `analysis_${decodedPlaceId}`;
        const storedData = localStorage.getItem(dataKey);

        if (!storedData) {
          // データがない場合は検索ページに戻す
          alert('分析データが見つかりません。店舗を検索してください。');
          router.push('/search');
          return;
        }

        const parsed = JSON.parse(storedData);
        console.log('📊 Loaded analysis data:', parsed);
        console.log('📈 Scores:', parsed?.analysis?.scores);
        console.log('💡 Summary:', parsed?.analysis?.summary);
        setAnalysisData(parsed);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load analysis data:', error);
        alert('データの読み込みに失敗しました。');
        router.push('/search');
      }
    };

    loadAnalysisData();
  }, [storeId, router]);

  // エクスポートメニューの外側クリックを検知
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };

    if (isExportMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isExportMenuOpen]);

  // 実データ、なければフォールバック
  const storeData = analysisData?.place
    ? {
        name: analysisData.place.name,
        address: analysisData.place.address,
        lastUpdated: new Date(analysisData.analyzed_at).toLocaleString('ja-JP'),
      }
    : {
        name: 'スターバックス 渋谷店',
        address: '東京都渋谷区道玄坂1-2-3',
        lastUpdated: '2025年1月15日 14:32',
      };

  // 実データから KPI を計算
  const scores = analysisData?.analysis?.scores;
  const totalScore = scores
    ? Math.round(Object.values(scores).reduce((sum: number, val: any) => sum + val, 0) / 6)
    : 82;

  const reviewCount = analysisData?.place?.reviews?.length || analysisData?.place?.ratings_total || 0;
  const avgRating = analysisData?.analysis?.average_rating || analysisData?.place?.rating || 0;

  const kpis: KpiData[] = [
    {
      label: '総合スコア',
      value: `${totalScore}/100`,
      change: 5,
      trend: 'up',
    },
    {
      label: 'レビュー件数',
      value: reviewCount.toLocaleString(),
      change: 128,
      trend: 'up',
    },
    {
      label: '平均評価',
      value: avgRating.toFixed(1),
      change: 0.2,
      trend: 'up',
    },
    {
      label: 'トレンドキーワード',
      value: '3件',
      trend: 'neutral',
    },
  ];

  // 実データから改善提案を生成
  const strengthsData = analysisData?.analysis?.summary?.strengths || [];
  const weaknessesData = analysisData?.analysis?.summary?.weaknesses || [];

  const recommendedActions: RecommendedAction[] = weaknessesData.slice(0, 3).map((weakness: string, index: number) => ({
    id: `${index + 1}`,
    icon: ['👥', '📅', '✨'][index] || '💡',
    title: weakness,
    description: `AIが検出した改善点: ${weakness}`,
    priority: index === 0 ? 'high' : 'medium',
  }));

  // フォールバック
  if (recommendedActions.length === 0) {
    recommendedActions.push({
      id: '1',
      icon: '💡',
      title: '継続的な改善',
      description: '現在の高評価を維持しながら、さらなる顧客満足度向上を目指しましょう。',
      priority: 'medium',
    });
  }

  const factorScores = scores || {
    taste_quality: 85,
    service: 72,
    atmosphere: 90,
    cleanliness: 88,
    value_for_money: 75,
    location_accessibility: 80,
  };

  // 競合平均スコア（エリア内の平均値）
  const competitorScores = {
    taste_quality: 75,
    service: 78,
    atmosphere: 72,
    cleanliness: 80,
    value_for_money: 70,
    location_accessibility: 75
  };

  // 実データからキーワードを取得
  const keywordsData = analysisData?.analysis?.keywords || [];
  const keywords = keywordsData.length > 0
    ? keywordsData.slice(0, 8).map((kw: any) => ({
        keyword: kw.word || kw.keyword || kw,
        count: kw.count || kw.frequency || 0
      }))
    : [
        { keyword: '美味しい', count: 89 },
        { keyword: 'おしゃれ', count: 67 },
        { keyword: '混雑', count: 54 },
        { keyword: '清潔', count: 42 },
        { keyword: '雰囲気', count: 38 },
        { keyword: 'スタッフ', count: 35 },
        { keyword: 'コーヒー', count: 32 },
        { keyword: 'アクセス', count: 28 },
      ];

  // 実データからサマリーを取得
  const summaryText = analysisData?.analysis?.summary?.overall_impression || '';
  const summary = summaryText || `全体的に高評価を獲得しています。特に味・品質と雰囲気が高く評価されており、顧客満足度の主要な要因となっています。
一方で、サービススコアが前期間比で2ポイント低下しており、混雑時の対応に課題が見られます。
ピーク時のスタッフ増員と予約システムの導入により、さらなる評価向上が期待できます。`;

  const handleApplyAction = (actionId: string) => {
    console.log('Applied action:', actionId);
    // 実際はAPI呼び出しでアクション適用
  };

  const handleExportPDF = () => {
    if (!analysisData) return;

    const exportData = {
      store: {
        name: analysisData.place.name,
        address: analysisData.place.address,
        rating: analysisData.place.rating,
        ratings_total: analysisData.place.ratings_total,
      },
      analysis: analysisData.analysis,
      analyzed_at: analysisData.analyzed_at,
    };

    exportToPDF(exportData);
  };

  const handleExportCSV = () => {
    if (!analysisData) return;

    const exportData = {
      store: {
        name: analysisData.place.name,
        address: analysisData.place.address,
        rating: analysisData.place.rating,
        ratings_total: analysisData.place.ratings_total,
      },
      analysis: analysisData.analysis,
      analyzed_at: analysisData.analyzed_at,
    };

    exportToCSV(exportData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" className="mx-auto mb-4 text-blue-500" />
          <p className="text-zinc-600">分析データを読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-zinc-200 fixed h-screen overflow-y-auto">
        <div className="p-6 border-b border-zinc-200">
          <Link href="/" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              AI
            </div>
            <span className="text-lg font-bold">Review Analyst</span>
          </Link>
        </div>
        <nav className="p-3">
          <Link href="#" className="flex items-center gap-3 px-4 py-3 mb-1 bg-blue-50 text-blue-600 rounded-lg font-semibold text-sm">
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
            </svg>
            ダッシュボード
          </Link>
          <Link href="/search" className="flex items-center gap-3 px-4 py-3 mb-1 text-zinc-600 hover:bg-zinc-100 rounded-lg font-medium text-sm">
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
            店舗検索
          </Link>
          <Link href="/history" className="flex items-center gap-3 px-4 py-3 mb-1 text-zinc-600 hover:bg-zinc-100 rounded-lg font-medium text-sm">
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            分析履歴
          </Link>
          <Link href={`/competitors/${encodeURIComponent(storeId)}`} className="flex items-center gap-3 px-4 py-3 mb-1 text-zinc-600 hover:bg-zinc-100 rounded-lg font-medium text-sm">
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
            </svg>
            競合分析
          </Link>
          <Link href={`/dashboard/${encodeURIComponent(storeId)}/reviews`} className="flex items-center gap-3 px-4 py-3 mb-1 text-zinc-600 hover:bg-zinc-100 rounded-lg font-medium text-sm">
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
            </svg>
            レビュー詳細
          </Link>
          <Link href={`/dashboard/${encodeURIComponent(storeId)}/trends`} className="flex items-center gap-3 px-4 py-3 mb-1 text-zinc-600 hover:bg-zinc-100 rounded-lg font-medium text-sm">
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"></path>
            </svg>
            時系列分析
          </Link>
          <Link href={`/dashboard/${encodeURIComponent(storeId)}/improvements`} className="flex items-center gap-3 px-4 py-3 mb-1 text-zinc-600 hover:bg-zinc-100 rounded-lg font-medium text-sm">
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
            </svg>
            改善提案
          </Link>
          <Link href="#" className="flex items-center gap-3 px-4 py-3 mb-1 text-zinc-600 hover:bg-zinc-100 rounded-lg font-medium text-sm">
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            レポート
          </Link>
          <Link href="#" className="flex items-center gap-3 px-4 py-3 mb-1 text-zinc-600 hover:bg-zinc-100 rounded-lg font-medium text-sm">
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
            </svg>
            設定
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64">
        {/* Top Bar */}
        <div className="sticky top-0 z-40 bg-white border-b border-zinc-200">
          <div className="px-8 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-zinc-900">{storeData.name}</h1>
                <div className="flex items-center gap-4 mt-1 text-sm text-zinc-600">
                  <span>📍 {storeData.address}</span>
                  <span>•</span>
                  <span>最終更新: {storeData.lastUpdated}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Select value={period} onChange={(e) => setPeriod(e.target.value as PeriodRange)}>
                  <option value="7d">過去7日間</option>
                  <option value="30d">過去30日間</option>
                  <option value="90d">過去90日間</option>
                </Select>

                {/* Export Dropdown */}
                <div className="relative" ref={exportMenuRef}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                    className="inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <FileDown className="w-4 h-4" />
                    エクスポート
                    <ChevronDown className="w-4 h-4" />
                  </Button>

                  <AnimatePresence>
                    {isExportMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-2 w-48 bg-white border border-zinc-200 rounded-lg shadow-lg py-2 z-50"
                      >
                        <button
                          onClick={() => {
                            handleExportPDF();
                            setIsExportMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 transition-colors flex items-center gap-2"
                        >
                          <FileDown className="w-4 h-4" />
                          PDFでエクスポート
                        </button>
                        <button
                          onClick={() => {
                            handleExportCSV();
                            setIsExportMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 transition-colors flex items-center gap-2"
                        >
                          <FileDown className="w-4 h-4" />
                          CSVでエクスポート
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 max-w-[80rem] mx-auto">
          {/* KPI Section */}
          <section className="mb-12">
            <h2 className="text-lg font-bold text-zinc-900 mb-4">概要</h2>
            <KpiRow kpis={kpis} />
          </section>

          {/* Recommended Actions */}
          <section className="mb-12">
            <Recommended actions={recommendedActions} onApply={handleApplyAction} />
          </section>

          {/* Factor Analysis */}
          <section className="mb-12">
            <h2 className="text-lg font-bold text-zinc-900 mb-4">6評価軸スコア分析</h2>
            <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
                {/* Radar Chart */}
                <div className="flex items-center justify-center min-h-[400px]">
                  <FactorRadarChart
                    scores={factorScores}
                    competitorScores={competitorScores}
                    showLegend={true}
                  />
                </div>

                {/* Factor List */}
                <div className="flex flex-col gap-4">
                  {Object.entries(factorScores).map(([key, value]) => {
                    const factorKey = key as keyof typeof FACTOR_LABELS;
                    const change = Math.floor(Math.random() * 10) - 3; // サンプル変化値
                    const trend = change > 0 ? 'up' : change < 0 ? 'down' : 'neutral';

                    return (
                      <div key={key} className="flex items-center justify-between p-4 bg-zinc-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-white rounded-md flex items-center justify-center text-lg">
                            {FACTOR_ICONS[factorKey]}
                          </div>
                          <span className="text-sm font-semibold text-zinc-900">
                            {FACTOR_LABELS[factorKey]}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-2xl font-bold text-zinc-900">{typeof value === 'number' ? value : String(value)}</span>
                          <Badge variant={trend === 'up' ? 'positive' : trend === 'down' ? 'negative' : 'neutral'}>
                            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '±'} {Math.abs(change)}pt
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Insights Section */}
          <section className="mb-12">
            <h2 className="text-lg font-bold text-zinc-900 mb-4">インサイト</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Strengths */}
              <div className="bg-white border border-zinc-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-lg">✨</span>
                  </div>
                  <h3 className="text-base font-semibold text-zinc-900">強み</h3>
                </div>
                <ul className="space-y-2">
                  {strengthsData && strengthsData.length > 0 ? (
                    strengthsData.map((strength: string, index: number) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-zinc-700">
                        <span className="text-green-600 mt-0.5">✓</span>
                        <span>{strength}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-zinc-500">分析中...</li>
                  )}
                </ul>
              </div>

              {/* Weaknesses */}
              <div className="bg-white border border-zinc-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span className="text-lg">⚠️</span>
                  </div>
                  <h3 className="text-base font-semibold text-zinc-900">改善点</h3>
                </div>
                <ul className="space-y-2">
                  {weaknessesData && weaknessesData.length > 0 ? (
                    weaknessesData.map((weakness: string, index: number) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-zinc-700">
                        <span className="text-orange-600 mt-0.5">!</span>
                        <span>{weakness}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-zinc-500">分析中...</li>
                  )}
                </ul>
              </div>
            </div>
          </section>

          {/* Summary & Keywords */}
          <section>
            <h2 className="text-lg font-bold text-zinc-900 mb-4">分析サマリー</h2>
            <div className="bg-white border border-zinc-200 rounded-xl p-6">
              <p className="text-sm text-zinc-600 leading-relaxed mb-4">
                {summary}
              </p>
              <h3 className="text-sm font-semibold text-zinc-900 mb-3">頻出キーワード</h3>
              <div className="flex flex-wrap gap-2">
                {keywords.map((kw: { keyword: string; count: number }, index: number) => (
                  <Chip
                    key={`${kw.keyword}-${index}`}
                    active={selectedKeyword === kw.keyword}
                    onClick={() => setSelectedKeyword(selectedKeyword === kw.keyword ? null : kw.keyword)}
                  >
                    {kw.keyword} ({kw.count}件)
                  </Chip>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
