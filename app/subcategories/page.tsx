import { Suspense } from 'react';
import { LoadingBlock } from '@/components/ui/QueryState';
import { SubcategoriesPageClient } from './SubcategoriesPageClient';

export default function SubcategoriesPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <SubcategoriesPageClient />
    </Suspense>
  );
}
