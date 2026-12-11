'use client';

import { useState, useEffect, useRef, startTransition } from 'react';

/**
 * Debounces a rapidly changing value (e.g. search input) without altering UI state.
 */
export function useDebouncedValue<T>(value: T, delayMs: number = 250): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    if (value === debounced) return;
    const timer = setTimeout(() => {
      setDebounced(value);
    }, delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs, debounced]);

  return debounced;
}

/**
 * Incrementally reveals large lists in chunks as the user scrolls near the sentinel,
 * reducing initial DOM mount cost, layout reflow, and paint work with zero visual change.
 */
export function useIncrementalSlice<T>(items: T[], batchSize: number = 20) {
  const [visibleCount, setVisibleCount] = useState<number>(batchSize);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setVisibleCount((prev) => Math.max(batchSize, Math.min(prev, items.length || batchSize)));
  }, [items, batchSize]);

  useEffect(() => {
    if (visibleCount >= items.length) return;
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisibleCount(items.length);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          startTransition(() => {
            setVisibleCount((prev) => Math.min(items.length, prev + batchSize));
          });
        }
      },
      { rootMargin: '400px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [items.length, visibleCount, batchSize]);

  return {
    visibleItems: items.length > visibleCount ? items.slice(0, visibleCount) : items,
    hasMore: visibleCount < items.length,
    sentinelRef,
  };
}

/**
 * Coalesces high-frequency callbacks (resize, pointermove, scroll) to at most once per animation frame.
 */
export function throttleRaf<T extends (...args: any[]) => void>(fn: T): T & { cancel: () => void } {
  let rafId = 0;
  let lastArgs: any[] | null = null;

  const throttled = ((...args: any[]) => {
    lastArgs = args;
    if (rafId !== 0) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      const argsToUse = lastArgs;
      lastArgs = null;
      if (argsToUse) {
        fn(...argsToUse);
      }
    });
  }) as T & { cancel: () => void };

  throttled.cancel = () => {
    if (rafId !== 0) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastArgs = null;
  };

  return throttled;
}

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry<any>>();
const inflightRequests = new Map<string, Promise<any>>();
const MAX_CACHE_ENTRIES = 100;

/**
 * Lightweight client-side fetch cache with TTL and in-flight GET deduplication.
 */
export async function cachedFetchJson<T = any>(
  url: string,
  options?: { ttlMs?: number; signal?: AbortSignal },
): Promise<T> {
  const ttlMs = options?.ttlMs ?? 30000;
  const now = Date.now();
  const cached = responseCache.get(url);

  if (cached && cached.expiresAt > now) {
    return cached.data as T;
  }

  // Only share in-flight promises when caller didn't attach a custom AbortSignal
  if (!options?.signal) {
    const inflight = inflightRequests.get(url);
    if (inflight) {
      return inflight as Promise<T>;
    }
  }

  const reqPromise = fetch(url, { signal: options?.signal }).then(async (res) => {
    const json = await res.json();
    if (res.ok && ttlMs > 0) {
      if (responseCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = responseCache.keys().next().value;
        if (oldestKey) responseCache.delete(oldestKey);
      }
      responseCache.set(url, { data: json, expiresAt: Date.now() + ttlMs });
    }
    return json as T;
  });

  if (!options?.signal) {
    inflightRequests.set(url, reqPromise);
    reqPromise.finally(() => {
      inflightRequests.delete(url);
    });
  }

  return reqPromise;
}

/**
 * Invalidate cached GET responses matching an optional URL substring prefix.
 */
export function invalidateFetchCache(urlPrefix?: string): void {
  if (!urlPrefix) {
    responseCache.clear();
    return;
  }
  for (const key of Array.from(responseCache.keys())) {
    if (key.includes(urlPrefix)) {
      responseCache.delete(key);
    }
  }
}

export function formatDuration(totalSec: number): string {
  const sec = Math.max(0, Math.round(totalSec || 0));
  if (sec < 60) return `${sec}s`;
  const mins = Math.floor(sec / 60);
  const remSec = sec % 60;
  if (mins < 60) return `${mins}m ${remSec}s`;
  const hrs = Math.floor(mins / 60);
  const remMin = mins % 60;
  return `${hrs}h ${remMin}m`;
}
