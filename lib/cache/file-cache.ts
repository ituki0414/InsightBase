/**
 * File-based Cache System
 *
 * Caches competitor analysis results to reduce API costs
 * - Cache duration: 24 hours
 * - Storage: Local filesystem (.cache directory)
 * - Auto cleanup of expired entries
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const CACHE_DIR = path.join(process.cwd(), '.cache');
const CACHE_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days (1 week)

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

/**
 * Initialize cache directory
 */
function ensureCacheDir(): void {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

/**
 * Generate cache key hash
 */
function generateCacheKey(key: string): string {
  return crypto.createHash('md5').update(key).digest('hex');
}

/**
 * Get cache file path
 */
function getCacheFilePath(key: string): string {
  const hash = generateCacheKey(key);
  return path.join(CACHE_DIR, `${hash}.json`);
}

/**
 * Get cached data
 */
export async function getCache<T>(key: string): Promise<T | null> {
  try {
    ensureCacheDir();
    const filePath = getCacheFilePath(key);

    if (!fs.existsSync(filePath)) {
      return null;
    }

    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const entry: CacheEntry<T> = JSON.parse(fileContent);

    // Check if cache is expired
    if (Date.now() > entry.expiresAt) {
      console.log(`🗑️  Cache expired for key: ${key}`);
      fs.unlinkSync(filePath);
      return null;
    }

    const age = Math.floor((Date.now() - entry.timestamp) / 1000 / 60); // minutes
    console.log(`✅ Cache hit for key: ${key} (age: ${age} minutes)`);
    return entry.data;

  } catch (error) {
    console.error('❌ Cache read error:', error);
    return null;
  }
}

/**
 * Set cache data
 */
export async function setCache<T>(key: string, data: T): Promise<void> {
  try {
    ensureCacheDir();
    const filePath = getCacheFilePath(key);

    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + CACHE_DURATION_MS
    };

    fs.writeFileSync(filePath, JSON.stringify(entry, null, 2), 'utf-8');
    console.log(`💾 Cache saved for key: ${key}`);

  } catch (error) {
    console.error('❌ Cache write error:', error);
  }
}

/**
 * Delete cache entry
 */
export async function deleteCache(key: string): Promise<void> {
  try {
    const filePath = getCacheFilePath(key);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`🗑️  Cache deleted for key: ${key}`);
    }
  } catch (error) {
    console.error('❌ Cache delete error:', error);
  }
}

/**
 * Clear all expired cache entries
 */
export async function clearExpiredCache(): Promise<number> {
  try {
    ensureCacheDir();
    const files = fs.readdirSync(CACHE_DIR);
    let deletedCount = 0;

    for (const file of files) {
      if (!file.endsWith('.json')) continue;

      const filePath = path.join(CACHE_DIR, file);
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      const entry: CacheEntry<any> = JSON.parse(fileContent);

      if (Date.now() > entry.expiresAt) {
        fs.unlinkSync(filePath);
        deletedCount++;
      }
    }

    if (deletedCount > 0) {
      console.log(`🗑️  Cleared ${deletedCount} expired cache entries`);
    }

    return deletedCount;

  } catch (error) {
    console.error('❌ Cache cleanup error:', error);
    return 0;
  }
}

/**
 * Get cache statistics
 */
export async function getCacheStats(): Promise<{
  totalEntries: number;
  expiredEntries: number;
  validEntries: number;
  totalSizeKB: number;
}> {
  try {
    ensureCacheDir();
    const files = fs.readdirSync(CACHE_DIR);
    let totalSize = 0;
    let validCount = 0;
    let expiredCount = 0;

    for (const file of files) {
      if (!file.endsWith('.json')) continue;

      const filePath = path.join(CACHE_DIR, file);
      const stats = fs.statSync(filePath);
      totalSize += stats.size;

      const fileContent = fs.readFileSync(filePath, 'utf-8');
      const entry: CacheEntry<any> = JSON.parse(fileContent);

      if (Date.now() > entry.expiresAt) {
        expiredCount++;
      } else {
        validCount++;
      }
    }

    return {
      totalEntries: validCount + expiredCount,
      expiredEntries: expiredCount,
      validEntries: validCount,
      totalSizeKB: Math.round(totalSize / 1024)
    };

  } catch (error) {
    console.error('❌ Cache stats error:', error);
    return {
      totalEntries: 0,
      expiredEntries: 0,
      validEntries: 0,
      totalSizeKB: 0
    };
  }
}
