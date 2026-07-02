'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { searchAccessories } from '@/lib/api';
import type { BrandId } from '@/lib/api/types';
import { SEARCH_PER_PAGE } from '@/lib/api/config';
import { useRateVersion } from '@/lib/catalog/currency-store';
import { enrichProductListResponse } from '@/lib/catalog/pricing';
import { queryKeys } from '@/lib/query/keys';

export function useSearch(brand: BrandId, query: string, enabled = true) {
  const trimmed = query.trim();
  const rateVersion = useRateVersion();

  const result = useQuery({
    queryKey: queryKeys.search(brand, trimmed, 1),
    queryFn: () => searchAccessories(brand, trimmed, { perPage: SEARCH_PER_PAGE }),
    enabled: enabled && trimmed.length > 0,
    staleTime: 30_000
  });

  const data = useMemo(
    () => (result.data ? enrichProductListResponse(result.data) : undefined),
    [result.data, rateVersion]
  );

  return { ...result, data };
}
