// components/Navbar.tsx - Top navigation bar (SocialDog-inspired)

'use client';

import Link from 'next/link';
import { Button } from './ui';

interface NavbarProps {
  className?: string;
}

export const Navbar = ({ className = '' }: NavbarProps) => {
  return (
    <nav className={`sticky top-0 z-50 bg-white border-b border-zinc-200 ${className}`}>
      <div className="max-w-[80rem] mx-auto px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              AI
            </div>
            <span className="text-xl font-bold">Review Analyst</span>
          </Link>

          {/* Navigation */}
          <div className="flex items-center gap-4">
            <Link href="#features" className="text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors">
              機能
            </Link>
            <Button variant="secondary" size="sm">
              ログイン
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};
