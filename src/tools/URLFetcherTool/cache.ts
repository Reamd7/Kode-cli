/** 缓存条目接口 */
interface CacheEntry {
  content: string
  timestamp: number
}

/** URL 缓存类 - 用于缓存 URL 内容以避免重复获取 */
class URLCache {
  private cache = new Map<string, CacheEntry>()
  private readonly CACHE_DURATION = 15 * 60 * 1000 // 15 minutes in milliseconds

  /** 设置缓存条目
   * @param url - URL 键
   * @param content - 要缓存的内容
   */
  set(url: string, content: string): void {
    this.cache.set(url, {
      content,
      timestamp: Date.now()
    })
  }

  /** 获取缓存条目
   * @param url - URL 键
   * @returns 缓存的内容或 null（如果不存在或已过期）
   */
  get(url: string): string | null {
    const entry = this.cache.get(url)
    if (!entry) {
      return null
    }

    // Check if entry has expired
    if (Date.now() - entry.timestamp > this.CACHE_DURATION) {
      this.cache.delete(url)
      return null
    }

    return entry.content
  }

  /** 清空所有缓存 */
  clear(): void {
    this.cache.clear()
  }

  // Clean expired entries
  /** 清理过期的缓存条目 */
  private cleanExpired(): void {
    const now = Date.now()
    for (const [url, entry] of this.cache.entries()) {
      if (now - entry.timestamp > this.CACHE_DURATION) {
        this.cache.delete(url)
      }
    }
  }

  // Auto-clean expired entries every 5 minutes
  constructor() {
    setInterval(() => {
      this.cleanExpired()
    }, 5 * 60 * 1000) // 5 minutes
  }
}

// Export singleton instance
/** URL 缓存单例实例 */
export const urlCache = new URLCache()