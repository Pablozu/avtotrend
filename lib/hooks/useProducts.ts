'use client';

import { useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchAccessories } from '@/lib/api';
import type { BrandId } from '@/lib/api/types';
import { DEFAULT_PER_PAGE } from '@/lib/api/config';
import { useRateVersion } from '@/lib/catalog/currency-store';
import { enrichProductListResponse } from '@/lib/catalog/pricing';
import { queryKeys } from '@/lib/query/keys';

export type UseProductsParams = {
  brand: BrandId;
  categoryPath?: string;
  search?: string;
  perPage?: number;
  enabled?: boolean;
};

export function useProducts({
  brand,
  categoryPath,
  search,
  perPage = DEFAULT_PER_PAGE,
  enabled = true
}: UseProductsParams) {
  const rateVersion = useRateVersion();

  const query = useInfiniteQuery({
    queryKey: queryKeys.products(brand, { page: 1, perPage, categoryPath, search }),
    enabled,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      fetchAccessories(brand, {
        page: pageParam,
        perPage,
        categoryPath,
        search
      }),
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.limit;
      return loaded < lastPage.total ? lastPage.page + 1 : undefined;
    }
  });

  const data = useMemo(() => {
    if (!query.data) return undefined;
    return {
      ...query.data,
      pages: query.data.pages.map((page) => enrichProductListResponse(page))
    };
  }, [query.data, rateVersion]);

  return { ...query, data };
}
