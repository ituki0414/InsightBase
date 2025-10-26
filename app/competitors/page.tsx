'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2, HelpCircle } from 'lucide-react';
import Link from 'next/link';

export default function CompetitorsPage() {
  const router = useRouter();
  const [placeId, setPlaceId] = useState('');
  const [targetName, setTargetName] = useState('');
  const [targetArea, setTargetArea] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Advanced options
  const [radiusKm, setRadiusKm] = useState(2.5);
  const [maxCandidates, setMaxCandidates] = useState(200);
  const [finalCount, setFinalCount] = useState(25);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Validate Place ID format
      if (!placeId.match(/^ChI[A-Za-z0-9_-]+$/)) {
        setError('有効なPlace IDを入力してください（例: ChIJLQwOzj2LGGARByjqh8PfRQU）');
        setIsLoading(false);
        return;
      }

      console.log('🚀 Generating competitors for:', placeId);

      // Call generate API
      const response = await fetch('/api/competitors/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          placeId,
          targetName: targetName || undefined,
          targetArea: targetArea || undefined,
          options: {
            radiusKm,
            maxCandidates,
            finalCount
          }
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || '競合生成に失敗しました');
        setIsLoading(false);
        return;
      }

      // Redirect to results page
      console.log('✅ Job created:', data.jobId);
      router.push(`/competitors/${data.jobId}`);

    } catch (err: any) {
      console.error('❌ Error:', err);
      setError(err.message || '競合生成中にエラーが発生しました');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">競合分析</h1>
            <p className="text-xs text-gray-500">Place IDから自動的に競合店舗を検出・分類</p>
          </div>
          <Link
            href="https://developers.google.com/maps/documentation/places/web-service/place-id"
            target="_blank"
            className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Place IDとは？
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Input Panel */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <form onSubmit={handleGenerate} className="space-y-6">
            {/* Place ID - Required */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                Place ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={placeId}
                onChange={(e) => setPlaceId(e.target.value)}
                placeholder="例: ChIJLQwOzj2LGGARByjqh8PfRQU"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors font-mono text-sm"
                required
                disabled={isLoading}
              />
              <p className="mt-1 text-xs text-gray-500">
                Google Maps URLまたはPlace IDを入力してください
              </p>
            </div>

            {/* Target Name - Optional */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                対象店舗名 <span className="text-gray-400 font-normal">(任意)</span>
              </label>
              <input
                type="text"
                value={targetName}
                onChange={(e) => setTargetName(e.target.value)}
                placeholder="例: RIKRI BREWING"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                disabled={isLoading}
              />
            </div>

            {/* Target Area - Optional */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                所在地・最寄駅 <span className="text-gray-400 font-normal">(任意)</span>
              </label>
              <input
                type="text"
                value={targetArea}
                onChange={(e) => setTargetArea(e.target.value)}
                placeholder="例: 学芸大学駅"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                disabled={isLoading}
              />
            </div>

            {/* Advanced Settings */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                {showAdvanced ? '▼' : '▶'} 高度な設定
              </button>

              {showAdvanced && (
                <div className="mt-3 p-3 bg-gray-50 rounded-md space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        検索半径 (km)
                      </label>
                      <input
                        type="number"
                        value={radiusKm}
                        onChange={(e) => setRadiusKm(parseFloat(e.target.value))}
                        step="0.1"
                        min="0.5"
                        max="10"
                        className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md text-sm"
                        disabled={isLoading}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        候補数上限
                      </label>
                      <input
                        type="number"
                        value={maxCandidates}
                        onChange={(e) => setMaxCandidates(parseInt(e.target.value))}
                        step="10"
                        min="50"
                        max="500"
                        className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md text-sm"
                        disabled={isLoading}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        最終結果数
                      </label>
                      <input
                        type="number"
                        value={finalCount}
                        onChange={(e) => setFinalCount(parseInt(e.target.value))}
                        step="5"
                        min="10"
                        max="50"
                        className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md text-sm"
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3">
                <p className="text-xs text-red-700">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !placeId}
              className="w-full bg-blue-600 text-white font-medium py-2.5 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  競合を生成中...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  競合を生成
                </>
              )}
            </button>
          </form>
        </div>

        {/* Example Section */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-900 mb-2">使い方の例</h3>
          <ol className="space-y-1.5 text-xs text-gray-600">
            <li className="flex gap-2">
              <span className="font-semibold text-gray-700">1.</span>
              <span>Google Mapsで分析したい店舗を検索</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold text-gray-700">2.</span>
              <span>URLからPlace IDをコピー、または直接URLを貼り付け</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold text-gray-700">3.</span>
              <span>「競合を生成」をクリック</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold text-gray-700">4.</span>
              <span>20-30件の競合店舗が自動的に3分類されて表示されます</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
