import type { BrandId, ApiCategoryTreeResponse } from './types';
import { catalogFetch } from './client';
import { buildCategoryTree, flattenCategories } from './normalizers/categories';
import type { CatalogCategory } from '@/types/catalog';

export async function fetchCategoryTree(brand: BrandId): Promise<CatalogCategory[]> {
  const res = await catalogFetch<ApiCategoryTreeResponse>('/accessories/categories/tree', {
    params: { brand }
  });
  return buildCategoryTree(res.counts ?? {}, brand);
}

export async function fetchCategoryTreeFlat(brand: BrandId) {
  const tree = await fetchCategoryTree(brand);
  return { tree, flat: flattenCategories(tree) };
}
