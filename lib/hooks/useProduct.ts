'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchAccessory } from '@/lib/api';
import { useRateVersion } from '@/lib/catalog/currency-store';
import { enrichProductDetail } from '@/lib/catalog/pricing';
import { queryKeys } from '@/lib/query/keys';

export function useProduct(id: number, enabled = true) {
  const rateVersion = useRateVersion();

  const query = useQuery({
    queryKey: queryKeys.product(id),
    queryFn: () => fetchAccessory(id),
    enabled: enabled && Number.isFinite(id) && id > 0
  });

  const data = useMemo(
    () => (query.data ? enrichProductDetail(query.data) : undefined),
    [query.data, rateVersion]
  );

  return { ...query, data };
}
