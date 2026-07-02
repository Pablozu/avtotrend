'use client';

import { create } from 'zustand';
import {
  getUsdRubRate,
  isRateCacheFresh,
  logCachedRateOnBoot,
  refreshUsdRubRate
} from './currency';

type CurrencyState = {
  rateVersion: number;
  status: 'idle' | 'loading' | 'ready' | 'error';
  init: () => Promise<void>;
};

export const useCurrencyStore = create<CurrencyState>((set, get) => ({
  rateVersion: 0,
  status: 'idle',

  init: async () => {
    if (get().status === 'loading') return;

    const existing = getUsdRubRate();
    if (existing != null) {
      logCachedRateOnBoot();
      set({ status: 'ready', rateVersion: get().rateVersion + 1 });
    }

    if (existing != null && isRateCacheFresh()) {
      console.info('[currency] USD/RUB rate cache is fresh; skip network refresh');
      return;
    }

    set({ status: 'loading' });
    console.info('[currency] Fetching USD/RUB rate…');

    const rate = await refreshUsdRubRate();

    if (rate != null) {
      set({ status: 'ready', rateVersion: get().rateVersion + 1 });
      console.info('[currency] USD/RUB rate updated in store');
      return;
    }

    if (existing != null) {
      set({ status: 'ready', rateVersion: get().rateVersion + 1 });
      console.warn('[currency] Network failed; continuing with stale cached rate');
      return;
    }

    set({ status: 'error' });
    console.warn('[currency] No USD/RUB rate available');
  }
}));

export function useRateVersion() {
  return useCurrencyStore((s) => s.rateVersion);
}

export function useCurrencyStatus() {
  return useCurrencyStore((s) => s.status);
}
