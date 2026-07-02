'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ModelDetail } from '@/components/catalog/ModelDetail';
import { parseBrandId } from '@/lib/api';
import { useModel } from '@/lib/hooks';
import { ErrorBlock, LoadingBlock } from '@/components/ui/QueryState';

export function ModelPageClient() {
  const searchParams = useSearchParams();
  const brand = parseBrandId(searchParams.get('brand'));
  const modelId = Number(searchParams.get('id'));

  const { data: model, isLoading, isError, refetch } = useModel(
    brand,
    Number.isFinite(modelId) ? modelId : 0
  );

  if (!brand || !Number.isFinite(modelId) || modelId <= 0) {
    return (
      <main>
        <h1 className="page-title">Модель не выбрана</h1>
        <Link href="/" className="btn-ghost mt-4 inline-block">
          На главную
        </Link>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main>
        <LoadingBlock label="Загрузка модели…" />
      </main>
    );
  }

  if (isError) {
    return (
      <main>
        <ErrorBlock message="Не удалось загрузить модель" onRetry={() => refetch()} />
      </main>
    );
  }

  if (!model) {
    return (
      <main>
        <h1 className="page-title">Модель не найдена</h1>
        <Link href="/" className="btn-ghost mt-4 inline-block">
          На главную
        </Link>
      </main>
    );
  }

  return (
    <main className="pb-4">
      <ModelDetail brand={brand} model={model} />
    </main>
  );
}
