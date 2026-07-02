'use client';

import clsx from 'clsx';
import { useCurrencyStatus } from '@/lib/catalog/currency-store';
import { formatRubPrice } from '@/lib/catalog/price';

type Props = {
  priceRub?: number;
  /** USD price is known but RUB conversion is pending (rate loading) */
  awaitingConversion?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
};

const SIZE_CLASS: Record<NonNullable<Props['size']>, string> = {
  sm: 'text-[0.9375rem]',
  md: 'text-[1.0625rem]',
  lg: 'text-[1.375rem]'
};

export function PriceDisplay({
  priceRub,
  awaitingConversion = false,
  className,
  size = 'md'
}: Props) {
  const status = useCurrencyStatus();
  const isLoading = status === 'loading' || status === 'idle';

  if (priceRub != null && priceRub > 0) {
    return (
      <span
        className={clsx(
          'font-semibold tracking-[-0.01em] text-white tabular-nums',
          SIZE_CLASS[size],
          className
        )}
      >
        {formatRubPrice(priceRub)}
      </span>
    );
  }

  if (status === 'error') {
    return (
      <span className={clsx('caption text-amber-400/90', className)} aria-live="polite">
        курс недоступен
      </span>
    );
  }

  if (isLoading || awaitingConversion) {
    return (
      <span
        className={clsx('caption animate-pulse text-white/40 tabular-nums', className)}
        aria-live="polite"
      >
        {isLoading ? '…' : 'загрузка цены'}
      </span>
    );
  }

  return (
    <span className={clsx('caption text-white/40', className)} aria-live="polite">
      загрузка цены
    </span>
  );
}
