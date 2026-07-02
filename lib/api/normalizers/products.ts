import type { ProductDetailsDto, ProductListItemDto } from '@/types/api';
import type { ApiAccessory, ApiAccessoryDetail } from '../types';
import { resolveImageUrl } from './images';

function localizedTitle(item: ApiAccessory | ApiAccessoryDetail): string {
  return item.translations_ru?.title?.trim() || item.title;
}

function localizedDescription(item: ApiAccessoryDetail): string {
  return (
    item.translations_ru?.description?.trim() ||
    item.description?.trim() ||
    ''
  );
}

function categoryParts(path: string | undefined) {
  const parts = (path ?? '').split('|').filter(Boolean);
  return {
    categoryName: parts[0] ?? '',
    subcategoryName: parts[parts.length - 1] ?? parts[0] ?? ''
  };
}

function usdFromAccessory(item: ApiAccessory): number {
  return item.final_price ?? item.price;
}

function baseProductFields(item: ApiAccessory) {
  const priceUsd = usdFromAccessory(item);
  const { categoryName, subcategoryName } = categoryParts(item.category_path);
  return {
    id: item.id,
    name: localizedTitle(item),
    priceUsd,
    thumbnail: resolveImageUrl(item.image_local ?? item.image_url),
    productCode: item.product_id,
    categoryPath: item.category_path,
    inStock: (item.stock_quantity ?? 0) > 0,
    categoryName,
    subcategoryName
  };
}

export function normalizeAccessory(item: ApiAccessory): ProductListItemDto {
  return baseProductFields(item);
}

export function normalizeAccessoryDetail(item: ApiAccessoryDetail): ProductDetailsDto {
  const images = [
    resolveImageUrl(item.image_local),
    resolveImageUrl(item.image_url)
  ].filter((src): src is string => Boolean(src));

  const { categoryName, subcategoryName } = categoryParts(item.category_path);
  const priceUsd = usdFromAccessory(item);

  return {
    id: item.id,
    name: localizedTitle(item),
    description: localizedDescription(item),
    priceUsd,
    images,
    productCode: item.product_id,
    brand: item.brand,
    inStock: (item.stock_quantity ?? 0) > 0,
    subcategory: {
      id: 0,
      name: subcategoryName,
      category: { id: 0, name: categoryName }
    }
  };
}

export function normalizeAccessoriesList(res: {
  items: ApiAccessory[];
  total: number;
  page: number;
  per_page: number;
}) {
  return {
    page: res.page,
    limit: res.per_page,
    total: res.total,
    items: res.items.map(normalizeAccessory)
  };
}
