'use client';

import { useSearchParams } from 'next/navigation';
import { SubcategoriesList } from '@/components/catalog/SubcategoriesList';
import { BackLink } from '@/components/ui/BackLink';
import { parseBrandId, getBrand } from '@/lib/api';
import { brandHubHref } from '@/lib/catalog-url';
import type { BrandId } from '@/lib/api/types';
import { isCatalogUxV2 } from '@/lib/catalog/feature-flag';

export function SubcategoriesPageClient() {
  const searchParams = useSearchParams();
  const brand = (parseBrandId(searchParams.get('brand')) ?? 'canam') as BrandId;
  const categoryId = searchParams.get('category') ? Number(searchParams.get('category')) : undefined;
  const brandInfo = getBrand(brand);
  const uxV2 = isCatalogUxV2();

  return (
    <main>
      <BackLink href={uxV2 ? brandHubHref(brand) : '/'}>
        {uxV2 ? brandInfo?.title ?? 'Назад' : 'Все категории'}
      </BackLink>
      <h1 className="page-title">Категории</h1>
      {uxV2 && !categoryId ? (
        <p className="caption mt-2">Расширенный режим</p>
      ) : null}
      <SubcategoriesList brand={brand} categoryId={categoryId} />
    </main>
  );
}
