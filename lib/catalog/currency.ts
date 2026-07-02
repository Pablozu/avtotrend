const CACHE_KEY = 'avtotrend_usd_rub_rate_v1';
const CACHE_TTL_MS = 60 * 60 * 1000;

type RateCache = {
  rate: number;
  fetchedAt: number;
  source?: string;
};

let memoryCache: RateCache | null = null;

function logCurrency(message: string, rate?: number) {
  if (rate != null && Number.isFinite(rate)) {
    console.info(`[currency] ${message}: ${rate.toFixed(4)}`);
  } else {
    console.info(`[currency] ${message}`);
  }
}

function readStorage(): RateCache | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RateCache;
    if (typeof parsed.rate !== 'number' || !Number.isFinite(parsed.rate)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStorage(entry: RateCache) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    /* ignore quota */
  }
}

function getAnyCachedRate(): RateCache | null {
  if (memoryCache?.rate) return memoryCache;
  const stored = readStorage();
  if (stored?.rate) {
    memoryCache = stored;
    return stored;
  }
  return null;
}

/** Returns cached USD/RUB rate (fresh or stale). Never fetches. */
export function getUsdRubRate(): number | null {
  if (!memoryCache) {
    const stored = readStorage();
    if (stored) memoryCache = stored;
  }

  if (!memoryCache?.rate) return null;

  return memoryCache.rate;
}

export function isRateCacheFresh(): boolean {
  if (!memoryCache?.fetchedAt) return false;
  return Date.now() - memoryCache.fetchedAt < CACHE_TTL_MS;
}

/** Fetches rate via internal API, updates cache. Falls back to last cached value on error. */
export async function refreshUsdRubRate(): Promise<number | null> {
  const stale = getAnyCachedRate();

  try {
    const res = await fetch('/api/exchange-rate', { cache: 'no-store' });
    const text = await res.text();

    let body: { rate?: number; source?: string; error?: string; attempts?: unknown };
    try {
      body = JSON.parse(text) as typeof body;
    } catch {
      throw new Error(`Invalid JSON (HTTP ${res.status}): ${text.slice(0, 200)}`);
    }

    if (!res.ok) {
      console.warn('[currency] /api/exchange-rate failed', {
        status: res.status,
        error: body.error,
        attempts: body.attempts
      });
      throw new Error(body.error ?? `HTTP ${res.status}`);
    }

    if (typeof body.rate !== 'number' || !Number.isFinite(body.rate) || body.rate <= 0) {
      throw new Error('Invalid rate payload');
    }

    const entry: RateCache = {
      rate: body.rate,
      fetchedAt: Date.now(),
      source: body.source ?? 'unknown'
    };
    memoryCache = entry;
    writeStorage(entry);
    logCurrency(`USD/RUB rate loaded (${entry.source})`, body.rate);
    return entry.rate;
  } catch (cause) {
    if (stale != null) {
      logCurrency('USD/RUB rate fetch failed; using client cache', stale.rate);
      return stale.rate;
    }
    console.warn('[currency] USD/RUB rate unavailable', cause);
    return null;
  }
}

/** Converts USD to RUB using cached rate. Returns null if conversion impossible. */
export function convertUsdToRub(priceUsd: number): number | null {
  if (!Number.isFinite(priceUsd) || priceUsd < 0) return null;
  const rate = getUsdRubRate();
  if (rate == null || !Number.isFinite(rate)) return null;
  return Math.round(priceUsd * rate);
}

export function getRateCacheMeta(): { fetchedAt: number | null; source: string | null } {
  return {
    fetchedAt: memoryCache?.fetchedAt ?? readStorage()?.fetchedAt ?? null,
    source: memoryCache?.source ?? readStorage()?.source ?? null
  };
}

export function logCachedRateOnBoot(): void {
  const cached = getAnyCachedRate();
  if (cached?.rate != null) {
    logCurrency(`USD/RUB rate taken from cache (${cached.source ?? 'cache'})`, cached.rate);
  }
}
