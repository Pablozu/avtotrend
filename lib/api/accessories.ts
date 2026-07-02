import type { ProductDetailsDto, ProductListResponseDto } from '@/types/api';
import type { BrandId, ApiAccessoryDetail, ApiAccessoriesListResponse } from './types';
import { catalogFetch } from './client';
import { DEFAULT_PER_PAGE } from './config';
import { normalizeAccessoryDetail, normalizeAccessoriesList } from './normalizers/products';

function listPath(brand: BrandId) {
  if (brand === 'canam') return '/accessories';
  return `/${brand}/accessories`;
}

export type AccessoriesQuery = {
  page?: number;
  perPage?: number;
  categoryPath?: string;
  search?: string;
};

export async function fetchAccessories(
  brand: BrandId,
  query: AccessoriesQuery = {}
): Promise<ProductListResponseDto> {
  const res = await catalogFetch<ApiAccessoriesListResponse>(listPath(brand), {
    params: {
      page: query.page ?? 1,
      per_page: query.perPage ?? DEFAULT_PER_PAGE,
      category_path: query.categoryPath,
      search: query.search
    }
  });
  return normalizeAccessoriesList(res);
}

export async function fetchAccessory(id: number): Promise<ProductDetailsDto> {
  const res = await catalogFetch<ApiAccessoryDetail>(`/accessories/${id}`);
  return normalizeAccessoryDetail(res);
}

/** @deprecated Prefer fetchAccessories */
export const fetchProducts = fetchAccessories;

/** @deprecated Prefer fetchAccessory */
export const fetchProduct = fetchAccessory;
