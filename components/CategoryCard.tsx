import Link from 'next/link';
import clsx from 'clsx';
import type { BrandId } from '@/lib/api/types';
import { BRAND_HERO_VISUALS } from '@/lib/catalog/brand-visuals';

export function CategoryCard({
  name,
  href,
  meta,
  variant = 'grid',
  brandId
}: {
  name: string;
  href: string;
  meta?: string;
  variant?: 'grid' | 'brand' | 'row' | 'homeBrand';
  brandId?: BrandId;
}) {
  if (variant === 'homeBrand' && brandId) {
    const visual = BRAND_HERO_VISUALS[brandId];
    return (
      <Link href={href} className="home-brand-card group">
        <div
          className={clsx(
            'absolute inset-0 bg-gradient-to-br',
            visual.gradient
          )}
        />
        <div
          className={clsx(
            'pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full blur-3xl',
            visual.glow
          )}
        />
        <div className="relative flex min-h-[13rem] flex-col justify-end p-6">
          <h2 className="text-[1.5rem] font-bold leading-tight tracking-[-0.02em] text-white">
            {name}
          </h2>
          {meta ? (
            <p className="mt-1.5 text-[0.875rem] font-medium text-white/[0.65]">{meta}</p>
          ) : null}
        </div>
      </Link>
    );
  }

  if (variant === 'brand') {
    return (
      <Link href={href} className="touch-block min-h-[5.5rem]">
        <span className="text-[1.375rem] font-semibold tracking-[-0.02em] text-white">{name}</span>
        {meta ? <p className="caption mt-2">{meta}</p> : null}
      </Link>
    );
  }

  if (variant === 'row') {
    return (
      <Link href={href} className="touch-row">
        <span className="min-w-0 flex-1 text-[1rem] font-medium text-white">{name}</span>
        {meta ? <span className="caption shrink-0 tabular-nums">{meta}</span> : null}
      </Link>
    );
  }

  return (
    <Link href={href} className={clsx('touch-block', 'min-h-[4.75rem]')}>
      <span className="text-[1.0625rem] font-semibold text-white">{name}</span>
      {meta ? <p className="caption mt-1.5">{meta}</p> : null}
    </Link>
  );
}
