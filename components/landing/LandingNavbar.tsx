'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export const LandingNavbar = () => {
  const { user, isAuthenticated, logout, isLoading } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const navLinks = [
    { label: '機能', href: '#features' },
    { label: '料金', href: '/pricing' },
    { label: '導入事例', href: '#cases' },
    { label: '対応データ', href: '#integrations' },
    { label: 'ブログ', href: '/blog' },
  ];

  const handleLinkClick = (href: string) => {
    setIsMobileMenuOpen(false);

    if (href.startsWith('#')) {
      const element = document.querySelector(href);
      if (element) {
        const navbarHeight = 64; // 4rem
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
    <nav className="sticky top-0 z-50 bg-white border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <motion.div
              className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold text-sm"
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ duration: 0.2 }}
            >
              🧭
            </motion.div>
            <span className="text-lg font-bold text-zinc-900 hidden sm:inline">
              InsightBase
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  if (link.href.startsWith('#')) {
                    e.preventDefault();
                    handleLinkClick(link.href);
                  }
                }}
                className="text-sm font-medium text-zinc-600 hover:text-blue-500 transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-3">
            {isLoading ? (
              <div className="w-24 h-10 bg-zinc-100 rounded-lg animate-pulse"></div>
            ) : isAuthenticated && user ? (
              <div className="relative">
                <motion.button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-zinc-700 hover:text-blue-500 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:ring-offset-2 rounded-lg"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <User className="w-4 h-4" />
                  {user.name}
                </motion.button>

                {/* User Menu Dropdown */}
                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-48 bg-white border border-zinc-200 rounded-lg shadow-lg py-2 z-50"
                    >
                      <Link
                        href="/search"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 transition-colors"
                      >
                        店舗検索
                      </Link>
                      <Link
                        href="/history"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 transition-colors"
                      >
                        分析履歴
                      </Link>
                      <Link
                        href="/bulk-analysis"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 transition-colors"
                      >
                        一括分析
                      </Link>
                      <Link
                        href="/automation"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 transition-colors"
                      >
                        自動化設定
                      </Link>
                      <hr className="my-2 border-zinc-200" />
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          logout();
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        ログアウト
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <Link href="/signup">
                  <motion.div
                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    無料ではじめる
                  </motion.div>
                </Link>
                <Link href="/login">
                  <motion.div
                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-zinc-600 hover:text-blue-500 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:ring-offset-2 rounded-lg"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    ログイン
                  </motion.div>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-zinc-600 hover:text-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg"
            aria-label="メニュー"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="md:hidden border-t border-zinc-200 bg-white overflow-hidden"
          >
            <div className="px-4 py-4 space-y-3">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    if (link.href.startsWith('#')) {
                      e.preventDefault();
                      handleLinkClick(link.href);
                    }
                  }}
                  className="block px-3 py-2 text-sm font-medium text-zinc-600 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 border-t border-zinc-200 space-y-2">
                {isLoading ? (
                  <div className="w-full h-10 bg-zinc-100 rounded-lg animate-pulse"></div>
                ) : isAuthenticated && user ? (
                  <>
                    <div className="px-4 py-2 text-sm font-medium text-zinc-900 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      {user.name}
                    </div>
                    <Link
                      href="/search"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full px-4 py-2 text-sm font-semibold text-center text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors duration-200"
                    >
                      店舗検索
                    </Link>
                    <Link
                      href="/history"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full px-4 py-2 text-sm font-semibold text-center text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors duration-200"
                    >
                      分析履歴
                    </Link>
                    <Link
                      href="/bulk-analysis"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full px-4 py-2 text-sm font-semibold text-center text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors duration-200"
                    >
                      一括分析
                    </Link>
                    <Link
                      href="/automation"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full px-4 py-2 text-sm font-semibold text-center text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors duration-200"
                    >
                      自動化設定
                    </Link>
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        logout();
                      }}
                      className="w-full px-4 py-2 text-sm font-semibold text-center text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      ログアウト
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/signup"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full px-4 py-2 text-sm font-semibold text-center text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors duration-200"
                    >
                      無料ではじめる
                    </Link>
                    <Link
                      href="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full px-4 py-2 text-sm font-semibold text-center text-zinc-600 hover:text-blue-500 rounded-lg transition-colors duration-200"
                    >
                      ログイン
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
