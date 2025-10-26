'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, MapPin, Loader2, ArrowLeft } from 'lucide-react';

export default function UrlSearchPage() {
  const router = useRouter();
  const [mapsUrl, setMapsUrl] = useState('');
  const [category, setCategory] = useState('craft_beer');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Validate input (URL or place_id)
      const isUrl = mapsUrl.includes('google.com/maps') || mapsUrl.includes('goo.gl');
      const isPlaceId = /^ChI[A-Za-z0-9_-]+$/.test(mapsUrl) || /^0x[a-f0-9]+:[a-z0-9]+$/i.test(mapsUrl);

      if (!isUrl && !isPlaceId) {
        setError('有効なGoogle Maps URLまたはPlace ID（ChI...）を入力してください');
        setIsLoading(false);
        return;
      }

      console.log('🔍 Detecting competitors from:', isPlaceId ? 'Place ID' : 'URL', mapsUrl);

      // Call API
      const response = await fetch('/api/competitors-v2/from-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          maps_url: mapsUrl,
          category,
          maxResults: 20
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || '競合検出に失敗しました');
        setIsLoading(false);
        return;
      }

      console.log('✅ Detection complete, redirecting...');

      // Redirect to results page
      router.push(`/competitors-v2/${data.target_store.place_id}`);
    } catch (err: any) {
      console.error('❌ Error:', err);
      setError(err.message || '競合検出中にエラーが発生しました');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link
            href="/search"
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            検索ページに戻る
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Title */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <MapPin className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Google Maps URLで競合検出
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Google MapsのURLを入力するだけで、精密な競合店舗分析レポートを自動生成します
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* URL Input */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Google Maps URL または Place ID
              </label>
              <input
                type="text"
                value={mapsUrl}
                onChange={(e) => setMapsUrl(e.target.value)}
                placeholder="ChIJlzNRKzP1GGARAf5vQP5_DDI または https://maps.app.goo.gl/xxxxx"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
                disabled={isLoading}
              />
              <p className="mt-2 text-sm text-gray-500">
                <strong>2つの方法で入力可能：</strong><br/>
                1️⃣ Google MapsのURLをコピーして貼り付け<br/>
                2️⃣ Place ID（ChI...）を直接入力
              </p>
            </div>

            {/* Category Select */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                業種カテゴリー
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                disabled={isLoading}
              >
                <option value="craft_beer">クラフトビール・バー</option>
                <option value="restaurant">レストラン</option>
                <option value="cafe">カフェ</option>
                <option value="retail">小売店</option>
              </select>
              <p className="mt-2 text-sm text-gray-500">
                店舗の業種を選択してください（競合検出アルゴリズムが最適化されます）
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !mapsUrl}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-4 px-6 rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  競合を検出中...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  競合を検出する
                </>
              )}
            </button>
          </form>
        </div>

        {/* How to use */}
        <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4">📝 使い方</h3>

          <div className="mb-6">
            <h4 className="font-semibold text-gray-800 mb-2">🌐 方法1: Google Maps URLから検出</h4>
            <ol className="space-y-3 text-sm text-gray-700 ml-4">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                  1
                </span>
                <span>
                  Google Mapsで競合分析したい店舗を検索し、店舗ページを開きます
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                  2
                </span>
                <span>
                  ブラウザのアドレスバーからURLをコピー（短縮URLでも可）
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                  3
                </span>
                <span>
                  上のフォームにURLを貼り付けて「競合を検出する」をクリック
                </span>
              </li>
            </ol>
          </div>

          <div>
            <h4 className="font-semibold text-gray-800 mb-2">🔑 方法2: Place IDから直接検出</h4>
            <ol className="space-y-3 text-sm text-gray-700 ml-4">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                  1
                </span>
                <span>
                  Place ID（ChI...形式）を入力欄に貼り付け
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                  2
                </span>
                <span>
                  業種を選択して「競合を検出する」をクリック
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                  3
                </span>
                <span>
                  数秒で精密な競合分析レポートが自動生成されます
                </span>
              </li>
            </ol>
            <p className="text-xs text-gray-600 mt-3 ml-4">
              💡 <strong>ヒント：</strong>Place IDはURLより簡潔で、APIやデータベースでの管理に最適です
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-3">
              <span className="text-2xl">🎯</span>
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">高精度検出</h4>
            <p className="text-sm text-gray-600">
              Precision@10 ≥ 0.88の高精度アルゴリズム
            </p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mb-3">
              <span className="text-2xl">📊</span>
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">3段階分類</h4>
            <p className="text-sm text-gray-600">
              直接競合・地域競合・目的地型を自動分類
            </p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-full mb-3">
              <span className="text-2xl">⚡</span>
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">即座にレポート</h4>
            <p className="text-sm text-gray-600">
              URLを入力するだけで数秒でレポート生成
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
