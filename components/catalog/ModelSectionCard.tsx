'use client';

import Link from 'next/link';
import type { ModelSectionTile } from '@/lib/catalog/model-sections';

export function ModelSectionCard({ tile }: { tile: ModelSectionTile }) {
  return (
    <Link href={tile.href} className="hub-action-block group">
      <span className="text-[1.125rem] font-semibold tracking-[-0.02em] text-white">{tile.title}</span>
      <p className="caption mt-1.5 max-w-[90%]">{tile.description}</p>
    </Link>
  );
}
