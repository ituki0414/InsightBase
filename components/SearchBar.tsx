// components/SearchBar.tsx
'use client';

import React from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isSearching: boolean;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  isSearching,
  placeholder = '店舗名または住所を入力...',
}: SearchBarProps) {
  return (
    <form onSubmit={onSubmit} className="max-w-2xl mx-auto">
      <div className="apple-card p-2 flex items-center space-x-4 hover:shadow-xl transition-all">
        <Search className="w-6 h-6 text-gray-400 ml-4" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-2 py-3 text-lg outline-none"
        />
        <button
          type="submit"
          disabled={isSearching || !value}
          className="apple-button whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSearching ? '検索中...' : '分析開始'}
        </button>
      </div>
    </form>
  );
}
