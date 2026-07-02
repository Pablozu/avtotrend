import { CATALOG_PROXY_BASE } from './config';
import { ApiError } from './types';

export type FetchOptions = {
  params?: Record<string, string | number | boolean | undefined | null>;
  init?: RequestInit;
  /** Override base URL (e.g. local orders API) */
  baseUrl?: string;
};

function buildUrl(base: string, path: string, params?: FetchOptions['params']) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const pathname = `${base.replace(/\/$/, '')}${normalized}`;

  if (!params) return pathname;

  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    sp.set(key, String(value));
  }
  const qs = sp.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export async function catalogFetch<T>(path: string, options?: FetchOptions): Promise<T> {
  const base = options?.baseUrl ?? CATALOG_PROXY_BASE;
  const url = buildUrl(base, path, options?.params);

  let res: Response;
  try {
    res = await fetch(url, {
      ...options?.init,
      headers: {
        Accept: 'application/json',
        ...(options?.init?.headers ?? {})
      },
      cache: 'no-store'
    });
  } catch (cause) {
    throw new ApiError(
      cause instanceof Error ? cause.message : 'Network error',
      0,
      path
    );
  }

  if (!res.ok) {
    throw new ApiError(`API error ${res.status}`, res.status, path);
  }

  return (await res.json()) as T;
}
