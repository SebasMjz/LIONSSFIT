import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  DROPS,
  DISCOUNT_CODES,
  POINTS_CARDS,
  PRODUCTS,
  SALES,
  SURPRISE_BOXES,
  withInventory,
  type DiscountCode,
  type PointsCard,
  type Product,
  type Sale,
  type SaleChannel,
  type PaymentMethod,
  type OrderStatus,
  type SurpriseBox,
} from '../data/catalog';
import { applyDiscount } from '../lib/discounts';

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
  discountCodes: DiscountCode[];
  sales: Sale[];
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
  discountCodes: DISCOUNT_CODES,
  sales: SALES,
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
      // datos viejos sin cost/stock reciben los valores por defecto
      products: (parsed.products as Product[]).map(withInventory),
      drops: parsed.drops as string[],
      dropMeta: (parsed.dropMeta as Record<string, DropMeta>) ?? SEED.dropMeta,
      boxes: parsed.boxes as SurpriseBox[],
      cards: parsed.cards as PointsCard[],
      discountCodes: isList(parsed.discountCodes) ? (parsed.discountCodes as DiscountCode[]) : SEED.discountCodes,
      sales: isList(parsed.sales) ? (parsed.sales as Sale[]) : SEED.sales,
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
  /** true si el navegador no dio más espacio (localStorage lleno). */
  storageFull: boolean;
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
  saveDiscountCode: (code: DiscountCode) => void;
  removeDiscountCode: (code: string) => void;
  /**
   * Registra una venta (POS o tienda): calcula totales y ganancia,
   * baja el stock de las prendas y devuelve el movimiento guardado.
   */
  registerSale: (input: {
    channel: SaleChannel;
    payment: PaymentMethod;
    items: { productId: string; name: string; qty: number; price: number; cost: number }[];
    discount?: number;
    discountCode?: string;
  }) => Sale;
  /** Ajusta una venta existente sin borrar su historial; reconcilia stock y totales. */
  updateSale: (id: string, input: {
    items: { productId: string; name: string; qty: number; price: number; cost: number }[];
    payment: PaymentMethod;
    discount: number;
  }) => void;
  /** Anula, conserva el movimiento y devuelve las unidades al inventario. */
  voidSale: (id: string) => void;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  archiveOrder: (id: string) => void;
  unarchiveOrder: (id: string) => void;
  reset: () => void;
  nextProductId: () => string;
  nextBoxId: () => string;
  nextCardId: () => string;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CatalogData>(() => load());
  const dataRef = useRef(data);
  dataRef.current = data;
  const [storageFull, setStorageFull] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStorageFull(false);
    } catch {
      // cuota llena (fotos pesadas): la demo sigue en memoria y se avisa en el panel
      setStorageFull(true);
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

  const saveDiscountCode = useCallback((code: DiscountCode) => {
    setData((prev) => {
      const exists = prev.discountCodes.some((item) => item.code.toUpperCase() === code.code.toUpperCase());
      return {
        ...prev,
        discountCodes: exists
          ? prev.discountCodes.map((item) => (item.code.toUpperCase() === code.code.toUpperCase() ? code : item))
          : [...prev.discountCodes, code],
      };
    });
  }, []);

  const removeDiscountCode = useCallback((code: string) => {
    setData((prev) => ({ ...prev, discountCodes: prev.discountCodes.filter((item) => item.code !== code) }));
  }, []);

  const registerSale = useCallback<CatalogContextValue['registerSale']>(
    (input) => {
      const current = dataRef.current;
      if (!input.items.length) throw new Error('Agregá al menos una prenda a la venta.');
      const qtyByProduct = new Map<string, number>();
      const items = input.items.map((item) => {
        const product = current.products.find((entry) => entry.id === item.productId);
        if (!product) throw new Error(`La prenda “${item.name}” ya no existe.`);
        if (!Number.isInteger(item.qty) || item.qty <= 0) throw new Error('La cantidad debe ser mayor a cero.');
        if (!Number.isFinite(item.price) || item.price < 0) throw new Error('El precio de venta no es válido.');
        qtyByProduct.set(product.id, (qtyByProduct.get(product.id) ?? 0) + item.qty);
        return { productId: product.id, name: product.name, qty: item.qty, price: item.price, cost: product.cost };
      });
      for (const [id, qty] of qtyByProduct) {
        const product = current.products.find((entry) => entry.id === id);
        if (!product || qty > product.stock) throw new Error(`No hay stock suficiente de “${product?.name ?? id}”.`);
      }
      const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
      const cost = items.reduce((sum, item) => sum + item.cost * item.qty, 0);
      const codeResult = input.discountCode ? applyDiscount(current.discountCodes, input.discountCode, subtotal) : null;
      if (codeResult && !codeResult.ok) throw new Error(codeResult.error);
      const manualDiscount = Number(input.discount ?? 0);
      if (!Number.isFinite(manualDiscount) || manualDiscount < 0) throw new Error('El descuento no es válido.');
      const discount = codeResult?.ok ? codeResult.amount : Math.min(subtotal, Math.round(manualDiscount * 100) / 100);
      const total = Math.round((subtotal - discount) * 100) / 100;

      const sale: Sale = {
        id: nextId('v', current.sales),
        date: new Date().toISOString(),
        channel: input.channel,
        payment: input.payment,
        items,
        subtotal,
        discount,
        discountCode: codeResult?.ok ? codeResult.code.code : undefined,
        status: 'activa',
        orderStatus: input.channel === 'tienda' ? 'nuevo' : undefined,
        total,
        cost,
        profit: total - cost,
      };

      const next: CatalogData = {
        ...current,
        sales: [...current.sales, sale],
        discountCodes: current.discountCodes.map((code) =>
          code.code.toUpperCase() === (sale.discountCode ?? '').toUpperCase() ? { ...code, uses: code.uses + 1 } : code,
        ),
        products: current.products.map((product) => {
          const qty = qtyByProduct.get(product.id);
          return qty ? { ...product, stock: product.stock - qty } : product;
        }),
      };
      dataRef.current = next;
      setData(next);

      return sale;
    },
    [],
  );

  const updateSale = useCallback<CatalogContextValue['updateSale']>((id, input) => {
    const current = dataRef.current;
    const original = current.sales.find((sale) => sale.id === id);
    if (!original || original.status === 'anulada') throw new Error('Esta venta ya no se puede editar.');
    if (!input.items.length) throw new Error('La venta necesita al menos un producto.');
    const returned = new Map<string, number>();
    original.items.forEach((item) => returned.set(item.productId, (returned.get(item.productId) ?? 0) + item.qty));
    const outgoing = new Map<string, number>();
    const items = input.items.map((item) => {
      if (!Number.isInteger(item.qty) || item.qty < 1 || !Number.isFinite(item.price) || item.price < 0) {
        throw new Error('Revisá las cantidades y precios de la venta.');
      }
      outgoing.set(item.productId, (outgoing.get(item.productId) ?? 0) + item.qty);
      // El costo es el histórico de la venta; no se reemplaza por el costo de compra actual.
      const previous = original.items.find((line) => line.productId === item.productId);
      const product = current.products.find((entry) => entry.id === item.productId);
      if (!previous && !product) throw new Error(`La prenda “${item.name}” ya no existe.`);
      return { ...item, name: product?.name ?? previous?.name ?? item.name, cost: previous?.cost ?? product?.cost ?? 0 };
    });
    for (const [productId, qty] of outgoing) {
      const product = current.products.find((entry) => entry.id === productId);
      if (product && qty > product.stock + (returned.get(productId) ?? 0)) {
        throw new Error(`No hay stock suficiente de “${product.name}”.`);
      }
    }
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const amount = Number(input.discount);
    if (!Number.isFinite(amount) || amount < 0 || amount > subtotal) throw new Error('El descuento debe estar entre cero y el subtotal.');
    const discount = Math.round(amount * 100) / 100;
    const cost = items.reduce((sum, item) => sum + item.cost * item.qty, 0);
    const total = Math.round((subtotal - discount) * 100) / 100;
    const date = new Date().toISOString();
    const revised: Sale = {
      ...original, items, subtotal, discount, total, cost, profit: total - cost,
      payment: input.payment, discountCode: undefined, editedAt: date,
      history: [...(original.history ?? []), { date, action: 'Venta ajustada: cantidades, precios o método de pago' }],
    };
    const next: CatalogData = {
      ...current,
      discountCodes: current.discountCodes.map((code) =>
        code.code === original.discountCode ? { ...code, uses: Math.max(0, code.uses - 1) } : code,
      ),
      products: current.products.map((product) => ({
        ...product,
        stock: product.stock + (returned.get(product.id) ?? 0) - (outgoing.get(product.id) ?? 0),
      })),
      sales: current.sales.map((sale) => sale.id === id ? revised : sale),
    };
    dataRef.current = next;
    setData(next);
  }, []);

  const voidSale = useCallback<CatalogContextValue['voidSale']>((id) => {
    const current = dataRef.current;
    const original = current.sales.find((sale) => sale.id === id);
    if (!original || original.status === 'anulada') return;
    const returned = new Map<string, number>();
    original.items.forEach((item) => returned.set(item.productId, (returned.get(item.productId) ?? 0) + item.qty));
    const date = new Date().toISOString();
    const next: CatalogData = {
      ...current,
      products: current.products.map((product) => ({ ...product, stock: product.stock + (returned.get(product.id) ?? 0) })),
      discountCodes: current.discountCodes.map((code) =>
        code.code === original.discountCode ? { ...code, uses: Math.max(0, code.uses - 1) } : code,
      ),
      sales: current.sales.map((sale) => sale.id === id ? {
        ...sale, status: 'anulada', editedAt: date,
        history: [...(sale.history ?? []), { date, action: 'Venta anulada; stock devuelto' }],
      } : sale),
    };
    dataRef.current = next;
    setData(next);
  }, []);

  const setOrderStatus = useCallback<CatalogContextValue['setOrderStatus']>((id, status) => {
    const current = dataRef.current;
    const sale = current.sales.find((entry) => entry.id === id);
    if (!sale || sale.channel !== 'tienda' || sale.status === 'anulada' || sale.orderStatus === status) return;
    const date = new Date().toISOString();
    const next = { ...current, sales: current.sales.map((entry) => entry.id === id ? {
      ...entry, orderStatus: status, editedAt: date,
      history: [...(entry.history ?? []), { date, action: `Pedido: ${status.replace('_', ' ')}` }],
    } : entry) };
    dataRef.current = next;
    setData(next);
  }, []);

  const archiveOrder = useCallback<CatalogContextValue['archiveOrder']>((id) => {
    const current = dataRef.current;
    const sale = current.sales.find((entry) => entry.id === id);
    if (!sale || sale.channel !== 'tienda' || sale.status === 'anulada' || sale.orderStatus !== 'entregado' || sale.archivedAt) return;
    const date = new Date().toISOString();
    const next = { ...current, sales: current.sales.map((entry) => entry.id === id ? {
      ...entry, archivedAt: date,
      history: [...(entry.history ?? []), { date, action: 'Pedido archivado' }],
    } : entry) };
    dataRef.current = next;
    setData(next);
  }, []);

  const unarchiveOrder = useCallback<CatalogContextValue['unarchiveOrder']>((id) => {
    const current = dataRef.current;
    const sale = current.sales.find((entry) => entry.id === id);
    if (!sale?.archivedAt || sale.status === 'anulada') return;
    const date = new Date().toISOString();
    const next = { ...current, sales: current.sales.map((entry) => {
      if (entry.id !== id) return entry;
      return { ...entry, archivedAt: undefined, history: [...(entry.history ?? []), { date, action: 'Pedido recuperado del archivo' }] };
    }) };
    dataRef.current = next;
    setData(next);
  }, []);

  const reset = useCallback(() => {
    // Nunca se borra el historial de ventas ni los pedidos, incluso al
    // restablecer el catálogo de la demo.
    setData((previous) => {
      const next = { ...SEED, sales: previous.sales, discountCodes: previous.discountCodes };
      dataRef.current = next;
      return next;
    });
  }, []);

  const value = useMemo<CatalogContextValue>(
    () => ({
      ...data,
      dirty: JSON.stringify(data) !== JSON.stringify(SEED),
      storageFull,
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
      saveDiscountCode,
      removeDiscountCode,
      registerSale,
      updateSale,
      voidSale,
      setOrderStatus,
      archiveOrder,
      unarchiveOrder,
      reset,
      nextProductId: () => nextId('p', data.products),
      nextBoxId: () => nextId('b', data.boxes),
      nextCardId: () => nextId('c', data.cards),
    }),
    [
      data,
      storageFull,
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
      saveDiscountCode,
      removeDiscountCode,
      registerSale,
      updateSale,
      voidSale,
      setOrderStatus,
      archiveOrder,
      unarchiveOrder,
      reset,
    ],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const context = useContext(CatalogContext);
  if (!context) throw new Error('useCatalog debe usarse dentro de <CatalogProvider>');
  return context;
}
