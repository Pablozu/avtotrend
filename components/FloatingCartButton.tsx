'use client';

import Link from 'next/link';
import { cartCount, useCartStore } from '@/lib/cartStore';

export function FloatingCartButton() {
  const count = useCartStore((s) => cartCount(s.items));
  if (!count) return null;

  return (
    <Link
      href="/cart"
      className="fixed bottom-[4.5rem] right-5 z-40 flex h-12 items-center gap-2 rounded-full bg-tg-link px-5 text-[0.875rem] font-semibold text-white transition active:opacity-90"
    >
      Корзина
      <span className="badge-cart">{count}</span>
    </Link>
  );
}
