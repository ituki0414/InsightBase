// app/page.tsx - New Landing Page (4-step workflow implementation)

'use client';

import { useEffect } from 'react';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { FeaturesGrid } from '@/components/landing/FeaturesGrid';
import { PricingSection } from '@/components/landing/PricingSection';
import Link from 'next/link';

export default function Home() {
  // Initialize scheduler on app startup
  useEffect(() => {
    const initScheduler = async () => {
      try {
        await fetch('/api/automation/init');
        console.log('✅ Scheduler initialized');
      } catch (error) {
        console.error('Failed to initialize scheduler:', error);
      }
    };

    initScheduler();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <LandingNavbar />
      <HeroSection />

      {/* Announcement Banner */}
      <section className="bg-gradient-to-r from-blue-50 to-indigo-50 border-y border-blue-100 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-3 text-sm">
            <span className="text-2xl">🎉</span>
            <p className="text-zinc-700">
              <span className="font-semibold">新機能：</span>
              比較PDF v2 をリリースしました
            </p>
            <a
              href="#news"
              className="text-blue-600 font-semibold hover:text-blue-700 underline"
            >
              詳細を見る →
            </a>
          </div>
        </div>
      </section>

      {/* Phase Cards (導入フェーズ別おすすめ) */}
      <section className="py-16 md:py-20 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 mb-4">
              導入フェーズ別おすすめ
            </h2>
            <p className="text-lg text-zinc-600">
              あなたのビジネス段階に合わせた活用方法
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {[
              {
                phase: '導入期',
                title: '6つの評価軸で店舗力をスコア化',
                description:
                  '味・接客・清潔感など、主要6項目で自店舗の強みと弱みを可視化。競合との違いをマップで確認し、次に伸ばすポイントを明確に。',
              },
              {
                phase: '成長期',
                title: '週次レポ/SlackでPDCA自動化',
                description:
                  'トレンド変化を週次で自動配信。改善施策の効果測定をリアルタイムで追跡。',
              },
              {
                phase: '拡大期',
                title: '立地Light/需要ギャップ可視化',
                description:
                  '新規出店候補エリアの需要分析。レビュー空白地帯や高評価獲得ポテンシャルを発見。',
              },
            ].map((item) => (
              <div
                key={item.phase}
                className="bg-white border border-zinc-200 rounded-xl p-6 hover:border-blue-200 hover:shadow-md transition-all duration-300"
              >
                <div className="inline-block px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full mb-4">
                  {item.phase}
                </div>
                <h3 className="text-lg font-semibold text-zinc-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed mb-4">
                  {item.description}
                </p>
                <a
                  href="#features"
                  className="inline-flex items-center text-sm font-semibold text-blue-500 hover:text-blue-600"
                >
                  詳細を見る →
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Integration Badges (対応データ) */}
      <section id="integrations" className="py-12 bg-white border-y border-zinc-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-zinc-900 mb-2">対応データ / 連携</h3>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {[
              'Google Maps / Places',
              'Instagram (UGC)',
              'Facebook (Reviews)',
              '自社CSV / API',
            ].map((integration) => (
              <div
                key={integration}
                className="px-6 py-3 bg-zinc-50 border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-100 transition-colors duration-200"
              >
                {integration}
              </div>
            ))}
          </div>
        </div>
      </section>

      <FeaturesGrid />

      {/* Trust Section (導入実績・信頼) */}
      <section className="py-12 bg-zinc-50 border-y border-zinc-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl mb-2">🏆</div>
              <div className="text-sm font-semibold text-zinc-900">受賞実績</div>
              <div className="text-xs text-zinc-600 mt-1">Good Design Award 2024</div>
            </div>
            <div>
              <div className="text-4xl mb-2">📊</div>
              <div className="text-sm font-semibold text-zinc-900">導入企業数</div>
              <div className="text-xs text-zinc-600 mt-1">1,000+ 社</div>
            </div>
            <div>
              <div className="text-4xl mb-2">💬</div>
              <div className="text-sm font-semibold text-zinc-900">メディア掲載</div>
              <div className="text-xs text-zinc-600 mt-1">日経新聞、TechCrunch</div>
            </div>
            <div>
              <div className="text-4xl mb-2">⭐</div>
              <div className="text-sm font-semibold text-zinc-900">レビュー平均</div>
              <div className="text-xs text-zinc-600 mt-1">4.8 / 5.0</div>
            </div>
          </div>
        </div>
      </section>

      {/* Case Studies (導入事例) */}
      <section id="cases" className="py-16 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 mb-4">
              導入事例
            </h2>
            <p className="text-lg text-zinc-600">
              実際の改善事例をご紹介
            </p>
          </div>

          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-50 to-white border border-blue-100 rounded-xl p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <div className="text-sm font-semibold text-blue-600 mb-2">
                    飲食チェーンA社
                  </div>
                  <h3 className="text-xl font-bold text-zinc-900 mb-2">
                    ★3.8→4.2、来店+18%（評価軸の弱点を補強）
                  </h3>
                  <p className="text-sm text-zinc-600">
                    接客スコアが低いことを発見し、スタッフ研修を実施。3ヶ月で評価が大幅改善。
                  </p>
                </div>
                <a
                  href="#case-detail-a"
                  className="inline-flex items-center px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors duration-200"
                >
                  詳細を見る →
                </a>
              </div>
            </div>

            <div className="bg-gradient-to-r from-indigo-50 to-white border border-indigo-100 rounded-xl p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <div className="text-sm font-semibold text-indigo-600 mb-2">
                    小売チェーンB社
                  </div>
                  <h3 className="text-xl font-bold text-zinc-900 mb-2">
                    週次レポ＋Slackで作業時間50%削減
                  </h3>
                  <p className="text-sm text-zinc-600">
                    手動集計から自動レポート配信に切り替え。改善提案も自動化で効率アップ。
                  </p>
                </div>
                <a
                  href="#case-detail-b"
                  className="inline-flex items-center px-6 py-3 bg-indigo-500 text-white font-semibold rounded-lg hover:bg-indigo-600 transition-colors duration-200"
                >
                  詳細を見る →
                </a>
              </div>
            </div>
          </div>

          <div className="text-center mt-8">
            <a
              href="#all-cases"
              className="inline-flex items-center gap-2 text-blue-500 font-semibold hover:text-blue-600 transition-colors duration-200"
            >
              事例一覧を見る →
            </a>
          </div>
        </div>
      </section>

      <PricingSection />

      {/* FAQ Section */}
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 mb-4">
              よくある質問
            </h2>
          </div>

          <div className="space-y-4">
            {[
              {
                q: 'Google規約は大丈夫？',
                a: '派生指標（スコア・評価値）のみ保存し、原文レビューは都度API取得するため、Google Places API規約に準拠しています。',
              },
              {
                q: 'レビューが少ない店舗でも使える？',
                a: 'ベイズ補正＋Wilson区間により、少レビューでも信頼区間付きで評価可能。過大評価を防ぎます。',
              },
              {
                q: '必要なデータは？',
                a: 'Google Placesが基本。UGC（Instagram等）や自社CSVを追加することで精度が向上します。',
              },
              {
                q: '多店舗の自動化は？',
                a: '週次レポート・トレンド検知・Slack通知により、複数店舗の運用を効率化できます。',
              },
            ].map((faq, index) => (
              <details
                key={index}
                className="bg-zinc-50 border border-zinc-200 rounded-lg p-6 hover:border-blue-200 transition-colors duration-200"
              >
                <summary className="text-lg font-semibold text-zinc-900 cursor-pointer">
                  {faq.q}
                </summary>
                <p className="mt-4 text-sm text-zinc-600 leading-relaxed">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section id="signup" className="py-16 md:py-24 bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4">
            レビューの"中身"で勝つ時代へ。
          </h2>
          <p className="text-lg md:text-xl mb-8 opacity-90">
            今すぐ無料で試して、次の一手を地図で見よう。
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-zinc-100 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              無料ではじめる
            </a>
            <a
              href="#resources"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-all duration-200"
            >
              資料をダウンロード
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-zinc-900 text-zinc-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-8">
            <div>
              <h4 className="text-sm font-semibold text-white mb-3">機能</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="#features" className="hover:text-white transition-colors">評価軸分析</Link></li>
                <li><Link href="#features" className="hover:text-white transition-colors">地図ヒート</Link></li>
                <li><Link href="#features" className="hover:text-white transition-colors">競合比較</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-3">料金</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="#pricing" className="hover:text-white transition-colors">プラン一覧</Link></li>
                <li><Link href="#pricing" className="hover:text-white transition-colors">無料トライアル</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-3">事例</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="#cases" className="hover:text-white transition-colors">飲食業界</Link></li>
                <li><Link href="#cases" className="hover:text-white transition-colors">小売業界</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-3">会社</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/about" className="hover:text-white transition-colors">会社概要</Link></li>
                <li><Link href="/careers" className="hover:text-white transition-colors">採用情報</Link></li>
                <li><Link href="/blog" className="hover:text-white transition-colors">ブログ</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-3">法務</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/terms" className="hover:text-white transition-colors">利用規約</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors">プライバシー</Link></li>
                <li><Link href="/law" className="hover:text-white transition-colors">特商法</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm">
              &copy; 2025 InsightBase. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-sm hover:text-white transition-colors">EN</a>
              <span className="text-zinc-700">|</span>
              <a href="#" className="text-sm font-semibold text-white">JA</a>
              <span className="text-zinc-700">|</span>
              <div className="flex gap-4">
                <a href="#" className="hover:text-white transition-colors">Twitter</a>
                <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
