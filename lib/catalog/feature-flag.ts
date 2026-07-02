/**
 * Phase 1+ catalog UX. Set in `.env`:
 * NEXT_PUBLIC_CATALOG_UX_V2=true
 */
export function isCatalogUxV2(): boolean {
  return process.env.NEXT_PUBLIC_CATALOG_UX_V2 === 'true';
}
