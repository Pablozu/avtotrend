'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cartCount, useCartStore } from '@/lib/cartStore';
import { isCatalogUxV2 } from '@/lib/catalog/feature-flag';
import clsx from 'clsx';

const tabs = [
  { href: '/', label: 'Каталог' },
  { href: '/search', label: 'Поиск' },
  { href: '/cart', label: 'Корзина' },
  { href: '/profile', label: 'Профиль' }
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const count = useCartStore((s) => cartCount(s.items));
  const uxV2 = isCatalogUxV2();

  return (
    <nav className="nav-bar" aria-label="Основная навигация">
      <div className="grid grid-cols-4 px-2">
        {tabs.map((t) => {
          const active =
            pathname === t.href ||
            (t.href === '/' &&
              (pathname === '/catalog' ||
                pathname === '/subcategories' ||
                (uxV2 && (pathname === '/brand' || pathname === '/models'))));

          return (
            <Link
              key={t.href}
              href={t.href}
              className={clsx('nav-tab', active && 'nav-tab-active')}
            >
              <span className="nav-tab-dot" aria-hidden />
              <span className="relative flex items-center gap-1">
                {t.label}
                {t.href === '/cart' && count > 0 ? (
                  <span className="badge-cart">{count}</span>
                ) : null}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
