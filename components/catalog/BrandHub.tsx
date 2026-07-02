'use client';

import Link from 'next/link';
import { getBrand } from '@/lib/api';
import type { BrandId } from '@/lib/api/types';
import { getBrandHubTiles, getClassicTreeHref } from '@/lib/catalog/hub-sections';
import { BackLink } from '@/components/ui/BackLink';
import { BrandHubSearch } from './BrandHubSearch';
import { HubSectionCard } from './HubSectionCard';

export function BrandHub({ brand }: { brand: BrandId }) {
  const brandInfo = getBrand(brand);
  const tiles = getBrandHubTiles(brand);
  const sectionTiles = tiles.filter((t) => t.id !== 'search');

  return (
    <div className="hub-page -mx-1">
      <BrandHubSearch brand={brand} />

      <header className="mt-8">
        <BackLink href="/">Все бренды</BackLink>
        <h1 className="display-title">{brandInfo?.title ?? brand}</h1>
      </header>

      <div className="mt-8 flex flex-col gap-2">
        {sectionTiles.map((tile) => (
          <HubSectionCard key={tile.id} tile={tile} />
        ))}
      </div>

      <div className="hub-fallback">
        <Link href={getClassicTreeHref(brand)} className="caption text-white/30 active:text-white/50">
          Полное дерево категорий
        </Link>
      </div>
    </div>
  );
}
