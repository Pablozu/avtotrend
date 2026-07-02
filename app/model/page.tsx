import { Suspense } from 'react';
import { ModelPageClient } from './ModelPageClient';
import { LoadingBlock } from '@/components/ui/QueryState';

export default function ModelPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Загрузка модели…" />}>
      <ModelPageClient />
    </Suspense>
  );
}
