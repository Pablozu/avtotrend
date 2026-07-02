'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchModel, fetchModels } from '@/lib/api';
import type { BrandId } from '@/lib/api/types';
import { useRateVersion } from '@/lib/catalog/currency-store';
import { enrichCatalogModelDetail, enrichCatalogModels } from '@/lib/catalog/pricing';
import { queryKeys } from '@/lib/query/keys';

export function useModels(brand: BrandId | undefined) {
  const rateVersion = useRateVersion();

  const query = useQuery({
    queryKey: queryKeys.models(brand ?? 'canam'),
    queryFn: () => fetchModels(brand!),
    enabled: Boolean(brand),
    staleTime: 5 * 60_000
  });

  const data = useMemo(
    () => (query.data ? enrichCatalogModels(query.data) : undefined),
    [query.data, rateVersion]
  );

  return { ...query, data };
}

export function useModel(brand: BrandId | undefined, id: number) {
  const rateVersion = useRateVersion();

  const query = useQuery({
    queryKey: queryKeys.model(brand ?? 'canam', id),
    queryFn: () => fetchModel(brand!, id),
    enabled: Boolean(brand) && Number.isFinite(id) && id > 0
  });

  const data = useMemo(
    () => (query.data ? enrichCatalogModelDetail(query.data) : undefined),
    [query.data, rateVersion]
  );

  return { ...query, data };
}
