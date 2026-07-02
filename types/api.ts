import type { BrandId } from '@/lib/api/types';

/** @deprecated Use CatalogCategory from @/types/catalog for new code */
export type CategoryDto = {
  id: number;
  name: string;
  subcategories: { id: number; name: string }[];
};

export type ProductListItemDto = {
  id: number;
  name: string;
  priceUsd: number;
  priceRub?: number;
  /** Amount in RUB for cart / checkout — set only after conversion */
  price?: number;
  thumbnail: string | null;
  productCode?: string;
  categoryPath?: string;
  inStock?: boolean;
  categoryName?: string;
  subcategoryName?: string;
};

export type ProductListResponseDto = {
  page: number;
  limit: number;
  total: number;
  items: ProductListItemDto[];
};

export type ProductDetailsDto = {
  id: number;
  name: string;
  description: string;
  priceUsd: number;
  priceRub?: number;
  price?: number;
  images: string[];
  productCode?: string;
  brand?: BrandId;
  inStock?: boolean;
  subcategory: {
    id: number;
    name: string;
    category: { id: number; name: string };
  };
};

export type OrderItemDto = {
  productId: number;
  name: string;
  price: number;
  qty: number;
};

export type CreateOrderPayload = {
  telegram?: { userId?: number | string; username?: string; firstName?: string };
  name: string;
  phone: string;
  comment?: string;
  items: OrderItemDto[];
};
