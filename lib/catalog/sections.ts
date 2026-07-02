import type { BrandId } from '@/lib/api/types';

export type CatalogSectionId = 'accessories' | 'epc' | 'clothing' | 'parts';

const SECTION_PATHS: Record<BrandId, Partial<Record<CatalogSectionId, string>>> = {
  canam: {
    accessories: 'Can-AM Off-Road Products|Accessories',
    epc: 'Can-AM Off-Road Products|Electronic Parts Catalog',
    clothing: 'Can-AM On-Road Products|Clothing & Gear',
    parts: 'Can-AM Off-Road Products|Parts & Maintenance'
  },
  seadoo: {
    accessories: 'Seadoo Products|Accessories',
    epc: 'Seadoo Products|Electronic Parts Catalog',
    clothing: 'Seadoo Products|Clothing & Gear',
    parts: 'Seadoo Products|Parts & Maintenance'
  },
  skidoo: {
    accessories: 'Ski-Doo Products|Accessories',
    epc: 'Ski-Doo Products|Electronic Parts Catalog',
    clothing: 'Ski-Doo Products|Clothing & Gear'
  }
};

const SECTION_LABELS: Record<CatalogSectionId, string> = {
  accessories: 'Аксессуары',
  epc: 'Запчасти EPC',
  clothing: 'Одежда и экипировка',
  parts: 'Обслуживание и запчасти'
};

export function getSectionCategoryPath(
  brand: BrandId,
  section: CatalogSectionId
): string | undefined {
  return SECTION_PATHS[brand]?.[section];
}

export function getSectionLabel(section: CatalogSectionId): string {
  return SECTION_LABELS[section];
}

export function parseCatalogSection(value: string | null): CatalogSectionId | undefined {
  if (
    value === 'accessories' ||
    value === 'epc' ||
    value === 'clothing' ||
    value === 'parts'
  ) {
    return value;
  }
  return undefined;
}
