'use client';

import Link from 'next/link';
import { CategoryCard } from '@/components/CategoryCard';
import { ErrorBlock, LoadingBlock } from '@/components/ui/QueryState';
import { useCategoryTree } from '@/lib/hooks';
import { findCategoryById } from '@/lib/api';
import { catalogHref, subcategoriesHref } from '@/lib/catalog-url';
import type { BrandId } from '@/lib/api/types';
import { getBrand } from '@/lib/api';

type Props = {
  brand: BrandId;
  categoryId?: number;
};

export function SubcategoriesList({ brand, categoryId }: Props) {
  const { data, isLoading, isError, refetch } = useCategoryTree(brand);
  const brandInfo = getBrand(brand);

  const activeCategory = categoryId && data ? findCategoryById(data.tree, categoryId) : undefined;
  const items = activeCategory ? activeCategory.children : data?.tree ?? [];

  if (isLoading) return <LoadingBlock />;
  if (isError) return <ErrorBlock onRetry={() => refetch()} />;

  return (
    <>
      {activeCategory ? (
        <p className="caption mt-2">{activeCategory.name}</p>
      ) : (
        <p className="caption mt-2">{brandInfo?.subtitle}</p>
      )}

      <div className="mt-4 divide-y divide-white/[0.06] rounded-[1.25rem] bg-white/[0.02] px-4">
        {items.length ? (
          items.map((node) => (
            <CategoryCard
              key={node.id}
              name={node.name}
              href={
                node.children.length > 0
                  ? subcategoriesHref(brand, node.id)
                  : catalogHref(brand, node.id)
              }
              meta={node.productCount ? String(node.productCount) : undefined}
              variant="row"
            />
          ))
        ) : (
          <div className="py-8 text-center">
            {activeCategory ? (
              <Link href={catalogHref(brand, activeCategory.id)} className="caption active:text-white/60">
                Смотреть товары
              </Link>
            ) : (
              <p className="caption">Категории не найдены</p>
            )}
          </div>
        )}
      </div>
    </>
  );
}
