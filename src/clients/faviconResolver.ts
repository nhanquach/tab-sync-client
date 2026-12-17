/**
 * Resolve favicon hashes to data: URLs for tabs read from the server.
 *
 * The database stores each data: favicon once in `public.favicons` and tab rows
 * carry `favicon_hash` with a null/empty favIconUrl. This looks hashes up in
 * batches (one `in (...)` query per 100 hashes), coalesces concurrent and
 * same-tick component lookups, keeps them in memory with an LRU cap, and
 * persists them to localStorage.
 */

import { getFavicons } from "./supabaseClient";

export interface FaviconRow {
  hash: string;
  data: string;
}

export interface FaviconCacheStore {
  get: (key: string) => Record<string, string> | null;
  set: (key: string, value: Record<string, string>) => void;
}

export interface FaviconResolverOptions {
  /** Fetch rows for these hashes (at most `batchSize` per call). */
  fetchFavicons: (hashes: string[]) => Promise<FaviconRow[]>;
  store?: FaviconCacheStore;
  storageKey?: string;
  batchSize?: number;
  /** Most icons kept in the cache (newest kept). */
  maxEntries?: number;
  /** Most characters of icon data kept in the cache. */
  maxChars?: number;
}

export const FAVICON_CACHE_KEY = "tabsync_favicon_cache";

/** Anything with the two favicon fields a tab row can have. */
export interface FaviconFields {
  favIconUrl?: string | null;
  favicon_hash?: string | null;
}

/** The icon to show: the row's own URL if it has one, else the resolved hash, else undefined (globe). */
export const faviconFor = (
  tab: FaviconFields,
  resolved: Record<string, string>
): string | undefined => {
  if (tab.favIconUrl) return tab.favIconUrl;
  if (tab.favicon_hash) return resolved[tab.favicon_hash];
  return undefined;
};

/** Hashes that need a lookup: rows without their own favIconUrl. */
export const hashesToResolve = (tabs: FaviconFields[]): string[] => {
  const seen: Record<string, true> = {};
  const out: string[] = [];
  tabs.forEach((t) => {
    if (!t.favIconUrl && t.favicon_hash && !seen[t.favicon_hash]) {
      seen[t.favicon_hash] = true;
      out.push(t.favicon_hash);
    }
  });
  return out;
};

const localStorageStore: FaviconCacheStore = {
  get: (key) => {
    if (typeof localStorage === "undefined") return null;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : null;
    } catch {
      return null;
    }
  },
  set: (key, value) => {
    if (typeof localStorage === "undefined") return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or unavailable: the in-memory cache still works.
    }
  },
};

export const createFaviconResolver = ({
  fetchFavicons,
  store,
  storageKey = FAVICON_CACHE_KEY,
  batchSize = 100,
  maxEntries = 500,
  maxChars = 1_500_000,
}: FaviconResolverOptions) => {
  // Insertion order = recency, so trimming drops the oldest.
  let memory: Record<string, string> = {};
  let order: string[] = [];
  let loaded = false;
  const inFlight: Record<string, Promise<void>> = {};

  // Microtask queue to coalesce per-component resolveOne() calls in the same render tick.
  let queuedHashes: Set<string> | null = null;
  let queuedPromise: Promise<Record<string, string>> | null = null;

  const remember = (hash: string, data: string) => {
    if (!(hash in memory)) {
      order.push(hash);
    }
    memory[hash] = data;
  };

  const trim = () => {
    let chars = 0;
    let keepFrom = order.length;
    // Walk from newest to oldest, keeping what fits.
    while (keepFrom > 0 && order.length - keepFrom < maxEntries) {
      const size = memory[order[keepFrom - 1]].length;
      if (chars + size > maxChars) break;
      chars += size;
      keepFrom -= 1;
    }
    if (keepFrom === 0) return;
    order.slice(0, keepFrom).forEach((h) => delete memory[h]);
    order = order.slice(keepFrom);
  };

  const ensureLoaded = () => {
    if (loaded) return;
    loaded = true;
    if (!store) return;
    try {
      const saved = store.get(storageKey);
      if (saved && typeof saved === "object") {
        Object.keys(saved).forEach((h) => {
          if (typeof saved[h] === "string" && !(h in memory)) {
            remember(h, saved[h]);
          }
        });
      }
    } catch {
      // A broken cache only costs a refetch.
    }
  };

  const persist = () => {
    trim();
    if (!store) return;
    const snapshot: Record<string, string> = {};
    order.forEach((h) => {
      snapshot[h] = memory[h];
    });
    store.set(storageKey, snapshot);
  };

  /** Synchronous cache peek for instant render without flicker. */
  const getCached = (hash: string): string | undefined => {
    if (!hash) return undefined;
    ensureLoaded();
    return memory[hash];
  };

  /**
   * Resolve these hashes. Returns every requested hash that is known (cached or
   * fetched); unknown or failed ones are left out so callers fall back to the globe.
   */
  const resolve = async (hashes: string[]): Promise<Record<string, string>> => {
    ensureLoaded();
    const wanted = hashes.filter((h, i) => !!h && hashes.indexOf(h) === i);
    const missing = wanted.filter((h) => !(h in memory) && !inFlight[h]);

    const batches: Promise<void>[] = [];
    for (let i = 0; i < missing.length; i += batchSize) {
      const batch = missing.slice(i, i + batchSize);
      const request = fetchFavicons(batch)
        .then((rows) => {
          (rows ?? []).forEach((row) => {
            if (row && typeof row.hash === "string" && typeof row.data === "string") {
              remember(row.hash, row.data);
            }
          });
        })
        .catch(() => undefined)
        .then(() => {
          batch.forEach((h) => delete inFlight[h]);
        });
      batch.forEach((h) => {
        inFlight[h] = request;
      });
      batches.push(request);
    }

    // Also wait for lookups another caller already started for hashes we want.
    const waiting = wanted
      .map((h) => inFlight[h])
      .filter((p): p is Promise<void> => !!p);
    await Promise.all([...batches, ...waiting]);

    const out: Record<string, string> = {};
    wanted.forEach((h) => {
      if (h in memory) out[h] = memory[h];
    });

    if (batches.length) persist();
    return out;
  };

  /** Resolve a single hash, microtask-batched with sibling component mounts. */
  const resolveOne = async (hash: string): Promise<string | undefined> => {
    if (!hash) return undefined;
    const cached = getCached(hash);
    if (cached) return cached;

    if (!queuedHashes) {
      queuedHashes = new Set<string>();
      queuedPromise = Promise.resolve().then(() => {
        const batch = Array.from(queuedHashes ?? []);
        queuedHashes = null;
        queuedPromise = null;
        return resolve(batch);
      });
    }
    queuedHashes.add(hash);
    const resolved = await queuedPromise!;
    return resolved[hash];
  };

  /** For tests. */
  const clearMemory = () => {
    memory = {};
    order = [];
    loaded = false;
  };

  return { resolve, resolveOne, getCached, clearMemory };
};

export const faviconResolver = createFaviconResolver({
  fetchFavicons: getFavicons,
  store: localStorageStore,
});

export const getCachedFavicon = (hash: string): string | undefined =>
  faviconResolver.getCached(hash);

export const resolveFavicon = (hash: string): Promise<string | undefined> =>
  faviconResolver.resolveOne(hash);
