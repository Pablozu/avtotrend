'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useCurrencyStore } from '@/lib/catalog/currency-store';

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const init = useCurrencyStore((s) => s.init);
  const rateVersion = useCurrencyStore((s) => s.rateVersion);
  const queryClient = useQueryClient();

  useEffect(() => {
    console.info('[currency] CurrencyProvider: initializing exchange rate');
    void init();
  }, [init]);

  useEffect(() => {
    if (rateVersion > 0) {
      queryClient.invalidateQueries();
    }
  }, [rateVersion, queryClient]);

  return children;
}
