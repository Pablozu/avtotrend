import { proxyCatalogGet } from '@/lib/server/catalog-proxy';

export const dynamic = 'force-dynamic';

type RouteContext = { params: { path?: string[] } };

/**
 * Catch-all catalog proxy.
 *
 * Browser:  GET /api/catalog/models?page=1
 * Upstream: GET https://par.avtotrendrus.ru/api/models?page=1
 */
export async function GET(request: Request, context: RouteContext) {
  const path = context.params.path ?? [];
  return proxyCatalogGet(request, path);
}
