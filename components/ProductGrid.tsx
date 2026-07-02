'use client';

import { useEffect, useMemo, useRef } from 'react';
import type { ProductListItemDto } from '@/types/api';
import { ProductCard } from './ProductCard';
import { ErrorBlock, LoadingBlock } from './ui/QueryState';
import { useProducts } from '@/lib/hooks';
import type { BrandId } from '@/lib/api/types';

type Props = {
  brand: BrandId;
  categoryPath?: string;
  q?: string;
};

export function ProductGrid({ brand, categoryPath, q }: Props) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const search = q?.trim() || undefined;

  const { data, isLoading, isError, isFetchingNextPage, hasNextPage, fetchNextPage, refetch } =
    useProducts({
      brand,
      categoryPath,
      search,
      enabled: Boolean(brand) && (search ? search.length > 0 : true)
    });

  const items = useMemo(
    () => data?.pages.flatMap((p) => p.items) ?? [],
    [data?.pages]
  );

  const total = data?.pages[0]?.total ?? null;
  const loading = isLoading || isFetchingNextPage;
  const hasMore = total === null ? Boolean(hasNextPage) : items.length < total;

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || loading) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage) fetchNextPage();
      },
      { rootMargin: '600px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, loading, hasNextPage, fetchNextPage]);

  if (isLoading && !items.length) {
    return <LoadingBlock label="Загрузка…" />;
  }

  if (isError) {
    return <ErrorBlock onRetry={() => refetch()} />;
  }

  return (
    <div>
      <div className="product-grid">
        {items.map((p: ProductListItemDto) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
      <div ref={sentinelRef} className="h-10" />
      {loading ? (
        <p className="caption py-4 text-center">Загрузка…</p>
      ) : !hasMore && items.length ? (
        <p className="caption py-6 text-center">Конец списка</p>
      ) : !items.length ? (
        <p className="caption py-8 text-center">Нет товаров</p>
      ) : null}
    </div>
  );
}
