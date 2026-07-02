import { Suspense } from 'react';
import { LoadingBlock } from '@/components/ui/QueryState';
import { SearchPageClient } from './SearchPageClient';

export default function SearchPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Загрузка поиска…" />}>
      <SearchPageClient />
    </Suspense>
  );
}
