'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import type { BrandId } from '@/lib/api/types';
import type { CatalogModelDetail } from '@/types/catalog';
import { getModelSectionTiles } from '@/lib/catalog/model-sections';
import { modelHasUsdPrice, pickModelDisplayRub } from '@/lib/catalog/pricing';
import { modelsHref } from '@/lib/catalog-url';
import { BackLink } from '@/components/ui/BackLink';
import { PriceDisplay } from '@/components/catalog/PriceDisplay';
import { ModelSectionCard } from './ModelSectionCard';

export function ModelDetail({ brand, model }: { brand: BrandId; model: CatalogModelDetail }) {
  const [activeTrimId, setActiveTrimId] = useState(model.trims[0]?.id);
  const sectionTiles = getModelSectionTiles(brand, model.id);

  const activeTrim = useMemo(
    () => model.trims.find((t) => t.id === activeTrimId) ?? model.trims[0],
    [activeTrimId, model.trims]
  );

  const heroImage = model.images[0] ?? model.imageUrl;
  const galleryImages = model.images.length > 1 ? model.images.slice(1) : [];
  const displayStartRub = pickModelDisplayRub(model, activeTrim);
  const showStartPrice = modelHasUsdPrice(model, activeTrim);
  const awaitingStartRub = showStartPrice && displayStartRub == null;

  const trimDisplayRub =
    activeTrim?.priceRub != null && activeTrim.priceRub > 0 ? activeTrim.priceRub : undefined;
  const awaitingTrimRub =
    activeTrim?.priceUsd != null && (trimDisplayRub == null || trimDisplayRub <= 0);

  return (
    <div className="hub-page -mx-1">
      <BackLink href={modelsHref(brand)}>Модели</BackLink>

      {heroImage ? (
        <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-[1.25rem] bg-white/[0.04]">
          <Image
            src={heroImage}
            alt=""
            fill
            sizes="(max-width: 420px) 100vw, 420px"
            className="object-cover"
            priority
          />
        </div>
      ) : null}

      {galleryImages.length ? (
        <div className="mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {galleryImages.map((src) => (
            <div
              key={src}
              className="relative h-20 w-28 shrink-0 snap-start overflow-hidden rounded-xl bg-white/[0.04]"
            >
              <Image src={src} alt="" fill sizes="112px" className="object-cover" />
            </div>
          ))}
        </div>
      ) : null}

      <header className="mt-8">
        <h1 className="display-title text-[1.75rem]">{model.name}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          {model.year ? <span className="caption">{model.year}</span> : null}
          {model.engineName ? (
            <span className="caption text-white/50">Двигатель {model.engineName}</span>
          ) : null}
        </div>
        {showStartPrice ? (
          <p className="mt-4 text-[1.0625rem] text-white">
            <span className="text-white/45">от </span>
            <PriceDisplay
              priceRub={displayStartRub}
              awaitingConversion={awaitingStartRub}
              className="inline"
            />
          </p>
        ) : null}
      </header>

      {model.description ? (
        <p className="mt-6 text-[0.9375rem] leading-relaxed text-white/45">{model.description}</p>
      ) : null}

      {model.trims.length ? (
        <section className="mt-10">
          <h2 className="text-[1.0625rem] font-semibold text-white">Комплектации</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {model.trims.map((trim) => (
              <button
                key={trim.id}
                type="button"
                onClick={() => setActiveTrimId(trim.id)}
                className={
                  activeTrim?.id === trim.id
                    ? 'rounded-full bg-white/[0.12] px-4 py-2 text-[0.8125rem] font-medium text-white'
                    : 'rounded-full bg-white/[0.05] px-4 py-2 text-[0.8125rem] font-medium text-white/50'
                }
              >
                {trim.name}
              </button>
            ))}
          </div>

          {activeTrim ? (
            <div className="surface mt-4 p-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[1rem] font-medium text-white">{activeTrim.name}</p>
                {activeTrim.priceUsd != null ? (
                  <PriceDisplay
                    priceRub={trimDisplayRub}
                    awaitingConversion={awaitingTrimRub}
                    size="sm"
                    className="shrink-0"
                  />
                ) : null}
              </div>
              {activeTrim.engine ? (
                <p className="caption mt-2">Двигатель: {activeTrim.engine}</p>
              ) : null}
              {activeTrim.sku ? <p className="text-sku mt-2">{activeTrim.sku}</p> : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {activeTrim?.specs.length ? (
        <section className="mt-10">
          <h2 className="text-[1.0625rem] font-semibold text-white">Характеристики</h2>
          <dl className="mt-4 divide-y divide-white/[0.06]">
            {activeTrim.specs.map((spec) => (
              <div key={spec.label} className="py-3">
                <dt className="caption">{spec.label}</dt>
                <dd className="mt-1 text-[0.875rem] leading-relaxed text-white/70">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="text-[1.0625rem] font-semibold text-white">Каталог для модели</h2>
        <div className="mt-4 flex flex-col gap-2">
          {sectionTiles.map((tile) => (
            <ModelSectionCard key={tile.id} tile={tile} />
          ))}
        </div>
      </section>
    </div>
  );
}
