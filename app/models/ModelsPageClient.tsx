'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { getBrand, parseBrandId } from '@/lib/api';
import { brandHubHref, modelHubHref } from '@/lib/catalog-url';
import { isCatalogUxV2 } from '@/lib/catalog/feature-flag';
import { useModels } from '@/lib/hooks';
import { BackLink } from '@/components/ui/BackLink';
import { ErrorBlock, LoadingBlock } from '@/components/ui/QueryState';

export function ModelsPageClient() {
  const searchParams = useSearchParams();
  const brand = parseBrandId(searchParams.get('brand'));
  const { data: models, isLoading, isError, refetch } = useModels(brand);
  const brandInfo = brand ? getBrand(brand) : undefined;

  if (!brand) {
    return (
      <main>
        <h1 className="page-title">Бренд не выбран</h1>
        <BackLink href="/">На главную</BackLink>
      </main>
    );
  }

  return (
    <main>
      <BackLink href={isCatalogUxV2() ? brandHubHref(brand) : '/'}>
        {brandInfo?.title ?? 'Назад'}
      </BackLink>
      <h1 className="page-title">Модели</h1>

      {isLoading ? <LoadingBlock /> : null}
      {isError ? <ErrorBlock onRetry={() => refetch()} /> : null}

      {models?.length ? (
        <div className="mt-6 flex flex-col gap-2">
          {models.map((m) => (
            <Link
              key={m.id}
              href={modelHubHref(brand, m.id)}
              className="touch-block flex min-h-0 flex-row items-center gap-4 py-4"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white/[0.04]">
                {m.imageUrl ? (
                  <Image src={m.imageUrl} alt="" fill sizes="64px" className="object-cover" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[1rem] font-medium text-white">{m.name}</p>
                {m.year ? <p className="caption mt-1">{m.year}</p> : null}
              </div>
            </Link>
          ))}
        </div>
      ) : !isLoading && !isError ? (
        <p className="caption py-8 text-center">Модели не найдены</p>
      ) : null}
    </main>
  );
}
