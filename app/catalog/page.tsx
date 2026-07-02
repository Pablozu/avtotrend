import { Suspense } from 'react';
import { LoadingBlock } from '@/components/ui/QueryState';
import { CatalogPageClient } from './CatalogPageClient';

export default function CatalogPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <CatalogPageClient />
    </Suspense>
  );
}
