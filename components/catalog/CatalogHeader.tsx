'use client';

import Link from 'next/link';
import { useCategoryNode } from '@/lib/hooks';
import type { BrandId } from '@/lib/api/types';
import { brandHubHref, modelHubHref, subcategoriesHref } from '@/lib/catalog-url';
import { getBrand } from '@/lib/api';
import { getSectionLabel, type CatalogSectionId } from '@/lib/catalog/sections';
import { isCatalogUxV2 } from '@/lib/catalog/feature-flag';
import { BackLink } from '@/components/ui/BackLink';

type Props = {
  brand: BrandId;
  categoryId?: number;
  subcategoryId?: number;
  section?: CatalogSectionId;
  modelId?: number;
  modelName?: string;
};

export function CatalogHeader({
  brand,
  categoryId,
  subcategoryId,
  section,
  modelId,
  modelName
}: Props) {
  const { category, subcategory } = useCategoryNode(brand, categoryId, subcategoryId);
  const brandInfo = getBrand(brand);
  const uxV2 = isCatalogUxV2();

  const title = section
    ? getSectionLabel(section)
    : subcategory?.name ?? category?.name ?? brandInfo?.title ?? 'Товары';

  const backHref = modelId && uxV2 ? modelHubHref(brand, modelId) : brandHubHref(brand);
  const backLabel = modelName ?? brandInfo?.title ?? 'Назад';

  return (
    <header>
      {uxV2 ? <BackLink href={backHref}>{backLabel}</BackLink> : null}
      <h1 className="page-title">{title}</h1>
      {modelName && section ? <p className="caption mt-2">{modelName}</p> : null}
      {!section && category ? (
        <Link href={subcategoriesHref(brand, category.id)} className="caption mt-3 inline-block active:text-white/60">
          Уточнить категорию
        </Link>
      ) : null}
    </header>
  );
}
