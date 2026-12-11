/**
 * In-Memory RAM Cache Engine (Zero-Cost, Zero Cloud External Bills)
 * High-performance, O(1) JavaScript Map cache with Time-To-Live (TTL)
 * and instant prefix-based cache invalidation.
 */

class MemoryCache {
  constructor() {
    this.store = new Map();
    // Run cleanup sweep every 5 minutes to release expired items from RAM
    this.cleanupInterval = setInterval(() => this.sweep(), 5 * 60 * 1000);
    if (this.cleanupInterval.unref) {
      this.cleanupInterval.unref(); // Don't block Node.js process exit
    }
  }

  /**
   * Get cached item by key
   * @param {string} key
   * @returns {*|null}
   */
  get(key) {
    if (!this.store.has(key)) return null;

    const entry = this.store.get(key);
    // Check if expired
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return entry.value;
  }

  /**
   * Store item in cache with TTL
   * @param {string} key
   * @param {*} value
   * @param {number} [ttlSeconds=300] Default 5 minutes (300 seconds)
   */
  set(key, value, ttlSeconds = 300) {
    const expiresAt = ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null;
    this.store.set(key, { value, expiresAt });
  }

  /**
   * Delete specific key from cache
   * @param {string} key
   */
  del(key) {
    this.store.delete(key);
  }

  /**
   * Instantly invalidate all keys starting with a prefix
   * Critical for reflecting Admin edits/additions immediately on the UI!
   * e.g. clearPrefix('products_') or clearPrefix('categories_')
   * @param {string} prefix
   */
  clearPrefix(prefix) {
    let count = 0;
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
        count++;
      }
    }
    if (process.env.NODE_ENV !== 'production' && count > 0) {
      console.log(`[Cache Invalidate] Cleared ${count} keys with prefix: "${prefix}"`);
    }
  }

  /**
   * Completely flush the entire cache
   */
  clear() {
    this.store.clear();
  }

  /**
   * Remove expired keys to free memory
   */
  sweep() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (entry.expiresAt && now > entry.expiresAt) {
        this.store.delete(key);
      }
    }
  }

  /**
   * Cache statistics
   */
  stats() {
    return {
      size: this.store.size,
      keys: Array.from(this.store.keys()),
    };
  }
}

// Export single singleton instance
const cache = new MemoryCache();
module.exports = cache;
