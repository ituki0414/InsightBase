// components/Navigation.tsx
import React from 'react';

export function Navigation() {
  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-xl z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">🎯</span>
          </div>
          <span className="text-xl font-semibold text-gray-900">ReviewAI</span>
        </div>

        <div className="hidden md:flex items-center space-x-8">
          <a href="#features" className="text-sm text-gray-600 hover:text-gray-900 transition">
            機能
          </a>
          <a href="#pricing" className="text-sm text-gray-600 hover:text-gray-900 transition">
            料金
          </a>
          <a href="#about" className="text-sm text-gray-600 hover:text-gray-900 transition">
            About
          </a>
          <button className="apple-button text-sm px-6 py-2">
            始める
          </button>
        </div>
      </div>
    </nav>
  );
}
