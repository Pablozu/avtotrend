import { Suspense } from 'react';
import { LoadingBlock } from '@/components/ui/QueryState';
import { BrandPageClient } from './BrandPageClient';

export default function BrandPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Загрузка…" />}>
      <BrandPageClient />
    </Suspense>
  );
}
