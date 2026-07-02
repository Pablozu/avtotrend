import type { BrandId } from '@/lib/api/types';
import type { CatalogSectionId } from './sections';
import { catalogModelSectionHref } from '@/lib/catalog-url';

export type ModelCatalogSectionId = 'accessories' | 'parts' | 'epc';

export type ModelSectionTile = {
  id: ModelCatalogSectionId;
  title: string;
  description: string;
  href: string;
};

const MODEL_SECTION_META: Record<
  ModelCatalogSectionId,
  { title: string; description: string; catalogSection: CatalogSectionId }
> = {
  accessories: {
    title: 'Аксессуары',
    description: 'Тюнинг и готовые решения',
    catalogSection: 'accessories'
  },
  parts: {
    title: 'Запчасти',
    description: 'Расходники и обслуживание',
    catalogSection: 'parts'
  },
  epc: {
    title: 'EPC',
    description: 'Каталог оригинальных деталей',
    catalogSection: 'epc'
  }
};

export function getModelSectionTiles(brand: BrandId, modelId: number): ModelSectionTile[] {
  return (['accessories', 'parts', 'epc'] as const).map((id) => {
    const meta = MODEL_SECTION_META[id];
    if (id === 'parts' && brand === 'skidoo') {
      return null;
    }
    return {
      id,
      title: meta.title,
      description: meta.description,
      href: catalogModelSectionHref(brand, modelId, meta.catalogSection)
    };
  }).filter((t): t is ModelSectionTile => t !== null);
}
