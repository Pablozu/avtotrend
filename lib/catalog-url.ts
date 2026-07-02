import type { BrandId } from '@/lib/api/types';
import type { CatalogCategory } from '@/types/catalog';
import type { CatalogSectionId } from '@/lib/catalog/sections';

export function catalogUrl(params: {
  brand: BrandId;
  category?: number;
  subcategory?: number;
  section?: CatalogSectionId;
  modelId?: number;
}) {
  const sp = new URLSearchParams();
  sp.set('brand', params.brand);
  if (params.category) sp.set('category', String(params.category));
  if (params.subcategory) sp.set('subcategory', String(params.subcategory));
  if (params.section) sp.set('section', params.section);
  if (params.modelId) sp.set('modelId', String(params.modelId));
  return sp;
}

export function brandHubHref(brand: BrandId) {
  return `/brand?brand=${brand}`;
}

export function searchHref(brand?: BrandId) {
  return brand ? `/search?brand=${brand}` : '/search';
}

export function modelsHref(brand: BrandId) {
  return `/models?brand=${brand}`;
}

export function modelHubHref(brand: BrandId, modelId: number) {
  return `/model?brand=${brand}&id=${modelId}`;
}

export function catalogModelSectionHref(
  brand: BrandId,
  modelId: number,
  section: CatalogSectionId
) {
  return `/catalog?${catalogUrl({ brand, section, modelId }).toString()}`;
}

export function catalogSectionHref(brand: BrandId, section: CatalogSectionId) {
  return `/catalog?${catalogUrl({ brand, section }).toString()}`;
}

export function subcategoriesHref(brand: BrandId, categoryId?: number) {
  const sp = catalogUrl({ brand, category: categoryId });
  return `/subcategories?${sp.toString()}`;
}

export function catalogHref(brand: BrandId, categoryId?: number, subcategoryId?: number) {
  const sp = catalogUrl({ brand, category: categoryId, subcategory: subcategoryId });
  return `/catalog?${sp.toString()}`;
}

export function categoryLink(node: CatalogCategory, brand: BrandId) {
  const hasChildren = node.children.length > 0;
  if (hasChildren) return subcategoriesHref(brand, node.id);
  return catalogHref(brand, node.id);
}
