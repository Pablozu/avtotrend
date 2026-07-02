import type { BrandId } from '@/lib/api/types';

export type BrandHeroVisual = {
  gradient: string;
  glow: string;
};

export const BRAND_HERO_VISUALS: Record<BrandId, BrandHeroVisual> = {
  canam: {
    gradient: 'from-[#F1632E]/50 via-[#3D2010]/80 to-app-surface',
    glow: 'bg-[#F1632E]/25'
  },
  seadoo: {
    gradient: 'from-cyan-500/40 via-[#0E2A33]/80 to-app-surface',
    glow: 'bg-cyan-400/20'
  },
  skidoo: {
    gradient: 'from-amber-400/35 via-[#2A2410]/80 to-app-surface',
    glow: 'bg-amber-300/20'
  }
};
