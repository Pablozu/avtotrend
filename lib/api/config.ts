/** Upstream catalog API — server-only (route handlers, never called from the browser). */
export const CATALOG_UPSTREAM_BASE =
  process.env.CATALOG_API_UPSTREAM_URL ??
  process.env.CATALOG_API_BASE_URL ??
  'https://par.avtotrendrus.ru/api';

/** Internal Next.js proxy base used by `catalogFetch` on the client. */
export const CATALOG_PROXY_BASE = '/api/catalog';

/** Origin for static images (`image_local`, etc.) */
export const CATALOG_ASSETS_ORIGIN =
  process.env.NEXT_PUBLIC_CATALOG_ASSETS_ORIGIN ??
  CATALOG_UPSTREAM_BASE.replace(/\/api\/?$/, '');

/** @deprecated Use CATALOG_PROXY_BASE (client) or CATALOG_UPSTREAM_BASE (server). */
export const CATALOG_API_BASE = CATALOG_PROXY_BASE;

export const ORDERS_API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

export const DEFAULT_PER_PAGE = 20;
export const SEARCH_PER_PAGE = 10;
export const MAX_PER_PAGE = 2000;
