/**
 * Cache Service
 * Handles caching with TTL and stale data handling
 */
export class CacheService {
  private static cache: Map<string, CacheEntry> = new Map();
  private static defaultTTL = 300000; // 5 minutes in milliseconds

  /**
   * Get cached value
   */
  static get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }
    
    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.value as T;
  }

  /**
   * Set cached value with TTL
   */
  static set<T>(key: string, value: T, ttl: number = this.defaultTTL): void {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttl,
      createdAt: Date.now(),
    });
  }

  /**
   * Delete cached value
   */
  static delete(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Clear all cache
   */
  static clear(): void {
    this.cache.clear();
  }

  /**
   * Get or set cached value (cache miss pattern)
   */
  static async getOrSet<T>(
    key: string,
    fetchFn: () => Promise<T>,
    ttl: number = this.defaultTTL
  ): Promise<T> {
    const cached = this.get<T>(key);
    
    if (cached !== null) {
      return cached;
    }
    
    const value = await fetchFn();
    this.set(key, value, ttl);
    return value;
  }

  /**
   * Get cached value even if stale (for fallback scenarios)
   */
  static getStale<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }
    
    return entry.value as T;
  }

  /**
   * Check if key exists and is not expired
   */
  static has(key: string): boolean {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return false;
    }
    
    return Date.now() <= entry.expiresAt;
  }

  /**
   * Get cache statistics
   */
  static getStats(): CacheStats {
    let expiredCount = 0;
    let totalSize = 0;
    
    this.cache.forEach((entry, key) => {
      totalSize += key.length + JSON.stringify(entry.value).length;
      if (Date.now() > entry.expiresAt) {
        expiredCount++;
      }
    });
    
    return {
      size: this.cache.size,
      expiredCount,
      totalSize,
      hitRate: this.calculateHitRate(),
    };
  }

  /**
   * Clean up expired entries
   */
  static cleanup(): number {
    let removed = 0;
    
    this.cache.forEach((entry, key) => {
      if (Date.now() > entry.expiresAt) {
        this.cache.delete(key);
        removed++;
      }
    });
    
    return removed;
  }

  /**
   * Get all keys matching a pattern
   */
  static getKeys(pattern: string): string[] {
    const regex = new RegExp(pattern);
    return Array.from(this.cache.keys()).filter(key => regex.test(key));
  }

  /**
   * Delete all keys matching a pattern
   */
  static deletePattern(pattern: string): number {
    const keys = this.getKeys(pattern);
    keys.forEach(key => this.delete(key));
    return keys.length;
  }

  private static hits = 0;
  private static misses = 0;

  private static calculateHitRate(): number {
    const total = this.hits + this.misses;
    return total > 0 ? this.hits / total : 0;
  }

  static recordHit(): void {
    this.hits++;
  }

  static recordMiss(): void {
    this.misses++;
  }

  static resetStats(): void {
    this.hits = 0;
    this.misses = 0;
  }
}

interface CacheEntry {
  value: any;
  expiresAt: number;
  createdAt: number;
}

interface CacheStats {
  size: number;
  expiredCount: number;
  totalSize: number;
  hitRate: number;
}
