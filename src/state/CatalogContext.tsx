import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  DROPS,
  DISCOUNT_CODES,
  POINTS_CARDS,
  PRODUCTS,
  SALES,
  SURPRISE_BOXES,
  formatBs,
  withInventory,
  type DiscountCode,
  type PointsCard,
  type Product,
  type Sale,
  type SaleChannel,
  type PaymentMethod,
  type OrderStatus,
  type SurpriseBox,
  type StockLot,
  type StockMovement,
  type StockMovementLine,
  type Consignment,
} from '../data/catalog';
import { applyDiscount } from '../lib/discounts';
import { allocationSlice, consume, initialLots, priced, restore, roundMoney } from '../lib/inventory';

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
  lots: StockLot[];
  stockMovements: StockMovement[];
  consignments: Consignment[];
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
  lots: initialLots(PRODUCTS),
  stockMovements: [],
  consignments: [],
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
      lots: isList(parsed.lots) ? parsed.lots as StockLot[] : initialLots((parsed.products as Product[]).map(withInventory)),
      stockMovements: isList(parsed.stockMovements) ? parsed.stockMovements as StockMovement[] : [],
      consignments: isList(parsed.consignments) ? parsed.consignments as Consignment[] : [],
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
  saveOffer: (id: string, offer?: Product['offer']) => void;
  registerMovement: (input: {
    type: StockMovement['type'];
    note: string;
    lines: Omit<StockMovementLine, 'allocations'>[];
  }) => void;
  createConsignment: (input: { customer: string; note: string; lines: { productId: string; qty: number; price: number }[] }) => void;
  sellConsigned: (id: string, productId: string, qty: number) => void;
  payConsignment: (id: string, amount: number, note: string) => void;
  refundConsignment: (id: string, amount: number, note: string) => void;
  returnConsigned: (id: string, productId: string, qty: number) => void;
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
      const { basePrice: _basePrice, ...raw } = product;
      void _basePrice;
      const previous = prev.products.find((item) => item.id === product.id);
      if (product.basePrice !== undefined && previous?.offer) {
        raw.tag = previous.tag;
        raw.oldPrice = previous.oldPrice;
      }
      const difference = raw.stock - (previous?.stock ?? 0);
      const lots = prev.lots.map((lot) => ({ ...lot }));
      if (difference > 0) lots.push({ id: crypto.randomUUID(), productId: raw.id, remaining: difference, cost: raw.cost, date: new Date().toISOString() });
      if (difference < 0) consume(lots, raw.id, -difference);
      return {
        ...prev,
        lots,
        products: exists ? prev.products.map((item) => (item.id === product.id ? raw : item)) : [...prev.products, raw],
      };
    });
  }, []);

  const removeProduct = useCallback((id: string) => {
    setData((prev) => {
      if (prev.consignments.some((entry) => entry.lines.some((line) => line.productId === id && line.qty > line.sold + line.returned))) return prev;
      return { ...prev, products: prev.products.filter((item) => item.id !== id), lots: prev.lots.filter((lot) => lot.productId !== id) };
    });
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

  const saveOffer = useCallback<CatalogContextValue['saveOffer']>((id, offer) => {
    setData((prev) => ({ ...prev, products: prev.products.map((product) => product.id === id ? { ...product, offer } : product) }));
  }, []);

  const registerMovement = useCallback<CatalogContextValue['registerMovement']>((input) => {
    const current = dataRef.current;
    if (!input.lines.length) throw new Error('Elegí al menos una prenda.');
    const entry = input.type === 'entrada';
    const seen = new Set<string>();
    for (const line of input.lines) {
      const product = current.products.find((item) => item.id === line.productId);
      if (!product) throw new Error('Una prenda ya no existe.');
      if (seen.has(line.productId)) throw new Error(`La prenda “${product.name}” está duplicada.`);
      seen.add(line.productId);
      if (!Number.isInteger(line.qty) || line.qty < 1) throw new Error(`Revisá la cantidad de “${product.name}”.`);
      if (entry && (!Number.isFinite(line.cost) || line.cost! < 0 || !Number.isFinite(line.salePrice) || line.salePrice! <= 0))
        throw new Error(`Revisá el costo y el precio de venta de “${product.name}”.`);
      if (!entry && line.qty > product.stock) throw new Error(`No hay stock suficiente de “${product.name}”.`);
    }
    const lots = current.lots.map((lot) => ({ ...lot }));
    const date = new Date().toISOString();
    const id = crypto.randomUUID();
    const lines: StockMovementLine[] = input.lines.map((line) => {
      const allocations = entry ? undefined : consume(lots, line.productId, line.qty);
      if (entry) lots.push({ id: `${id}-${line.productId}`, productId: line.productId, remaining: line.qty, cost: line.cost!, date });
      return { ...line, allocations };
    });
    const byProduct = new Map(lines.map((line) => [line.productId, line]));
    const movement: StockMovement = {
      id, date, type: input.type, note: input.note.trim(),
      productId: lines[0].productId, qty: lines.reduce((sum, line) => sum + line.qty, 0), lines,
    };
    const next = {
      ...current, lots,
      products: current.products.map((item) => {
        const line = byProduct.get(item.id);
        return line ? { ...item, stock: item.stock + (entry ? line.qty : -line.qty), price: entry ? line.salePrice! : item.price } : item;
      }),
      stockMovements: [...current.stockMovements, movement],
    };
    dataRef.current = next;
    setData(next);
  }, []);

  const createConsignment = useCallback<CatalogContextValue['createConsignment']>((input) => {
    const current = dataRef.current;
    const customer = input.customer.trim();
    if (!customer) throw new Error('Indicá a quién entregás la consignación.');
    if (!input.lines.length) throw new Error('Agregá al menos una prenda.');
    const requested = new Set<string>();
    const lots = current.lots.map((lot) => ({ ...lot }));
    const lines = input.lines.map((line) => {
      const product = current.products.find((entry) => entry.id === line.productId);
      if (!product) throw new Error('Una prenda ya no existe.');
      if (requested.has(line.productId)) throw new Error('Cada prenda debe aparecer una sola vez.');
      requested.add(line.productId);
      if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > product.stock) throw new Error(`Revisá el stock de ${product.name}.`);
      if (!Number.isFinite(line.price) || line.price <= 0) throw new Error('El precio pactado debe ser mayor a cero.');
      return { productId: product.id, name: product.name, qty: line.qty, price: roundMoney(line.price),
        sold: 0, returned: 0, allocations: consume(lots, product.id, line.qty) };
    });
    const date = new Date().toISOString();
    const consignment: Consignment = {
      id: crypto.randomUUID(), date, customer, note: input.note.trim(), lines, payments: [],
      history: [{ date, action: 'Prendas entregadas en consignación' }],
    };
    const next = { ...current, lots, consignments: [...current.consignments, consignment],
      products: current.products.map((product) => {
        const line = lines.find((item) => item.productId === product.id);
        return line ? { ...product, stock: product.stock - line.qty } : product;
      }) };
    dataRef.current = next;
    setData(next);
  }, []);

  const sellConsigned = useCallback<CatalogContextValue['sellConsigned']>((id, productId, qty) => {
    const current = dataRef.current;
    const consignment = current.consignments.find((entry) => entry.id === id);
    const line = consignment?.lines.find((entry) => entry.productId === productId);
    if (!consignment || !line) throw new Error('Consignación o prenda no encontrada.');
    if (!Number.isInteger(qty) || qty < 1 || qty > line.qty - line.sold - line.returned) throw new Error('La cantidad supera las unidades pendientes.');
    const allocations = allocationSlice(line.allocations, line.sold, qty);
    const cost = roundMoney(allocations.reduce((sum, lot) => sum + lot.qty * lot.cost, 0));
    const date = new Date().toISOString();
    const total = roundMoney(line.price * qty);
    const sale: Sale = {
      id: nextId('v', current.sales), date, channel: 'pos', payment: 'transferencia',
      items: [{ productId, name: line.name, qty, price: line.price, cost: roundMoney(cost / qty), allocations }],
      subtotal: total, discount: 0, total, cost, profit: roundMoney(total - cost), status: 'activa', consignmentId: id,
    };
    const next = { ...current, sales: [...current.sales, sale],
      consignments: current.consignments.map((entry) => entry.id === id ? {
        ...entry, lines: entry.lines.map((item) => item.productId === productId ? { ...item, sold: item.sold + qty } : item),
        history: [...entry.history, { date, action: `${qty} × ${line.name} confirmadas como vendidas (${formatBs(total)}); venta ${sale.id}` }],
      } : entry) };
    dataRef.current = next;
    setData(next);
  }, []);

  const payConsignment = useCallback<CatalogContextValue['payConsignment']>((id, amount, note) => {
    const current = dataRef.current;
    const consignment = current.consignments.find((entry) => entry.id === id);
    if (!consignment) throw new Error('Consignación no encontrada.');
    const paid = roundMoney(consignment.payments.reduce((sum, payment) => sum + payment.amount, 0));
    const max = roundMoney(consignment.lines.reduce((sum, line) => sum + (line.qty - line.returned) * line.price, 0));
    if (!Number.isFinite(amount) || amount <= 0 || roundMoney(amount) > roundMoney(max - paid)) throw new Error('El abono debe ser positivo y no superar el valor de las prendas no devueltas.');
    const date = new Date().toISOString();
    const payment = { id: crypto.randomUUID(), date, amount: roundMoney(amount), note: note.trim() };
    const next = { ...current, consignments: current.consignments.map((entry) => entry.id === id ? {
      ...entry, payments: [...entry.payments, payment],
      history: [...entry.history, { date, action: `Abono recibido: ${formatBs(payment.amount)}${payment.note ? ` · ${payment.note}` : ''}` }],
    } : entry) };
    dataRef.current = next;
    setData(next);
  }, []);

  const refundConsignment = useCallback<CatalogContextValue['refundConsignment']>((id, amount, note) => {
    const current = dataRef.current;
    const consignment = current.consignments.find((entry) => entry.id === id);
    if (!consignment) throw new Error('Consignación no encontrada.');
    const paid = roundMoney(consignment.payments.reduce((sum, payment) => sum + payment.amount, 0));
    const sold = roundMoney(consignment.lines.reduce((sum, line) => sum + line.sold * line.price, 0));
    if (!Number.isFinite(amount) || amount <= 0 || roundMoney(amount) > roundMoney(paid - sold)) throw new Error('Solo podés devolver anticipos que excedan las unidades ya vendidas.');
    const date = new Date().toISOString();
    const payment = { id: crypto.randomUUID(), date, amount: -roundMoney(amount), note: note.trim() };
    const next = { ...current, consignments: current.consignments.map((entry) => entry.id === id ? {
      ...entry, payments: [...entry.payments, payment],
      history: [...entry.history, { date, action: `Dinero devuelto: ${formatBs(-payment.amount)}${payment.note ? ` · ${payment.note}` : ''}` }],
    } : entry) };
    dataRef.current = next;
    setData(next);
  }, []);

  const returnConsigned = useCallback<CatalogContextValue['returnConsigned']>((id, productId, qty) => {
    const current = dataRef.current;
    const consignment = current.consignments.find((entry) => entry.id === id);
    const line = consignment?.lines.find((entry) => entry.productId === productId);
    if (!consignment || !line) throw new Error('Consignación o prenda no encontrada.');
    if (!Number.isInteger(qty) || qty < 1 || qty > line.qty - line.sold - line.returned) throw new Error('La cantidad supera las unidades pendientes.');
    const totalAfter = roundMoney(consignment.lines.reduce((sum, item) => sum + (item.qty - item.returned - (item.productId === productId ? qty : 0)) * item.price, 0));
    const paid = roundMoney(consignment.payments.reduce((sum, payment) => sum + payment.amount, 0));
    if (paid > totalAfter) throw new Error('Hay abonos que superan el valor restante. Resolvé el excedente antes de devolver estas prendas.');
    const allocations = allocationSlice(line.allocations, line.qty - line.returned - qty, qty);
    const lots = current.lots.map((lot) => ({ ...lot }));
    restore(lots, productId, allocations, qty, 0);
    const date = new Date().toISOString();
    const next = { ...current, lots,
      products: current.products.map((product) => product.id === productId ? { ...product, stock: product.stock + qty } : product),
      consignments: current.consignments.map((entry) => entry.id === id ? {
        ...entry, lines: entry.lines.map((item) => item.productId === productId ? { ...item, returned: item.returned + qty } : item),
        history: [...entry.history, { date, action: `${qty} × ${line.name} devueltas al stock` }],
      } : entry) };
    dataRef.current = next;
    setData(next);
  }, []);

  const registerSale = useCallback<CatalogContextValue['registerSale']>(
    (input) => {
      const current = dataRef.current;
      if (!input.items.length) throw new Error('Agregá al menos una prenda a la venta.');
      const qtyByProduct = new Map<string, number>();
      const lots = current.lots.map((lot) => ({ ...lot }));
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
      const allocatedItems = items.map((item) => {
        const allocations = consume(lots, item.productId, item.qty);
        return { ...item, allocations, cost: roundMoney(allocations.reduce((sum, lot) => sum + lot.qty * lot.cost, 0) / item.qty) };
      });
      const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
      const cost = roundMoney(allocatedItems.reduce((sum, item) => sum + (item.allocations ?? []).reduce((part, lot) => part + lot.qty * lot.cost, 0), 0));
      const hasOffers = items.some((item) => Boolean(current.products.find((product) => product.id === item.productId)?.offer));
      const codeResult = input.discountCode ? applyDiscount(current.discountCodes, input.discountCode, subtotal, hasOffers) : null;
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
        items: allocatedItems,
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
        lots,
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
    if (original.consignmentId) throw new Error('Las ventas consignadas se gestionan desde la consignación.');
    if (!input.items.length) throw new Error('La venta necesita al menos un producto.');
    const returned = new Map<string, number>();
    original.items.forEach((item) => returned.set(item.productId, (returned.get(item.productId) ?? 0) + item.qty));
    const lots = current.lots.map((lot) => ({ ...lot }));
    original.items.forEach((item) => restore(lots, item.productId, item.allocations, item.qty, item.cost));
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
    const allocatedItems = items.map((item) => {
      const allocations = consume(lots, item.productId, item.qty);
      return { ...item, allocations, cost: roundMoney(allocations.reduce((sum, lot) => sum + lot.qty * lot.cost, 0) / item.qty) };
    });
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const amount = Number(input.discount);
    if (!Number.isFinite(amount) || amount < 0 || amount > subtotal) throw new Error('El descuento debe estar entre cero y el subtotal.');
    const discount = Math.round(amount * 100) / 100;
    const cost = roundMoney(allocatedItems.reduce((sum, item) => sum + (item.allocations ?? []).reduce((part, lot) => part + lot.qty * lot.cost, 0), 0));
    const total = Math.round((subtotal - discount) * 100) / 100;
    const date = new Date().toISOString();
    const revised: Sale = {
      ...original, items: allocatedItems, subtotal, discount, total, cost, profit: total - cost,
      payment: input.payment, discountCode: undefined, editedAt: date,
      history: [...(original.history ?? []), { date, action: 'Venta ajustada: cantidades, precios o método de pago' }],
    };
    const next: CatalogData = {
      ...current,
      lots,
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
    if (original.consignmentId) throw new Error('Las ventas consignadas se gestionan desde la consignación.');
    const returned = new Map<string, number>();
    original.items.forEach((item) => returned.set(item.productId, (returned.get(item.productId) ?? 0) + item.qty));
    const lots = current.lots.map((lot) => ({ ...lot }));
    original.items.forEach((item) => restore(lots, item.productId, item.allocations, item.qty, item.cost));
    const date = new Date().toISOString();
    const next: CatalogData = {
      ...current,
      lots,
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
      const pending = previous.consignments.some((consignment) => consignment.lines.some((line) => line.qty > line.sold + line.returned));
      const next = { ...SEED, sales: previous.sales, discountCodes: previous.discountCodes, stockMovements: previous.stockMovements, consignments: previous.consignments,
        ...(pending ? { products: previous.products, lots: previous.lots, drops: previous.drops, dropMeta: previous.dropMeta } : {}) };
      dataRef.current = next;
      return next;
    });
  }, []);

  const value = useMemo<CatalogContextValue>(
    () => ({
      ...data,
      products: data.products.map(priced),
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
      saveOffer,
      registerMovement,
      createConsignment,
      sellConsigned,
      payConsignment,
      refundConsignment,
      returnConsigned,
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
      saveOffer,
      registerMovement,
      createConsignment,
      sellConsigned,
      payConsignment,
      refundConsignment,
      returnConsigned,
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
