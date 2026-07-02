'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchCategoryTreeFlat, findCategoryById, toLegacyCategories } from '@/lib/api';
import type { BrandId } from '@/lib/api/types';
import { queryKeys } from '@/lib/query/keys';

export function useCategoryTree(brand: BrandId | undefined) {
  const query = useQuery({
    queryKey: queryKeys.categoryTree(brand ?? 'canam'),
    queryFn: () => fetchCategoryTreeFlat(brand!),
    enabled: Boolean(brand),
    staleTime: 5 * 60_000
  });

  const legacyCategories = useMemo(
    () => (query.data ? toLegacyCategories(query.data.tree) : []),
    [query.data]
  );

  return { ...query, legacyCategories };
}

export function useCategoryNode(
  brand: BrandId | undefined,
  categoryId?: number,
  subcategoryId?: number
) {
  const { data, ...rest } = useCategoryTree(brand);

  const category = useMemo(() => {
    if (!data || !categoryId) return undefined;
    return findCategoryById(data.tree, categoryId);
  }, [data, categoryId]);

  const subcategory = useMemo(() => {
    if (!data || !subcategoryId) return undefined;
    return findCategoryById(data.tree, subcategoryId);
  }, [data, subcategoryId]);

  const categoryPath = subcategory?.path ?? category?.path;

  return { category, subcategory, categoryPath, tree: data?.tree, flat: data?.flat, ...rest };
}
