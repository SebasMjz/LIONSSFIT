import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DROPS, POINTS_CARDS, PRODUCTS, SURPRISE_BOXES, type PointsCard, type Product, type SurpriseBox } from '../data/catalog';

/**
 * Catálogo vivo de la demo.
 *
 * No hay base de datos: el estado nace de `data/catalog.ts` (la semilla) y se
 * guarda en localStorage. Lo que se edita en el dashboard (/panel) es lo mismo
 * que renderiza la tienda pública, así que un cambio de precio o una prenda
 * nueva se ve al instante en la web.
 */
export type DropStatus = 'activo' | 'proximo' | 'finalizado';

export interface DropMeta {
  status: DropStatus;
  /** Fecha de lanzamiento (YYYY-MM-DD), opcional. */
  date: string;
}

export interface CatalogData {
  products: Product[];
  drops: string[];
  dropMeta: Record<string, DropMeta>;
  boxes: SurpriseBox[];
  cards: PointsCard[];
}

const SEED: CatalogData = {
  products: PRODUCTS,
  drops: [...DROPS],
  dropMeta: {
    'Drop 04: Volt Season': { status: 'activo', date: '2026-12-01' },
    'Drop 03: Iron Mind': { status: 'finalizado', date: '2026-10-15' },
    'Drop 02: Street Lift': { status: 'finalizado', date: '2026-08-20' },
    'Legacy Sale': { status: 'activo', date: '2026-11-11' },
  },
  boxes: SURPRISE_BOXES,
  cards: POINTS_CARDS,
};

const STORAGE_KEY = 'leozma:catalog:v1';

function isList(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

/** Lee localStorage; si algo está roto o incompleto, vuelve a la semilla. */
function load(): CatalogData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED;
    const parsed = JSON.parse(raw) as Partial<CatalogData>;
    if (!isList(parsed.products) || !isList(parsed.drops) || !isList(parsed.boxes) || !isList(parsed.cards)) {
      return SEED;
    }
    return {
      products: parsed.products as Product[],
      drops: parsed.drops as string[],
      dropMeta: (parsed.dropMeta as Record<string, DropMeta>) ?? SEED.dropMeta,
      boxes: parsed.boxes as SurpriseBox[],
      cards: parsed.cards as PointsCard[],
    };
  } catch {
    return SEED;
  }
}

/** p12, b3, c2… → siguiente id numérico libre (los ids de producto deben ser p\d+ por la ruta /producto/:id). */
function nextId(prefix: string, items: { id: string }[]): string {
  const numbers = items
    .map((item) => Number(item.id.replace(/\D/g, '')))
    .filter((n) => Number.isFinite(n));
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
  return `${prefix}${next}`;
}

interface CatalogContextValue extends CatalogData {
  /** true si el catálogo se modificó respecto de la semilla (se puede restablecer). */
  dirty: boolean;
  saveProduct: (product: Product) => void;
  removeProduct: (id: string) => void;
  addDrop: (name: string) => void;
  renameDrop: (from: string, to: string) => void;
  setDropMeta: (name: string, meta: DropMeta) => void;
  /** Las prendas del drop eliminado pasan al primer drop que quede. */
  removeDrop: (name: string) => number;
  saveBox: (box: SurpriseBox) => void;
  removeBox: (id: string) => void;
  saveCard: (card: PointsCard) => void;
  removeCard: (id: string) => void;
  reset: () => void;
  nextProductId: () => string;
  nextBoxId: () => string;
  nextCardId: () => string;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CatalogData>(() => load());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // modo privado / cuota llena: la demo sigue funcionando en memoria
    }
  }, [data]);

  const saveProduct = useCallback((product: Product) => {
    setData((prev) => {
      const exists = prev.products.some((item) => item.id === product.id);
      return {
        ...prev,
        products: exists ? prev.products.map((item) => (item.id === product.id ? product : item)) : [...prev.products, product],
      };
    });
  }, []);

  const removeProduct = useCallback((id: string) => {
    setData((prev) => ({ ...prev, products: prev.products.filter((item) => item.id !== id) }));
  }, []);

  const addDrop = useCallback((name: string) => {
    setData((prev) => ({
      ...prev,
      drops: [...prev.drops, name],
      dropMeta: { ...prev.dropMeta, [name]: { status: 'proximo', date: '' } },
    }));
  }, []);

  const renameDrop = useCallback((from: string, to: string) => {
    setData((prev) => {
      const dropMeta = { ...prev.dropMeta };
      dropMeta[to] = dropMeta[from] ?? { status: 'proximo', date: '' };
      delete dropMeta[from];
      return {
        ...prev,
        drops: prev.drops.map((name) => (name === from ? to : name)),
        dropMeta,
        products: prev.products.map((product) => (product.drop === from ? { ...product, drop: to } : product)),
      };
    });
  }, []);

  const setDropMeta = useCallback((name: string, meta: DropMeta) => {
    setData((prev) => ({ ...prev, dropMeta: { ...prev.dropMeta, [name]: meta } }));
  }, []);

  const removeDrop = useCallback((name: string) => {
    let moved = 0;
    setData((prev) => {
      const drops = prev.drops.filter((item) => item !== name);
      const fallback = drops[0];
      const products = prev.products.map((product) => {
        if (product.drop !== name) return product;
        moved += 1;
        return { ...product, drop: fallback ?? product.drop };
      });
      const dropMeta = { ...prev.dropMeta };
      delete dropMeta[name];
      return { ...prev, drops, dropMeta, products };
    });
    return moved;
  }, []);

  const saveBox = useCallback((box: SurpriseBox) => {
    setData((prev) => {
      const exists = prev.boxes.some((item) => item.id === box.id);
      return { ...prev, boxes: exists ? prev.boxes.map((item) => (item.id === box.id ? box : item)) : [...prev.boxes, box] };
    });
  }, []);

  const removeBox = useCallback((id: string) => {
    setData((prev) => ({ ...prev, boxes: prev.boxes.filter((item) => item.id !== id) }));
  }, []);

  const saveCard = useCallback((card: PointsCard) => {
    setData((prev) => {
      const exists = prev.cards.some((item) => item.id === card.id);
      return { ...prev, cards: exists ? prev.cards.map((item) => (item.id === card.id ? card : item)) : [...prev.cards, card] };
    });
  }, []);

  const removeCard = useCallback((id: string) => {
    setData((prev) => ({ ...prev, cards: prev.cards.filter((item) => item.id !== id) }));
  }, []);

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignorar
    }
    setData(SEED);
  }, []);

  const value = useMemo<CatalogContextValue>(
    () => ({
      ...data,
      dirty: JSON.stringify(data) !== JSON.stringify(SEED),
      saveProduct,
      removeProduct,
      addDrop,
      renameDrop,
      setDropMeta,
      removeDrop,
      saveBox,
      removeBox,
      saveCard,
      removeCard,
      reset,
      nextProductId: () => nextId('p', data.products),
      nextBoxId: () => nextId('b', data.boxes),
      nextCardId: () => nextId('c', data.cards),
    }),
    [data, saveProduct, removeProduct, addDrop, renameDrop, setDropMeta, removeDrop, saveBox, removeBox, saveCard, removeCard, reset],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const context = useContext(CatalogContext);
  if (!context) throw new Error('useCatalog debe usarse dentro de <CatalogProvider>');
  return context;
}
