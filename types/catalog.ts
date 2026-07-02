import type { BrandId } from '@/lib/api/types';

export type Brand = {
  id: BrandId;
  /** Technical / API brand label */
  name: string;
  /** User-facing category title */
  title: string;
  /** Brand subtitle on cards */
  subtitle: string;
  slug: string;
};

export type CatalogCategory = {
  id: number;
  name: string;
  path: string;
  brand: BrandId;
  productCount: number;
  children: CatalogCategory[];
};

export type CatalogModelTrim = {
  id: number;
  name: string;
  priceUsd?: number;
  priceRub?: number;
  /** Display / legacy: RUB */
  price?: number;
  engine?: string;
  sku?: string;
  specs: { label: string; value: string }[];
};

export type CatalogModel = {
  id: number;
  brand: BrandId;
  name: string;
  slug: string;
  year?: number;
  startPriceUsd?: number;
  startPriceRub?: number;
  /** Display: from price in RUB */
  startPrice?: number;
  imageUrl: string | null;
  description: string;
  sku?: string;
  engineName?: string;
  vehicleType?: string;
  category?: string;
  trimsCount?: number;
};

export type CatalogModelDetail = CatalogModel & {
  images: string[];
  trims: CatalogModelTrim[];
};

export type ProductListFilters = {
  brand: BrandId;
  page?: number;
  perPage?: number;
  categoryPath?: string;
  search?: string;
};
