'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProductGrid } from '@/components/ProductGrid';
import { SearchBox } from '@/components/SearchBox';
import { BackLink } from '@/components/ui/BackLink';
import { parseBrandId, getBrand } from '@/lib/api';
import type { BrandId } from '@/lib/api/types';
import { brandHubHref } from '@/lib/catalog-url';
import { isCatalogUxV2 } from '@/lib/catalog/feature-flag';

export function SearchPageClient() {
  const searchParams = useSearchParams();
  const brandFromUrl = parseBrandId(searchParams.get('brand'));
  const qFromUrl = searchParams.get('q') ?? '';

  const [q, setQ] = useState(qFromUrl);
  const [brand, setBrand] = useState<BrandId>(brandFromUrl ?? 'canam');

  useEffect(() => {
    if (brandFromUrl) setBrand(brandFromUrl);
  }, [brandFromUrl]);

  useEffect(() => {
    setQ(qFromUrl);
  }, [qFromUrl]);

  const trimmed = useMemo(() => q.trim(), [q]);
  const brandInfo = getBrand(brand);
  const uxV2 = isCatalogUxV2();

  return (
    <main>
      {uxV2 ? <BackLink href={brandHubHref(brand)}>{brandInfo?.title ?? 'Назад'}</BackLink> : null}
      <h1 className="page-title">Поиск</h1>

      <div className="sticky top-0 z-10 -mx-1 bg-[rgb(var(--tg-bg))]/95 pb-4 pt-2 backdrop-blur-md">
        <SearchBox value={q} onChange={setQ} brand={brand} onBrandChange={setBrand} />
      </div>

      {trimmed ? (
        <div className="mt-2">
          <ProductGrid brand={brand} q={trimmed} />
        </div>
      ) : null}
    </main>
  );
}
