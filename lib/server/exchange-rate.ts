const CBR_URL = 'https://www.cbr-xml-daily.ru/daily_json.js';
const FRANKFURTER_URL = 'https://api.frankfurter.app/latest?from=USD&to=RUB';

const FETCH_TIMEOUT_MS = 12_000;

export type ExchangeRateSource = 'cbr' | 'frankfurter' | 'memory';

export type ExchangeRateSuccess = {
  ok: true;
  rate: number;
  source: ExchangeRateSource;
  fetchedAt: number;
};

export type ExchangeRateAttempt = {
  source: 'cbr' | 'frankfurter';
  url: string;
  status?: number;
  statusText?: string;
  bodyPreview?: string;
  error?: string;
};

export type ExchangeRateFailure = {
  ok: false;
  error: string;
  attempts: ExchangeRateAttempt[];
};

export type ExchangeRateOutcome = ExchangeRateSuccess | ExchangeRateFailure;

type CbrDailyJson = {
  Valute?: {
    USD?: {
      Nominal?: number;
      Value?: number;
    };
  };
};

type FrankfurterJson = {
  rates?: {
    RUB?: number;
  };
};

let serverMemoryCache: ExchangeRateSuccess | null = null;

function bodyPreview(text: string, max = 280): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max)}…`;
}

async function fetchWithTimeout(url: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(init?.headers ?? {})
      },
      cache: 'no-store'
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchFromCbr(attempts: ExchangeRateAttempt[]): Promise<number | null> {
  const attempt: ExchangeRateAttempt = { source: 'cbr', url: CBR_URL };
  attempts.push(attempt);

  try {
    const res = await fetchWithTimeout(CBR_URL);
    attempt.status = res.status;
    attempt.statusText = res.statusText;
    const text = await res.text();
    attempt.bodyPreview = bodyPreview(text);

    if (!res.ok) return null;

    const data = JSON.parse(text) as CbrDailyJson;
    const usd = data.Valute?.USD;
    const nominal = usd?.Nominal ?? 1;
    const value = usd?.Value;

    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
      attempt.error = 'CBR JSON: missing or invalid Valute.USD.Value';
      return null;
    }

    const rate = value / (nominal > 0 ? nominal : 1);
    if (!Number.isFinite(rate) || rate <= 0) {
      attempt.error = 'CBR JSON: computed rate invalid';
      return null;
    }

    return rate;
  } catch (cause) {
    attempt.error = cause instanceof Error ? cause.message : String(cause);
    return null;
  }
}

async function fetchFromFrankfurter(attempts: ExchangeRateAttempt[]): Promise<number | null> {
  const attempt: ExchangeRateAttempt = { source: 'frankfurter', url: FRANKFURTER_URL };
  attempts.push(attempt);

  try {
    const res = await fetchWithTimeout(FRANKFURTER_URL);
    attempt.status = res.status;
    attempt.statusText = res.statusText;
    const text = await res.text();
    attempt.bodyPreview = bodyPreview(text);

    if (!res.ok) return null;

    const data = JSON.parse(text) as FrankfurterJson;
    const rate = data.rates?.RUB;

    if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
      attempt.error = 'Frankfurter JSON: missing or invalid rates.RUB';
      return null;
    }

    return rate;
  } catch (cause) {
    attempt.error = cause instanceof Error ? cause.message : String(cause);
    return null;
  }
}

/** Resilient USD/RUB fetch: CBR → Frankfurter → in-process memory cache. */
export async function resolveUsdRubRate(): Promise<ExchangeRateOutcome> {
  const attempts: ExchangeRateAttempt[] = [];

  const cbrRate = await fetchFromCbr(attempts);
  if (cbrRate != null) {
    const success: ExchangeRateSuccess = {
      ok: true,
      rate: cbrRate,
      source: 'cbr',
      fetchedAt: Date.now()
    };
    serverMemoryCache = success;
    return success;
  }

  const frankfurterRate = await fetchFromFrankfurter(attempts);
  if (frankfurterRate != null) {
    const success: ExchangeRateSuccess = {
      ok: true,
      rate: frankfurterRate,
      source: 'frankfurter',
      fetchedAt: Date.now()
    };
    serverMemoryCache = success;
    return success;
  }

  if (serverMemoryCache?.rate) {
    return {
      ok: true,
      rate: serverMemoryCache.rate,
      source: 'memory',
      fetchedAt: serverMemoryCache.fetchedAt
    };
  }

  return {
    ok: false,
    error: 'All exchange-rate sources failed',
    attempts
  };
}

export function getServerMemoryExchangeRate(): ExchangeRateSuccess | null {
  return serverMemoryCache;
}
