import { NextResponse } from 'next/server';
import { CATALOG_UPSTREAM_BASE } from '@/lib/api/config';

/** Allowed upstream path patterns (relative to /api). */
const ALLOWED_PATH = new RegExp(
  '^(' +
    'models(/\\d+)?|' +
    'seadoo/models(/\\d+)?|' +
    'skidoo/models(/\\d+)?|' +
    'accessories(/\\d+)?|' +
    'seadoo/accessories|' +
    'skidoo/accessories|' +
    'accessories/categories/tree' +
  ')$'
);

export function isAllowedCatalogPath(pathSegments: string[]): boolean {
  if (!pathSegments.length) return false;
  if (pathSegments.some((s) => !s || s === '.' || s === '..' || s.includes('\\'))) return false;
  return ALLOWED_PATH.test(pathSegments.join('/'));
}

export function buildUpstreamCatalogUrl(pathSegments: string[], searchParams: URLSearchParams): string {
  const path = pathSegments.join('/');
  const upstream = new URL(`${CATALOG_UPSTREAM_BASE.replace(/\/$/, '')}/${path}`);
  searchParams.forEach((value, key) => {
    upstream.searchParams.append(key, value);
  });
  return upstream.toString();
}

export async function fetchUpstreamCatalog(
  pathSegments: string[],
  searchParams: URLSearchParams,
  init?: RequestInit
): Promise<Response> {
  const url = buildUpstreamCatalogUrl(pathSegments, searchParams);
  return fetch(url, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.headers ?? {})
    },
    cache: 'no-store'
  });
}

export async function proxyCatalogGet(request: Request, pathSegments: string[]): Promise<NextResponse> {
  if (!isAllowedCatalogPath(pathSegments)) {
    return NextResponse.json({ error: 'Path not allowed' }, { status: 404 });
  }

  const incoming = new URL(request.url);

  try {
    const upstream = await fetchUpstreamCatalog(pathSegments, incoming.searchParams);

    const contentType = upstream.headers.get('content-type') ?? 'application/json';
    const body = await upstream.text();

    if (!upstream.ok) {
      let payload: unknown = { error: `Upstream error ${upstream.status}` };
      try {
        payload = JSON.parse(body);
      } catch {
        payload = { error: body || `Upstream error ${upstream.status}` };
      }
      return NextResponse.json(payload, { status: upstream.status });
    }

    return new NextResponse(body, {
      status: upstream.status,
      headers: { 'Content-Type': contentType }
    });
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : 'Upstream unavailable';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
