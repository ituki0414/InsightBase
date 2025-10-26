// components/CTASection.tsx
import React from 'react';

export function CTASection() {
  return (
    <section className="py-20 bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <h2 className="text-4xl font-bold mb-6">今すぐ始めましょう</h2>
        <p className="text-xl text-gray-300 mb-8">3回まで無料でお試しいただけます</p>
        <button className="bg-white text-gray-900 px-8 py-4 rounded-full text-lg font-semibold hover:bg-gray-100 transition">
          無料で始める
        </button>
      </div>
    </section>
  );
}
