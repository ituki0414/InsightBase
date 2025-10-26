// hooks/useSearch.ts
'use client';

import { useState } from 'react';

interface UseSearchReturn {
  query: string;
  isSearching: boolean;
  setQuery: (query: string) => void;
  handleSearch: (callback?: (query: string) => void | Promise<void>) => (e: React.FormEvent) => void;
  reset: () => void;
}

export function useSearch(initialQuery = ''): UseSearchReturn {
  const [query, setQuery] = useState(initialQuery);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (callback?: (query: string) => void | Promise<void>) => {
    return async (e: React.FormEvent) => {
      e.preventDefault();

      if (!query.trim()) return;

      setIsSearching(true);

      try {
        if (callback) {
          await callback(query);
        }
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsSearching(false);
      }
    };
  };

  const reset = () => {
    setQuery('');
    setIsSearching(false);
  };

  return {
    query,
    isSearching,
    setQuery,
    handleSearch,
    reset,
  };
}
