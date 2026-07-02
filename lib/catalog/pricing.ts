import type { ProductDetailsDto, ProductListItemDto, ProductListResponseDto } from '@/types/api';
import type { CatalogModel, CatalogModelDetail, CatalogModelTrim } from '@/types/catalog';
import { convertUsdToRub } from './currency';

export type WithRubPrice = {
  priceUsd: number;
  priceRub?: number;
  /** Cart / checkout amount in RUB — only when conversion succeeded */
  price?: number;
};

function applyRubFields(priceUsd: number): WithRubPrice {
  const priceRub = convertUsdToRub(priceUsd) ?? undefined;
  return {
    priceUsd,
    priceRub,
    price: priceRub
  };
}

/** Prefer model start price in RUB, else active trim; ignores 0 and null. */
export function pickModelDisplayRub(
  model: Pick<CatalogModel, 'startPriceRub' | 'startPriceUsd'>,
  activeTrim?: Pick<CatalogModelTrim, 'priceRub' | 'priceUsd'>
): number | undefined {
  if (model.startPriceRub != null && model.startPriceRub > 0) {
    return model.startPriceRub;
  }
  if (activeTrim?.priceRub != null && activeTrim.priceRub > 0) {
    return activeTrim.priceRub;
  }
  return undefined;
}

export function modelHasUsdPrice(
  model: Pick<CatalogModel, 'startPriceUsd'>,
  activeTrim?: Pick<CatalogModelTrim, 'priceUsd'>
): boolean {
  return (
    (model.startPriceUsd != null && Number.isFinite(model.startPriceUsd)) ||
    (activeTrim?.priceUsd != null && Number.isFinite(activeTrim.priceUsd))
  );
}

export function enrichProductListItem(item: ProductListItemDto): ProductListItemDto {
  const priced = applyRubFields(item.priceUsd);
  return { ...item, ...priced };
}

export function enrichProductDetail(item: ProductDetailsDto): ProductDetailsDto {
  const priced = applyRubFields(item.priceUsd);
  return { ...item, ...priced };
}

export function enrichProductListResponse(res: ProductListResponseDto): ProductListResponseDto {
  return {
    ...res,
    items: res.items.map(enrichProductListItem)
  };
}

function enrichTrim(trim: CatalogModelTrim): CatalogModelTrim {
  if (trim.priceUsd == null) return trim;
  const priced = applyRubFields(trim.priceUsd);
  return {
    ...trim,
    priceUsd: priced.priceUsd,
    priceRub: priced.priceRub,
    price: priced.price
  };
}

export function enrichCatalogModel(model: CatalogModel): CatalogModel {
  if (model.startPriceUsd == null) return model;
  const priced = applyRubFields(model.startPriceUsd);
  return {
    ...model,
    startPriceUsd: priced.priceUsd,
    startPriceRub: priced.priceRub,
    startPrice: priced.priceRub
  };
}

export function enrichCatalogModelDetail(model: CatalogModelDetail): CatalogModelDetail {
  const base = enrichCatalogModel(model);
  return {
    ...model,
    ...base,
    trims: model.trims.map(enrichTrim)
  };
}

export function enrichCatalogModels(models: CatalogModel[]): CatalogModel[] {
  return models.map(enrichCatalogModel);
}
