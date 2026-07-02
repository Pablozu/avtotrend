'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import type { BrandId } from '@/lib/api/types';
import { searchHref } from '@/lib/catalog-url';

export function BrandHubSearch({ brand }: { brand: BrandId }) {
  const router = useRouter();
  const [value, setValue] = useState('');

  const goSearch = useCallback(
    (q: string) => {
      const trimmed = q.trim();
      const base = searchHref(brand);
      if (!trimmed) {
        router.push(base);
        return;
      }
      router.push(`${base}&q=${encodeURIComponent(trimmed)}`);
    },
    [brand, router]
  );

  return (
    <div className="hub-sticky-search">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          goSearch(value);
        }}
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Артикул или название"
          className="input-field w-full"
          enterKeyHint="search"
          autoComplete="off"
        />
      </form>
    </div>
  );
}
