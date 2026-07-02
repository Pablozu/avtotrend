'use client';



import { useEffect } from 'react';

import { CurrencyProvider } from '@/components/catalog/CurrencyProvider';

import { QueryProvider } from '@/lib/query/provider';

import { initTelegram } from '@/lib/telegram';



export function Providers({ children }: { children: React.ReactNode }) {

  useEffect(() => {

    const tg = initTelegram();

    if (tg) {

      tg.expand();

      tg.ready();

    }

  }, []);



  return (

    <QueryProvider>

      <CurrencyProvider>{children}</CurrencyProvider>

    </QueryProvider>

  );

}

