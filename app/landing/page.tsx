'use client';

// app/landing/page.tsx
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { FeaturesSection } from '@/components/FeaturesSection';
import { StatsSection } from '@/components/StatsSection';
import { CTASection } from '@/components/CTASection';
import { Footer } from '@/components/Footer';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* ナビゲーション */}
      <LandingNavbar />

      {/* ヒーローセクション */}
      <HeroSection />

      {/* 機能セクション */}
      <section id="features" className="scroll-mt-16">
        <FeaturesSection />
      </section>

      {/* 統計セクション */}
      <StatsSection />

      {/* CTAセクション */}
      <section id="signup" className="scroll-mt-16">
        <CTASection />
      </section>

      {/* フッター */}
      <Footer />
    </div>
  );
}
