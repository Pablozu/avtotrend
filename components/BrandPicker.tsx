'use client';

import clsx from 'clsx';
import { getBrands } from '@/lib/api';
import type { BrandId } from '@/lib/api/types';

const brands = getBrands();

export function BrandPicker({
  value,
  onChange
}: {
  value: BrandId;
  onChange: (brand: BrandId) => void;
}) {
  return (
    <div className="flex gap-2">
      {brands.map((b) => (
        <button
          key={b.id}
          type="button"
          onClick={() => onChange(b.id)}
          className={clsx(
            'rounded-full px-4 py-2 text-[0.8125rem] font-medium transition duration-150',
            value === b.id
              ? 'bg-tg-link text-white'
              : 'border border-white/[0.08] bg-app-surface text-white/[0.65] active:bg-app-hover'
          )}
        >
          {b.title}
        </button>
      ))}
    </div>
  );
}
