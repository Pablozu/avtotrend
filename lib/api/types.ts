export type BrandId = 'canam' | 'seadoo' | 'skidoo';

export type ApiAccessory = {
  id: number;
  product_id: string;
  title: string;
  price: number;
  final_price: number;
  category_path: string;
  store?: string;
  vehicle_type?: string;
  image_url: string | null;
  image_local: string | null;
  stock_quantity?: number;
  coming_soon?: boolean;
  view_only?: boolean;
  translations_ru?: { title?: string; description?: string } | null;
};

export type ApiAccessoryDetail = ApiAccessory & {
  brand?: BrandId;
  description?: string;
  product_url?: string;
  fitson?: string[];
};

export type ApiAccessoriesListResponse = {
  items: ApiAccessory[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
};

export type ApiCategoryTreeResponse = {
  counts: Record<string, number>;
  total_items?: number;
  brand?: string;
};

export type ApiModel = {
  id: number;
  name: string;
  slug: string;
  category?: string;
  vehicle_type?: string;
  year?: number;
  start_price?: number;
  image_url?: string | null;
  image_local?: string | null;
  description?: string;
  sku?: string;
  engine_name?: string;
  trims_count?: number;
  translations_ru?: { description?: string } | null;
};

export type ApiModelTrim = {
  id: number;
  name: string;
  price?: number;
  price_formatted?: string;
  sku?: string;
  engine?: string;
  engine_hp?: string | null;
  transmission?: string | null;
  drivetrain?: string | null;
  front_suspension?: string | null;
  rear_suspension?: string | null;
  dimensions?: string | null;
  ground_clearance?: string | null;
  seats?: string | null;
  warranty?: string | null;
  translations_ru?: Record<string, string | null> | null;
};

export type ApiModelDetail = ApiModel & {
  gallery_images?: { url?: string; local?: string }[];
  trims?: ApiModelTrim[];
  transport_fees?: number;
  commodity_fees?: number;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly path: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
