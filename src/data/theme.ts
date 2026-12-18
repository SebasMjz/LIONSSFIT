/**
 * Sistema de color de LIONSSFIT.
 * Base carbón y blanco para la tienda. Los drops usan una escala neutra;
 * el azul marino del panel se configura por separado en Tailwind.
 */

export const PALETTE = {
  volt: '#E5E5E5',
  coral: '#777777',
  electric: '#A3A3A3',
  violet: '#555555',
  sun: '#D4D4D4',
  pink: '#BBBBBB',
  teal: '#888888',
  ink: '#0A0A0B',
  paper: '#FFFFFF',
} as const;

export type PaletteKey = keyof typeof PALETTE;

export interface BrandStyle {
  name: string;
  color: string;
  soft: string;
  ink: string;
  /** Descriptor corto: "Performance · Gym" */
  tagline: string;
  /** Dato opcional usado por vistas informativas. */
  count?: number;
  origin: string;
}

/** Marca propia. */
export const BRAND_STYLES: Record<string, BrandStyle> = {
  LIONSSFIT: {
    name: 'LIONSSFIT',
    color: PALETTE.ink,
    soft: '#f3f3f3',
    ink: '#0A0A0B',
    tagline: 'Diseño propio · Calidad',
    origin: 'Bolivia',
  },
};

export const BRAND_NAMES = Object.keys(BRAND_STYLES);

export const FALLBACK_BRAND: BrandStyle = {
  name: 'LIONSSFIT',
  color: PALETTE.ink,
  soft: '#f3f3f3',
  ink: '#0A0A0B',
  tagline: 'Diseño propio',
  origin: 'Bolivia',
};

export function brandStyle(brand?: string): BrandStyle {
  if (!brand) return FALLBACK_BRAND;
  return BRAND_STYLES[brand] ?? { ...FALLBACK_BRAND, name: brand };
}

/** Tonos monocromáticos de cada drop. */
export const DROP_STYLES: Record<string, { color: string; label: string }> = {
  'Drop 01: Essentials': { color: '#191919', label: 'Essentials' },
  'Drop 02: After Hours': { color: '#666666', label: 'After Hours' },
  'Drop 03: Studio': { color: '#999999', label: 'Studio' },
};

const DROP_FALLBACK_COLORS = ['#333333', '#555555', '#777777', '#444444', '#666666'];

/**
 * Color + etiqueta de un drop. Si el drop se creó desde el panel y no está en
 * DROP_STYLES, se le asigna un color estable (mismo nombre → mismo color).
 */
export function dropStyle(drop: string): { color: string; label: string } {
  const known = DROP_STYLES[drop];
  if (known) return known;
  let hash = 0;
  for (let i = 0; i < drop.length; i += 1) hash = (hash * 31 + drop.charCodeAt(i)) >>> 0;
  return {
    color: DROP_FALLBACK_COLORS[hash % DROP_FALLBACK_COLORS.length],
    label: drop.replace(/^Drop\s*\d*[:-]?\s*/i, '') || drop,
  };
}

export const CATEGORY_STYLES: Record<string, { color: string; label: string }> = {
  hoodies: { color: PALETTE.violet, label: 'Hoodies' },
  camisetas: { color: PALETTE.electric, label: 'Camisetas' },
  leggings: { color: PALETTE.coral, label: 'Leggings' },
  shorts: { color: PALETTE.teal, label: 'Shorts' },
  sudaderas: { color: PALETTE.sun, label: 'Sudaderas' },
  tanques: { color: PALETTE.pink, label: 'Tanques' },
  accesorios: { color: PALETTE.volt, label: 'Accesorios' },
};

/** Color de acento de una prenda: cae en el drop y después en la marca. */
export function productAccent(product: { drop: string; brand: string }): string {
  return DROP_STYLES[product.drop]?.color ?? brandStyle(product.brand).color;
}

/** Swatches disponibles en el visor 3D. */
export const GARMENT_COLORS: { key: string; label: string; color: string }[] = [
  { key: 'graphite', label: 'Grafito', color: '#565656' },
  { key: 'stone', label: 'Piedra', color: '#B7ADA2' },
  { key: 'ash', label: 'Ceniza', color: '#888888' },
  { key: 'ink', label: 'Negro', color: '#141416' },
  { key: 'paper', label: 'Blanco', color: '#F4F4F1' },
];
