'use client';

import Image from 'next/image';
import { useProduct } from '@/lib/hooks';
import { PriceDisplay } from '@/components/catalog/PriceDisplay';
import { useCartStore } from '@/lib/cartStore';
import { hapticSuccess } from '@/lib/telegram';
import { QuantityStepper } from '@/components/QuantityStepper';
import { ErrorBlock, LoadingBlock } from '@/components/ui/QueryState';

export default function ProductPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  const { data: p, isLoading, isError, refetch } = useProduct(id);

  const cartItem = useCartStore((s) => s.items[id]);
  const add = useCartStore((s) => s.add);
  const setQty = useCartStore((s) => s.setQty);
  const qty = cartItem?.qty ?? 0;

  if (isLoading) {
    return (
      <main>
        <LoadingBlock label="Загрузка…" />
      </main>
    );
  }

  if (isError) {
    return (
      <main>
        <ErrorBlock message="Не удалось загрузить товар" onRetry={() => refetch()} />
      </main>
    );
  }

  if (!p) {
    return (
      <main>
        <h1 className="page-title">Товар не найден</h1>
      </main>
    );
  }

  const thumb = p.images[0] ?? null;

  return (
    <main className="pb-4">
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {p.images.length ? (
          p.images.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="relative h-[17rem] w-[88%] shrink-0 snap-center overflow-hidden rounded-[1.25rem] bg-white/[0.04]"
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="(max-width: 420px) 88vw, 420px"
                className="object-cover"
                priority={idx === 0}
              />
            </div>
          ))
        ) : (
          <div className="flex h-[17rem] w-full items-center justify-center rounded-[1.25rem] bg-white/[0.04]">
            <p className="caption">Нет фото</p>
          </div>
        )}
      </div>

      <div className="mt-8">
        <h1 className="text-[1.25rem] font-medium leading-snug tracking-[-0.02em] text-white">
          {p.name}
        </h1>
        {p.productCode ? <p className="text-sku mt-3">{p.productCode}</p> : null}
        <div className="mt-4">
          <PriceDisplay priceRub={p.priceRub} awaitingConversion={p.priceRub == null} />
        </div>
        {p.description ? (
          <p className="mt-6 text-[0.9375rem] leading-relaxed text-white/45">{p.description}</p>
        ) : null}
      </div>

      <div className="mt-10">
        {qty === 0 ? (
          <button
            type="button"
            className="btn-primary-block"
            disabled={p.priceRub == null || p.price == null}
            onClick={() => {
              if (p.priceRub == null || p.price == null) return;
              add(
                {
                  id: p.id,
                  name: p.name,
                  priceUsd: p.priceUsd,
                  priceRub: p.priceRub,
                  price: p.price,
                  thumbnail: thumb
                },
                1
              );
              hapticSuccess();
            }}
          >
            В корзину
          </button>
        ) : (
          <QuantityStepper qty={qty} onMinus={() => setQty(p.id, qty - 1)} onPlus={() => setQty(p.id, qty + 1)} />
        )}
      </div>
    </main>
  );
}
