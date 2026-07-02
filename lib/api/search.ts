import type { BrandId } from './types';
import type { ProductListResponseDto } from '@/types/api';
import { fetchAccessories } from './accessories';
import { SEARCH_PER_PAGE } from './config';

export async function searchAccessories(
  brand: BrandId,
  query: string,
  options?: { page?: number; perPage?: number }
): Promise<ProductListResponseDto> {
  const q = query.trim();
  if (!q) {
    return { page: 1, limit: SEARCH_PER_PAGE, total: 0, items: [] };
  }
  return fetchAccessories(brand, {
    page: options?.page ?? 1,
    perPage: options?.perPage ?? SEARCH_PER_PAGE,
    search: q
  });
}
