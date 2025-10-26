'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Shield, TrendingUp } from 'lucide-react';

export const HeroSection = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // 検索ページに遷移
    router.push('/search');
  };

  const handleCTAClick = (href: string) => {
    if (href.startsWith('#')) {
      const element = document.querySelector(href);
      if (element) {
        const navbarHeight = 64;
        const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - navbarHeight;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }
  };

  return (
    <section className="relative bg-gradient-to-b from-zinc-50 to-white py-16 md:py-24 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-blue-50 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-indigo-50 rounded-full opacity-20 blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 text-blue-700 rounded-full text-sm font-semibold mb-6"
        >
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          企業・自治体でも安心の合法API
          <span className="text-zinc-300">|</span>
          ベイズ補正×Wilson区間で安定スコア
        </motion.div>

        {/* Main Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
          className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-zinc-900 leading-tight mb-4"
        >
          レビュー×地図で
          <span className="text-blue-500">"良い場所"</span>
          が分かる。
          <br className="hidden sm:block" />
          出店と運営を、データで即決。
        </motion.h1>

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
          className="text-base sm:text-lg md:text-xl text-zinc-600 max-w-3xl mx-auto mb-8 leading-relaxed"
        >
          GoogleレビューをAIが6つの評価軸で分析（味/接客/雰囲気/清潔/コスパ/速度）。
          <br className="hidden sm:block" />
          地図ヒートで競合を可視化。
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.3, ease: 'easeOut' }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
        >
          <motion.button
            onClick={() => router.push('/search')}
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-blue-500 rounded-lg hover:bg-blue-600 shadow-sm hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-blue-500/20"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            無料ではじめる
          </motion.button>
          <motion.button
            onClick={() => handleCTAClick('#resources')}
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 hover:border-zinc-300 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-zinc-500/20"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            資料をダウンロード
          </motion.button>
          <motion.a
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-medium text-zinc-600 hover:text-blue-500 transition-colors duration-200 focus:outline-none focus:ring-4 focus:ring-zinc-500/20 rounded-lg"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            ログイン →
          </motion.a>
        </motion.div>

        {/* Mock Visualization Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.4, ease: 'easeOut' }}
          className="max-w-5xl mx-auto"
        >
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-lg p-6 md:p-8">
            <div className="flex flex-col md:flex-row items-start gap-6">
              {/* Mock Map */}
              <div className="flex-1 w-full">
                <div className="aspect-video bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20"></div>
                  <div className="relative z-10 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm border border-zinc-200 mb-3">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span className="text-sm font-semibold text-zinc-900">渋谷エリア</span>
                    </div>
                    <div className="text-xs text-zinc-600">地図ヒートマップ（デモ）</div>
                  </div>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="w-full md:w-64 space-y-3">
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.6 }}
                  className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-blue-700">接客スコア</span>
                    <TrendingUp size={14} className="text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-blue-900 mb-1">82.5</div>
                  <div className="flex items-center gap-1 text-xs">
                    <span className="text-green-600 font-semibold">↑ +12%</span>
                    <span className="text-blue-700">vs 先月</span>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.7 }}
                  className="bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-indigo-700">レビュー数</span>
                    <Shield size={14} className="text-indigo-600" />
                  </div>
                  <div className="text-2xl font-bold text-indigo-900 mb-1">1,234</div>
                  <div className="text-xs text-indigo-700">信頼度: 高</div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.8 }}
                  className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-purple-700">競合比較</span>
                  </div>
                  <div className="text-2xl font-bold text-purple-900 mb-1">上位 8%</div>
                  <div className="text-xs text-purple-700">エリア内順位</div>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
