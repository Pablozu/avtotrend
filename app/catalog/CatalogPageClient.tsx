'use client';

import { useSearchParams } from 'next/navigation';
import { CatalogHeader } from '@/components/catalog/CatalogHeader';
import { ProductGrid } from '@/components/ProductGrid';
import { useCategoryNode, useModel } from '@/lib/hooks';
import { parseBrandId } from '@/lib/api';
import type { BrandId } from '@/lib/api/types';
import { getSectionCategoryPath, parseCatalogSection } from '@/lib/catalog/sections';

export function CatalogPageClient() {
  const searchParams = useSearchParams();
  const brand = (parseBrandId(searchParams.get('brand')) ?? 'canam') as BrandId;
  const categoryId = searchParams.get('category') ? Number(searchParams.get('category')) : undefined;
  const subcategoryId = searchParams.get('subcategory')
    ? Number(searchParams.get('subcategory'))
    : undefined;
  const section = parseCatalogSection(searchParams.get('section'));
  const modelId = searchParams.get('modelId') ? Number(searchParams.get('modelId')) : undefined;
  const sectionPath = section ? getSectionCategoryPath(brand, section) : undefined;

  const { data: model } = useModel(brand, modelId && modelId > 0 ? modelId : 0);
  const modelSearch = modelId && model?.name ? model.name : undefined;

  const { categoryPath: treePath, isLoading: categoriesLoading } = useCategoryNode(
    brand,
    categoryId,
    subcategoryId
  );

  const categoryPath = sectionPath ?? treePath;

  const showProducts =
    Boolean(modelSearch) ||
    Boolean(sectionPath) ||
    !categoriesLoading ||
    treePath !== undefined ||
    !categoryId;

  return (
    <main>
      <CatalogHeader
        brand={brand}
        categoryId={categoryId}
        subcategoryId={subcategoryId}
        section={section}
        modelId={modelId}
        modelName={model?.name}
      />

      <div className="mt-8">
        {showProducts ? (
          <ProductGrid brand={brand} categoryPath={categoryPath} q={modelSearch} />
        ) : null}
      </div>
    </main>
  );
}
