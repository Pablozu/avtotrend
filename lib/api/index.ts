export {
  CATALOG_PROXY_BASE,
  CATALOG_UPSTREAM_BASE,
  CATALOG_ASSETS_ORIGIN,
  ORDERS_API_BASE
} from './config';
/** @deprecated */ export { CATALOG_API_BASE } from './config';
export { catalogFetch } from './client';
export { ApiError } from './types';
export type { BrandId, ApiAccessory, ApiAccessoryDetail } from './types';

export { BRANDS, getBrands, getBrand, parseBrandId } from './brands';
export { fetchCategoryTree, fetchCategoryTreeFlat } from './categories';
export { fetchModels, fetchModel } from './models';
export { fetchAccessories, fetchAccessory, fetchProducts, fetchProduct } from './accessories';
export type { AccessoriesQuery } from './accessories';
export { searchAccessories } from './search';
export { createOrder } from './orders';

export {
  buildCategoryTree,
  flattenCategories,
  findCategoryById,
  toLegacyCategories
} from './normalizers/categories';

export { resolveImageUrl } from './normalizers/images';
