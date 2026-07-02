'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { BrandPicker } from '@/components/BrandPicker';
import { PriceDisplay } from '@/components/catalog/PriceDisplay';
import { useSearch } from '@/lib/hooks';
import type { BrandId } from '@/lib/api/types';

export function SearchBox({
  value,
  onChange,
  brand,
  onBrandChange
}: {
  value: string;
  onChange: (v: string) => void;
  brand: BrandId;
  onBrandChange: (brand: BrandId) => void;
}) {
  const trimmed = useMemo(() => value.trim(), [value]);
  const [debounced, setDebounced] = useState(trimmed);

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(trimmed), 200);
    return () => window.clearTimeout(t);
  }, [trimmed]);

  const { data, isLoading, isError, refetch } = useSearch(brand, debounced);
  const suggestions = data?.items ?? [];

  return (
    <div>
      <BrandPicker value={brand} onChange={onBrandChange} />

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Артикул или название"
        className="input-field mt-4"
        enterKeyHint="search"
        autoComplete="off"
      />

      <div className="mt-6">
        {isLoading ? <p className="caption">Поиск…</p> : null}
        {isError ? (
          <button type="button" className="caption text-red-400/90" onClick={() => refetch()}>
            Ошибка. Повторить
          </button>
        ) : null}
        {suggestions.length ? (
          <div>
            {suggestions.map((s) => (
              <Link key={s.id} href={`/product/${s.id}`} className="suggestion-row block">
                <p className="line-clamp-2 text-[0.9375rem] font-medium text-white">{s.name}</p>
                {s.productCode ? <p className="text-sku mt-1">{s.productCode}</p> : null}
                <div className="mt-2">
                  <PriceDisplay
                    priceRub={s.priceRub}
                    awaitingConversion={s.priceRub == null}
                    size="sm"
                  />
                </div>
              </Link>
            ))}
          </div>
        ) : debounced && !isLoading && !isError ? (
          <p className="caption py-6">Ничего не найдено</p>
        ) : null}
      </div>
    </div>
  );
}
