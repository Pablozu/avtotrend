'use client';

import { useQuery } from '@tanstack/react-query';
import { getBrands } from '@/lib/api';
import { queryKeys } from '@/lib/query/keys';

export function useBrands() {
  return useQuery({
    queryKey: queryKeys.brands,
    queryFn: () => getBrands(),
    staleTime: Infinity
  });
}
