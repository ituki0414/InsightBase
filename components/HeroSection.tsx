// components/HeroSection.tsx
'use client';

import React from 'react';
import { SearchBar } from './SearchBar';

interface HeroSectionProps {
  searchQuery: string;
  isSearching: boolean;
  onSearchChange: (value: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
}

export function HeroSection({
  searchQuery,
  isSearching,
  onSearchChange,
  onSearchSubmit,
}: HeroSectionProps) {
  return (
    <section className="pt-32 pb-20 px-6">
      <div className="max-w-5xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center space-x-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-full text-sm font-medium mb-8">
          <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></span>
          <span>Powered by Claude 3.5 Sonnet</span>
        </div>

        {/* Main Title */}
        <h1 className="apple-title text-gray-900 mb-6 max-w-4xl mx-auto">
          店舗レビューを
          <br />
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            AIで分析
          </span>
        </h1>

        {/* Subtitle */}
        <p className="apple-body max-w-2xl mx-auto mb-12">
          Googleレビューを6つの因子で分析し、具体的な改善提案を提供。
          <br />
          データドリブンな経営判断をサポートします。
        </p>

        {/* Search Bar */}
        <div className="mb-16">
          <SearchBar
            value={searchQuery}
            onChange={onSearchChange}
            onSubmit={onSearchSubmit}
            isSearching={isSearching}
          />
        </div>

        {/* Demo Preview */}
        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-r from-blue-600 to-purple-600 opacity-10 blur-3xl"></div>
          <div className="relative apple-card p-8">
            <img
              src="/api/placeholder/1200/600"
              alt="Dashboard Preview"
              className="w-full h-auto rounded-xl"
              style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
