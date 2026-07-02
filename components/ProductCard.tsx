'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { ProductListItemDto } from '@/types/api';
import { PriceDisplay } from '@/components/catalog/PriceDisplay';
import { useCartStore } from '@/lib/cartStore';
import { hapticSuccess } from '@/lib/telegram';

export function ProductCard({ p }: { p: ProductListItemDto }) {
  const cartItem = useCartStore((s) => s.items[p.id]);
  const add = useCartStore((s) => s.add);

  const qty = cartItem?.qty ?? 0;
  const canAdd = p.priceRub != null && p.price != null;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (p.priceRub == null || p.price == null) return;
    add(
      {
        id: p.id,
        name: p.name,
        priceUsd: p.priceUsd,
        priceRub: p.priceRub,
        price: p.price,
        thumbnail: p.thumbnail
      },
      1
    );
    hapticSuccess();
  };

  return (
    <article className="marketplace-card">
      <div className="relative p-2 pb-0">
        <Link
          href={`/product/${p.id}`}
          className="block transition-transform duration-150 active:scale-[0.98]"
        >
          <div className="marketplace-card-media">
            {p.thumbnail ? (
              <Image
                src={p.thumbnail}
                alt=""
                fill
                sizes="(max-width: 768px) 45vw, 220px"
                className="object-cover"
              />
            ) : (
              <div className="h-full w-full bg-app-hover" />
            )}
          </div>
        </Link>
        <button
          type="button"
          className="marketplace-add-btn"
          aria-label={qty > 0 ? `В корзине: ${qty}` : 'В корзину'}
          disabled={!canAdd}
          onClick={handleAdd}
        >
          {qty > 0 ? (
            <span className="text-[0.8125rem] tabular-nums">{qty}</span>
          ) : (
            '+'
          )}
        </button>
      </div>

      <Link
        href={`/product/${p.id}`}
        className="flex flex-1 flex-col px-3 pb-3 pt-2.5 transition-transform duration-150 active:scale-[0.98]"
      >
        <h3 className="line-clamp-2 min-h-[2.5rem] text-[0.8125rem] font-medium leading-snug text-white">
          {p.name}
        </h3>
        {p.subcategoryName ? (
          <p className="caption mt-1 truncate">{p.subcategoryName}</p>
        ) : null}
        <div className="mt-auto pt-2">
          <PriceDisplay
            priceRub={p.priceRub}
            awaitingConversion={p.priceRub == null}
            size="md"
            className="text-[1rem] font-bold"
          />
        </div>
      </Link>
    </article>
  );
}
