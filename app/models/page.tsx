import { Suspense } from 'react';
import { LoadingBlock } from '@/components/ui/QueryState';
import { ModelsPageClient } from './ModelsPageClient';

export default function ModelsPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Загрузка моделей…" />}>
      <ModelsPageClient />
    </Suspense>
  );
}
