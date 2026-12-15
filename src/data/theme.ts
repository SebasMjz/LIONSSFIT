/**
 * Sistema de color de Leozma.
 * El blanco domina; los colores se usan como acentos por marca, drop y categoría.
 * Para sumar una marca nueva: agregá una entrada en BRAND_STYLES y listo.
 */

export const PALETTE = {
  volt: '#B9FF52',
  coral: '#FF8066',
  electric: '#4C6FFF',
  violet: '#A855F7',
  sun: '#FFD84D',
  pink: '#FF7BB0',
  teal: '#25D0B8',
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
  /** Cantidad de productos que manejamos de esa marca (si la conocemos). */
  count?: number;
  origin: string;
}

/** Marcas con las que trabajamos: traemos ropa original por pedido. */
export const BRAND_STYLES: Record<string, BrandStyle> = {
  YoungLA: {
    name: 'YoungLA',
    color: PALETTE.electric,
    soft: '#eef1ff',
    ink: '#0A0A0B',
    tagline: 'Gymwear · Streetwear',
    count: 223,
    origin: 'Los Ángeles',
  },
  'Breathe Divinity': {
    name: 'Breathe Divinity',
    color: PALETTE.violet,
    soft: '#f6efff',
    ink: '#0A0A0B',
    tagline: 'Oversize · Calle',
    count: 21,
    origin: 'Streetwear',
  },
  'Civil Regime': {
    name: 'Civil Regime',
    color: PALETTE.pink,
    soft: '#fff0f6',
    ink: '#0A0A0B',
    tagline: 'Streetwear · Los Ángeles',
    count: 11,
    origin: 'Los Ángeles',
  },
  Gymshark: {
    name: 'Gymshark',
    color: PALETTE.volt,
    soft: '#f2ffdd',
    ink: '#0A0A0B',
    tagline: 'Performance · Gym',
    count: 89,
    origin: 'Reino Unido',
  },
  'Darc Sport': {
    name: 'Darc Sport',
    color: PALETTE.teal,
    soft: '#e6fbf7',
    ink: '#0A0A0B',
    tagline: 'Streetwear · Edge',
    count: 11,
    origin: 'California',
  },
  'Controlled Insanity': {
    name: 'Controlled Insanity',
    color: PALETTE.sun,
    soft: '#fff8dd',
    ink: '#0A0A0B',
    tagline: 'Entrenamiento · Fuerza',
    count: 2,
    origin: 'Gym',
  },
  Dfyne: {
    name: 'Dfyne',
    color: PALETTE.coral,
    soft: '#fff0eb',
    ink: '#0A0A0B',
    tagline: 'Performance · Mujer',
    origin: 'Reino Unido',
  },
};

export const BRAND_NAMES = Object.keys(BRAND_STYLES);

export const FALLBACK_BRAND: BrandStyle = {
  name: 'Leozma',
  color: PALETTE.electric,
  soft: '#eef1ff',
  ink: '#0A0A0B',
  tagline: 'Selected',
  origin: 'Bolivia',
};

export function brandStyle(brand?: string): BrandStyle {
  if (!brand) return FALLBACK_BRAND;
  return BRAND_STYLES[brand] ?? { ...FALLBACK_BRAND, name: brand };
}

/** Color asignado a cada drop: así los cards nunca se ven todos iguales. */
export const DROP_STYLES: Record<string, { color: string; label: string }> = {
  'Drop 04: Volt Season': { color: PALETTE.volt, label: 'Volt Season' },
  'Drop 03: Iron Mind': { color: PALETTE.sun, label: 'Iron Mind' },
  'Drop 02: Street Lift': { color: PALETTE.electric, label: 'Street Lift' },
  'Legacy Sale': { color: PALETTE.pink, label: 'Legacy Sale' },
};

const DROP_FALLBACK_COLORS = [PALETTE.volt, PALETTE.coral, PALETTE.electric, PALETTE.violet, PALETTE.sun, PALETTE.pink, PALETTE.teal];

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
  { key: 'volt', label: 'Volt', color: PALETTE.volt },
  { key: 'coral', label: 'Coral', color: PALETTE.coral },
  { key: 'electric', label: 'Cobalto', color: PALETTE.electric },
  { key: 'violet', label: 'Violeta', color: PALETTE.violet },
  { key: 'sun', label: 'Sol', color: PALETTE.sun },
  { key: 'pink', label: 'Rosa', color: PALETTE.pink },
  { key: 'ink', label: 'Negro', color: '#141416' },
  { key: 'paper', label: 'Blanco', color: '#F4F4F1' },
];
