import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/Providers';

export const metadata: Metadata = {
  title: 'InsightBase — 口コミ×地図で"良い場所"が分かるAI分析ツール',
  description: 'InsightBase — 口コミ×地図で"良い場所"が分かるAI分析ツール。店舗のレビュー分析、競合分析、立地分析をAIが自動化します。',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
