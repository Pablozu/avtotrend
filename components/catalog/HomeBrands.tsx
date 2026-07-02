'use client';

import { CategoryCard } from '@/components/CategoryCard';
import { ErrorBlock, LoadingBlock } from '@/components/ui/QueryState';
import { useBrands } from '@/lib/hooks';
import { brandHubHref, subcategoriesHref } from '@/lib/catalog-url';
import { isCatalogUxV2 } from '@/lib/catalog/feature-flag';

export function HomeBrands() {
  const { data: brands, isLoading, isError, refetch } = useBrands();
  const uxV2 = isCatalogUxV2();

  if (isLoading) return <LoadingBlock label="Загрузка…" />;
  if (isError) return <ErrorBlock onRetry={() => refetch()} />;

  return (
    <div className="mt-8 flex flex-col gap-4">
      {brands?.map((b) => (
        <CategoryCard
          key={b.id}
          brandId={b.id}
          name={b.title}
          meta={b.subtitle}
          href={uxV2 ? brandHubHref(b.id) : subcategoriesHref(b.id)}
          variant="homeBrand"
        />
      ))}
    </div>
  );
}
