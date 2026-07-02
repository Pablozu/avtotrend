'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { BrandHub } from '@/components/catalog/BrandHub';
import { parseBrandId } from '@/lib/api';
import { isCatalogUxV2 } from '@/lib/catalog/feature-flag';
import { subcategoriesHref } from '@/lib/catalog-url';

export function BrandPageClient() {
  const searchParams = useSearchParams();
  const brand = parseBrandId(searchParams.get('brand'));

  if (!isCatalogUxV2()) {
    if (brand) {
      return (
        <main>
          <p className="page-subtitle">Новый каталог отключён. Переход к классическому виду…</p>
          <Link href={subcategoriesHref(brand)} className="btn-primary-block mt-4">
            Открыть категории
          </Link>
        </main>
      );
    }
    return (
      <main>
        <h1 className="page-title">Бренд не выбран</h1>
        <Link href="/" className="btn-ghost mt-4 inline-block">
          На главную
        </Link>
      </main>
    );
  }

  if (!brand) {
    return (
      <main>
        <h1 className="page-title">Бренд не найден</h1>
        <Link href="/" className="btn-ghost mt-4 inline-block">
          Выберите категорию
        </Link>
      </main>
    );
  }

  return (
    <main className="pb-2">
      <BrandHub brand={brand} />
    </main>
  );
}
