interface CacheEntry<T> {
  value: T
  expiresAt: number
}

const store = new Map<string, CacheEntry<unknown>>()

export function cacheGet<T>(key: string): T | null {
  const entry = store.get(key) as CacheEntry<T> | undefined
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    store.delete(key)
    return null
  }
  return entry.value
}

export function cacheSet<T>(key: string, value: T, ttlMs = 30 * 60 * 1000): void {
  store.set(key, { value, expiresAt: Date.now() + ttlMs })
}

export function makeCacheKey(obj: unknown): string {
  return JSON.stringify(obj)
}
