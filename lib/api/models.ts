import type { BrandId, ApiModel, ApiModelDetail } from './types';
import { catalogFetch } from './client';
import { normalizeModel, normalizeModelDetail } from './normalizers/models';
import type { CatalogModel, CatalogModelDetail } from '@/types/catalog';

function modelsPath(brand: BrandId) {
  if (brand === 'canam') return '/models';
  return `/${brand}/models`;
}

function modelDetailPath(brand: BrandId, id: number) {
  if (brand === 'canam') return `/models/${id}`;
  return `/${brand}/models/${id}`;
}

export async function fetchModels(brand: BrandId): Promise<CatalogModel[]> {
  const data = await catalogFetch<ApiModel[]>(modelsPath(brand));
  return data.map((m) => normalizeModel(m, brand));
}

export async function fetchModel(brand: BrandId, id: number): Promise<CatalogModelDetail> {
  const data = await catalogFetch<ApiModelDetail>(modelDetailPath(brand, id));
  return normalizeModelDetail(data, brand);
}
