import type { Brand } from '@/types/catalog';
import type { BrandId } from './types';

export const BRANDS: Brand[] = [
  {
    id: 'canam',
    name: 'CAN-AM',
    title: 'Квадроциклы и багги',
    subtitle: 'Can-Am',
    slug: 'canam'
  },
  {
    id: 'seadoo',
    name: 'SEA-DOO',
    title: 'Гидроциклы',
    subtitle: 'Sea-Doo',
    slug: 'seadoo'
  },
  {
    id: 'skidoo',
    name: 'SKI-DOO',
    title: 'Снегоходы',
    subtitle: 'Ski-Doo',
    slug: 'skidoo'
  }
];

export function getBrands(): Brand[] {
  return BRANDS;
}

export function getBrand(id: BrandId): Brand | undefined {
  return BRANDS.find((b) => b.id === id);
}

export function parseBrandId(value: string | undefined | null): BrandId | undefined {
  if (value === 'canam' || value === 'seadoo' || value === 'skidoo') return value;
  return undefined;
}
