interface ServerCacheEntry<T> {
  value: T;
  expiresAt: number;
}

const globalForCache = globalThis as unknown as {
  __careerfindServerCache?: Map<string, ServerCacheEntry<unknown>>;
};

const store =
  globalForCache.__careerfindServerCache ??
  (globalForCache.__careerfindServerCache = new Map<string, ServerCacheEntry<unknown>>());

const MAX_SERVER_CACHE_KEYS = 80;

export async function getOrSetServerCache<T>(
  key: string,
  ttlMs: number,
  loader: () => Promise<T>,
): Promise<T> {
  const now = Date.now();
  const hit = store.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }

  const value = await loader();
  if (store.size >= MAX_SERVER_CACHE_KEYS) {
    const firstKey = store.keys().next().value;
    if (firstKey) store.delete(firstKey);
  }
  store.set(key, { value, expiresAt: now + ttlMs });
  return value;
}

export function invalidateServerCache(prefix?: string): void {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of Array.from(store.keys())) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}
