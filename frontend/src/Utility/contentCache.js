/**
 * Shared client-side stale-while-revalidate cache for public API endpoints.
 * Prevents repeated loading spinners and redundant network transfers during
 * client-side navigation (Home <-> About Us <-> Core <-> Products <-> Careers).
 */

const CACHE_PREFIX = "jh_content_v1:";
const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes fresh; stale served immediately while revalidating

const memoryCache = new Map();
const inflight = new Map();

function readStorage(key) {
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !("data" in parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStorage(key, entry) {
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // Ignore quota errors or disabled storage gracefully.
  }
}

export function getCachedContent(url) {
  if (memoryCache.has(url)) {
    return memoryCache.get(url);
  }
  const stored = readStorage(url);
  if (stored) {
    memoryCache.set(url, stored);
    return stored;
  }
  return null;
}

export function isContentFresh(entry, ttlMs = DEFAULT_TTL_MS) {
  return !!entry && Date.now() - (entry.ts || 0) < ttlMs;
}

/**
 * Fetch JSON with deduplication, in-memory + sessionStorage caching, and
 * stale-while-revalidate semantics.
 */
export async function fetchCachedContent(url, { ttlMs = DEFAULT_TTL_MS, force = false } = {}) {
  const existing = getCachedContent(url);
  if (!force && isContentFresh(existing, ttlMs)) {
    return existing.data;
  }
  if (inflight.has(url)) {
    return inflight.get(url);
  }

  const promise = (async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json && json.success && json.data) {
        const entry = { data: json.data, ts: Date.now() };
        memoryCache.set(url, entry);
        writeStorage(url, entry);
        return json.data;
      }
      return existing?.data ?? null;
    } catch {
      return existing?.data ?? null;
    } finally {
      inflight.delete(url);
    }
  })();

  inflight.set(url, promise);
  return promise;
}

/**
 * Helper to return synchronous initial data if cached, so components never
 * flash a loading spinner when returning to a previously visited page.
 */
export function primeCachedContent(url, fallback) {
  const entry = getCachedContent(url);
  return entry?.data || fallback;
}

export function clearContentCache() {
  memoryCache.clear();
  try {
    const keys = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) keys.push(k);
    }
    keys.forEach((k) => sessionStorage.removeItem(k));
  } catch {
    // Ignore
  }
}
