// app/bulk-analysis/page.tsx - Bulk Store Analysis Page

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Upload, Download, AlertCircle, CheckCircle2, FileText, TrendingUp, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface StoreInput {
  place_id: string;
  custom_name?: string;
}

interface AnalysisResult {
  place_id: string;
  custom_name?: string;
  name: string;
  address: string;
  rating: number;
  ratings_total: number;
  analysis: any;
  analyzed_at: string;
}

export default function BulkAnalysisPage() {
  const router = useRouter();
  const [stores, setStores] = useState<StoreInput[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<AnalysisResult[] | null>(null);
  const [errors, setErrors] = useState<any[]>([]);
  const [comparison, setComparison] = useState<any>(null);
  const [progress, setProgress] = useState(0);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      parseCSV(text);
    };
    reader.readAsText(file);
  };

  const parseCSV = (csvText: string) => {
    const lines = csvText.split('\n').filter((line) => line.trim());
    const parsedStores: StoreInput[] = [];

    // ヘッダー行をスキップ
    for (let i = 1; i < lines.length; i++) {
      const [place_id, custom_name] = lines[i].split(',').map((s) => s.trim());
      if (place_id) {
        parsedStores.push({
          place_id,
          custom_name: custom_name || undefined,
        });
      }
    }

    if (parsedStores.length === 0) {
      alert('CSVファイルに有効なデータが見つかりませんでした。');
      return;
    }

    if (parsedStores.length > 10) {
      alert('一度に分析できるのは最大10店舗です。');
      return;
    }

    setStores(parsedStores);
  };

  const handleManualInput = () => {
    const input = prompt('Place IDを入力してください（カンマ区切りで複数可）:');
    if (!input) return;

    const placeIds = input.split(',').map((id) => id.trim()).filter((id) => id);
    if (placeIds.length === 0) return;

    if (placeIds.length > 10) {
      alert('一度に分析できるのは最大10店舗です。');
      return;
    }

    setStores(placeIds.map((place_id) => ({ place_id })));
  };

  const startAnalysis = async () => {
    if (stores.length === 0) {
      alert('分析する店舗を追加してください。');
      return;
    }

    setIsAnalyzing(true);
    setProgress(0);
    setResults(null);
    setErrors([]);
    setComparison(null);

    try {
      const response = await fetch('/api/analyze/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stores }),
      });

      if (!response.ok) {
        throw new Error('Bulk analysis failed');
      }

      const data = await response.json();
      setResults(data.results);
      setErrors(data.errors);
      setComparison(data.comparison);
      setProgress(100);
    } catch (error) {
      console.error('Bulk analysis error:', error);
      alert('一括分析中にエラーが発生しました。');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const downloadSampleCSV = () => {
    const csvContent = `place_id,custom_name\nChIJN1t_tDeuEmsRUsoyG83frY4,サンプル店舗1\nChIJP3Sa8ziYEmsRUKgyFmh9AQM,サンプル店舗2`;
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bulk_analysis_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportResults = () => {
    if (!results) return;

    const csvContent = [
      ['店舗名', '住所', '評価', 'レビュー数', '味・品質', 'サービス', '雰囲気', '清潔さ', 'コスパ', '立地'].join(','),
      ...results.map((r) =>
        [
          r.name,
          r.address,
          r.rating,
          r.ratings_total,
          r.analysis.scores.taste_quality,
          r.analysis.scores.service,
          r.analysis.scores.atmosphere,
          r.analysis.scores.cleanliness,
          r.analysis.scores.value_for_money,
          r.analysis.scores.location_accessibility,
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bulk_analysis_results_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <div className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link
            href="/search"
            className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            戻る
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-blue-600" />
              複数店舗の一括分析
            </h1>
            <p className="text-sm text-zinc-600 mt-1">CSVファイルから複数店舗を一度に分析</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload Section */}
        {!results && (
          <div className="space-y-6">
            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <h2 className="text-base font-bold text-zinc-900 mb-3">使い方</h2>
              <ol className="space-y-2 text-sm text-zinc-700">
                <li className="flex items-start gap-2">
                  <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                    1
                  </span>
                  <span>サンプルCSVをダウンロードしてフォーマットを確認</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                    2
                  </span>
                  <span>分析したい店舗のPlace IDを記入（最大10店舗）</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                    3
                  </span>
                  <span>CSVファイルをアップロードして分析開始</span>
                </li>
              </ol>
            </div>

            {/* Download Template */}
            <div className="bg-white border border-zinc-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-zinc-900">CSVテンプレート</h3>
                <button
                  onClick={downloadSampleCSV}
                  className="flex items-center gap-2 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-lg text-sm font-medium transition-colors"
                >
                  <Download className="w-4 h-4" />
                  サンプルをダウンロード
                </button>
              </div>
              <p className="text-sm text-zinc-600">
                CSVフォーマット: <code className="bg-zinc-100 px-2 py-1 rounded text-xs">place_id,custom_name</code>
              </p>
            </div>

            {/* Upload Area */}
            <div className="bg-white border border-zinc-200 rounded-xl p-8">
              <div className="flex flex-col items-center justify-center gap-4">
                <Upload className="w-12 h-12 text-zinc-400" />
                <div className="text-center">
                  <h3 className="text-base font-semibold text-zinc-900 mb-1">CSVファイルをアップロード</h3>
                  <p className="text-sm text-zinc-600">または手動でPlace IDを入力</p>
                </div>
                <div className="flex gap-3">
                  <label className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm cursor-pointer transition-colors">
                    <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                    CSVをアップロード
                  </label>
                  <button
                    onClick={handleManualInput}
                    className="px-6 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-lg font-medium text-sm transition-colors"
                  >
                    手動入力
                  </button>
                </div>
              </div>

              {/* Store List */}
              {stores.length > 0 && (
                <div className="mt-6 pt-6 border-t border-zinc-200">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-zinc-900">追加された店舗 ({stores.length})</h4>
                    <button
                      onClick={() => setStores([])}
                      className="text-xs text-red-600 hover:text-red-700 font-medium"
                    >
                      クリア
                    </button>
                  </div>
                  <ul className="space-y-2 mb-4">
                    {stores.map((store, index) => (
                      <li key={index} className="flex items-center justify-between bg-zinc-50 rounded px-3 py-2">
                        <span className="text-sm text-zinc-700">
                          {store.custom_name || store.place_id.substring(0, 20)}...
                        </span>
                        <button
                          onClick={() => setStores(stores.filter((_, i) => i !== index))}
                          className="text-xs text-zinc-500 hover:text-red-600"
                        >
                          削除
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={startAnalysis}
                    disabled={isAnalyzing}
                    className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isAnalyzing ? '分析中...' : '分析開始'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Analysis Progress */}
        <AnimatePresence>
          {isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white border border-zinc-200 rounded-xl p-8"
            >
              <div className="text-center">
                <motion.div
                  className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
                <h3 className="text-lg font-bold text-zinc-900 mb-2">分析中...</h3>
                <p className="text-sm text-zinc-600">各店舗のレビューをAIで分析しています</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        {results && (
          <div className="space-y-6">
            {/* Summary */}
            <div className="bg-white border border-zinc-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-zinc-900">分析完了</h2>
                <div className="flex gap-2">
                  <button
                    onClick={exportResults}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    CSVエクスポート
                  </button>
                  <button
                    onClick={() => {
                      setResults(null);
                      setStores([]);
                    }}
                    className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-lg text-sm font-medium transition-colors"
                  >
                    新規分析
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-xs font-medium text-green-800">成功</span>
                  </div>
                  <p className="text-2xl font-bold text-green-900">{results.length}</p>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <span className="text-xs font-medium text-red-800">失敗</span>
                  </div>
                  <p className="text-2xl font-bold text-red-900">{errors.length}</p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-medium text-blue-800">合計</span>
                  </div>
                  <p className="text-2xl font-bold text-blue-900">{stores.length}</p>
                </div>
              </div>
            </div>

            {/* Comparison Insights */}
            {comparison && (
              <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-xl p-6">
                <h3 className="text-base font-bold text-zinc-900 mb-4">比較分析インサイト</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-900 mb-2">トップパフォーマー</h4>
                    <p className="text-sm text-zinc-700">{comparison.top_performer}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-900 mb-2">主な差別化要因</h4>
                    <ul className="space-y-1">
                      {comparison.key_differentiators.map((diff: string, index: number) => (
                        <li key={index} className="text-sm text-zinc-700 flex items-start gap-2">
                          <span className="text-purple-600">•</span>
                          {diff}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-900 mb-2">市場インサイト</h4>
                    <p className="text-sm text-zinc-700">{comparison.market_insights}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Store Results */}
            <div className="space-y-4">
              <h3 className="text-base font-bold text-zinc-900">店舗別分析結果</h3>
              {results.map((result, index) => (
                <div key={index} className="bg-white border border-zinc-200 rounded-xl p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-bold text-zinc-900">{result.name}</h4>
                      <p className="text-sm text-zinc-600">{result.address}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-zinc-900">{result.rating}⭐</div>
                      <p className="text-xs text-zinc-600">{result.ratings_total}件</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {Object.entries(result.analysis.scores).map(([key, value]) => (
                      <div key={key} className="bg-zinc-50 rounded-lg p-3">
                        <p className="text-xs text-zinc-600 mb-1">
                          {key === 'taste_quality'
                            ? '味・品質'
                            : key === 'service'
                            ? 'サービス'
                            : key === 'atmosphere'
                            ? '雰囲気'
                            : key === 'cleanliness'
                            ? '清潔さ'
                            : key === 'value_for_money'
                            ? 'コスパ'
                            : '立地'}
                        </p>
                        <p className="text-xl font-bold text-zinc-900">{value as number}</p>
                      </div>
                    ))}
                  </div>
                  <Link
                    href={`/dashboard/${encodeURIComponent(result.place_id)}`}
                    className="mt-4 inline-block text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    詳細を見る →
                  </Link>
                </div>
              ))}
            </div>

            {/* Errors */}
            {errors.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                <h3 className="text-base font-bold text-red-900 mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  分析エラー
                </h3>
                <ul className="space-y-2">
                  {errors.map((error, index) => (
                    <li key={index} className="text-sm text-red-700">
                      {error.name}: {error.error}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
