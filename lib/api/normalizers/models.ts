import type { CatalogModel, CatalogModelDetail, CatalogModelTrim } from '@/types/catalog';
import type { ApiModel, ApiModelDetail, ApiModelTrim } from '../types';
import { resolveImageUrl } from './images';

const TRIM_SPEC_FIELDS: { key: keyof ApiModelTrim; label: string; ruKey?: string }[] = [
  { key: 'engine_hp', label: 'Двигатель', ruKey: 'engine_hp' },
  { key: 'transmission', label: 'Трансмиссия', ruKey: 'transmission' },
  { key: 'drivetrain', label: 'Привод', ruKey: 'drivetrain' },
  { key: 'front_suspension', label: 'Передняя подвеска', ruKey: 'front_suspension' },
  { key: 'rear_suspension', label: 'Задняя подвеска', ruKey: 'rear_suspension' },
  { key: 'dimensions', label: 'Габариты', ruKey: 'dimensions' },
  { key: 'ground_clearance', label: 'Клиренс', ruKey: 'ground_clearance' },
  { key: 'seats', label: 'Мест', ruKey: 'seats' },
  { key: 'warranty', label: 'Гарантия', ruKey: 'warranty' }
];

function localizedDescription(model: ApiModel | ApiModelDetail): string {
  return model.translations_ru?.description?.trim() || model.description?.trim() || '';
}

function trimSpecValue(trim: ApiModelTrim, key: keyof ApiModelTrim, ruKey?: string): string | undefined {
  const ru = ruKey && trim.translations_ru?.[ruKey];
  const raw = (typeof ru === 'string' && ru.trim() ? ru : trim[key]) as string | null | undefined;
  const text = raw?.trim();
  return text || undefined;
}

function normalizeTrim(trim: ApiModelTrim): CatalogModelTrim {
  const specs: { label: string; value: string }[] = [];
  for (const field of TRIM_SPEC_FIELDS) {
    const value = trimSpecValue(trim, field.key, field.ruKey);
    if (value) specs.push({ label: field.label, value });
  }

  return {
    id: trim.id,
    name: trim.name,
    priceUsd: trim.price,
    engine: trim.engine,
    sku: trim.sku,
    specs
  };
}

export function normalizeModel(model: ApiModel, brand: CatalogModel['brand']): CatalogModel {
  return {
    id: model.id,
    brand,
    name: model.name,
    slug: model.slug,
    year: model.year,
    startPriceUsd: model.start_price,
    imageUrl: resolveImageUrl(model.image_local ?? model.image_url ?? null),
    description: localizedDescription(model),
    sku: model.sku,
    engineName: model.engine_name,
    vehicleType: model.vehicle_type,
    category: model.category,
    trimsCount: model.trims_count
  };
}

export function normalizeModelDetail(
  model: ApiModelDetail,
  brand: CatalogModelDetail['brand']
): CatalogModelDetail {
  const gallery =
    model.gallery_images
      ?.map((img) => resolveImageUrl(img.local ?? img.url ?? null))
      .filter((src): src is string => Boolean(src)) ?? [];

  const cover = resolveImageUrl(model.image_local ?? model.image_url ?? null);
  const images = cover ? [cover, ...gallery.filter((g) => g !== cover)] : gallery;
  const trims = (model.trims ?? []).map(normalizeTrim);

  return {
    ...normalizeModel(model, brand),
    images,
    trims,
    trimsCount: trims.length || model.trims_count
  };
}
