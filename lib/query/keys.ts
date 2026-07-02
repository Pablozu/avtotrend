import type { BrandId } from '@/lib/api/types';
import type { AccessoriesQuery } from '@/lib/api/accessories';

export const queryKeys = {
  brands: ['brands'] as const,
  categoryTree: (brand: BrandId) => ['categories', 'tree', brand] as const,
  models: (brand: BrandId) => ['models', brand] as const,
  model: (brand: BrandId, id: number) => ['models', brand, id] as const,
  products: (brand: BrandId, filters: AccessoriesQuery) =>
    ['products', brand, filters] as const,
  product: (id: number) => ['product', id] as const,
  search: (brand: BrandId, q: string, page: number) => ['search', brand, q, page] as const
};
