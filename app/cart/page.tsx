'use client';

import Image from 'next/image';
import Link from 'next/link';
import { PriceDisplay } from '@/components/catalog/PriceDisplay';
import { cartTotalRub, useCartStore } from '@/lib/cartStore';
import { QuantityStepper } from '@/components/QuantityStepper';

export default function CartPage() {
  const items = useCartStore((s) => Object.values(s.items));
  const setQty = useCartStore((s) => s.setQty);
  const totalRub = useCartStore((s) => cartTotalRub(s.items));

  return (
    <main>
      <h1 className="page-title">Корзина</h1>

      <div className="mt-8">
        {items.length ? (
          <div className="flex flex-col">
            {items.map((i) => (
              <div key={i.productId} className="cart-item">
                <Link href={`/product/${i.productId}`} className="flex min-w-0 flex-1 gap-4">
                  <div className="cart-item-thumb">
                    {i.thumbnail ? (
                      <Image src={i.thumbnail} alt="" fill sizes="88px" className="object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1 py-0.5">
                    <p className="line-clamp-2 text-[0.9375rem] font-medium text-white">{i.name}</p>
                    <div className="mt-2">
                      <PriceDisplay
                        priceRub={i.priceRub}
                        awaitingConversion={i.priceRub == null}
                        size="sm"
                      />
                    </div>
                  </div>
                </Link>
                <div className="w-[7.5rem] shrink-0">
                  <QuantityStepper
                    qty={i.qty}
                    onMinus={() => setQty(i.productId, i.qty - 1)}
                    onPlus={() => setQty(i.productId, i.qty + 1)}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="caption py-16 text-center">Корзина пуста</p>
        )}
      </div>

      {items.length ? (
        <div className="mt-10 pt-6">
          <div className="flex items-baseline justify-between">
            <span className="caption">Итого</span>
            <PriceDisplay priceRub={totalRub} size="lg" />
          </div>
          <Link href="/checkout" className="btn-primary-block mt-6">
            Оформить
          </Link>
        </div>
      ) : null}
    </main>
  );
}
