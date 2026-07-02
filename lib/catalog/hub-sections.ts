import type { BrandId } from '@/lib/api/types';
import type { CatalogSectionId } from './sections';
import {
  catalogSectionHref,
  modelsHref,
  searchHref,
  subcategoriesHref
} from '@/lib/catalog-url';

export type HubTileId = 'search' | 'models' | CatalogSectionId;

export type HubTile = {
  id: HubTileId;
  title: string;
  description: string;
  href: string;
  accent: 'primary' | 'blue' | 'violet' | 'emerald' | 'amber';
  span?: 'full';
};

export function getBrandHubTiles(brand: BrandId): HubTile[] {
  const tiles: HubTile[] = [
    {
      id: 'search',
      title: 'Поиск',
      description: 'Артикул, название, SKU',
      href: searchHref(brand),
      accent: 'primary',
      span: 'full'
    },
    {
      id: 'models',
      title: 'Модели',
      description: 'Линейки техники и год',
      href: modelsHref(brand),
      accent: 'blue'
    },
    {
      id: 'accessories',
      title: 'Аксессуары',
      description: 'Готовые решения и тюнинг',
      href: catalogSectionHref(brand, 'accessories'),
      accent: 'emerald'
    },
    {
      id: 'epc',
      title: 'Запчасти EPC',
      description: 'Каталог оригинальных деталей',
      href: catalogSectionHref(brand, 'epc'),
      accent: 'violet'
    },
    {
      id: 'clothing',
      title: 'Одежда',
      description: 'Экипировка и lifestyle',
      href: catalogSectionHref(brand, 'clothing'),
      accent: 'amber'
    }
  ];

  const partsPath = catalogSectionHref(brand, 'parts');
  if (brand !== 'skidoo') {
    tiles.push({
      id: 'parts',
      title: 'Обслуживание',
      description: 'Расходники и уход',
      href: partsPath,
      accent: 'blue'
    });
  }

  return tiles;
}

export function getClassicTreeHref(brand: BrandId) {
  return subcategoriesHref(brand);
}
