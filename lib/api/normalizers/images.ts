import { CATALOG_ASSETS_ORIGIN } from '../config';

export function resolveImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/content/')) return `https://can-am.brp.com${url}`;
  const path = url.startsWith('/') ? url : `/${url}`;
  return `${CATALOG_ASSETS_ORIGIN}${path}`;
}
