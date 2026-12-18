import type { GarmentId } from './garments';
import shortPhoto from '../img/Screenshot 2026-12-17 211759.png';
import beigePhoto from '../img/Screenshot 2026-12-17 211844.png';
import beaniePhoto from '../img/Screenshot 2026-12-17 211859.png';
import blackPhoto from '../img/Screenshot 2026-12-17 211914.png';
import hoodiePhoto from '../img/Screenshot 2026-12-17 211928.png';
import blackCropPhoto from '../img/Screenshot 2026-12-17 212025.png';
import pinkCropPhoto from '../img/Screenshot 2026-12-17 212040.png';

export type Gender = 'hombre' | 'mujer';
export type Brand = 'LIONSSFIT';
export type Category = 'hoodies' | 'camisetas' | 'leggings' | 'shorts' | 'sudaderas' | 'tanques' | 'accesorios';

export interface Product {
  id: string;
  name: string;
  brand: Brand;
  drop: string;
  gender: Gender;
  category: Category;
  price: number; // Bs — precio de venta
  /** Precio de compra (costo para LIONSSFIT): de acá sale la ganancia. */
  cost: number;
  /** Unidades disponibles en stock. 0 = agotado. */
  stock: number;
  oldPrice?: number;
  /** Foto principal (la de las tarjetas). */
  image: string;
  /** Galería completa: principal + fotos extra. */
  images: string[];
  /** Si existe, el modal ofrece "Ver en 3D". */
  model3d?: GarmentId;
  tag?: string;
  offer?: { type: 'percent' | 'fixed'; value: number };
  /** Precio sin la oferta; solo en la vista del catálogo. */
  basePrice?: number;
}

/** Método de pago cobrado en el POS / tienda. */
export type PaymentMethod = 'efectivo' | 'qr' | 'transferencia' | 'tarjeta';
/** De dónde salió la venta: punto de venta o tienda pública. */
export type SaleChannel = 'pos' | 'tienda';
export type OrderStatus = 'nuevo' | 'preparando' | 'en_camino' | 'entregado';

export interface SaleItem {
  productId: string;
  name: string;
  qty: number;
  /** Precio unitario cobrado (puede haberse ajustado en el POS). */
  price: number;
  /** Costo unitario al momento de vender. */
  cost: number;
  allocations?: { lotId: string; qty: number; cost: number }[];
}

/** Movimiento de venta: lo que alimenta ingresos, ganancias y estadísticas. */
export interface Sale {
  id: string; // v1, v2…
  date: string; // ISO
  channel: SaleChannel;
  payment: PaymentMethod;
  items: SaleItem[];
  subtotal: number;
  /** Descuento aplicado en Bs. */
  discount: number;
  discountCode?: string;
  total: number; // subtotal - discount
  cost: number; // suma de costos
  profit: number; // total - cost
  /** Las ventas anuladas se conservan para siempre en el historial. */
  status?: 'activa' | 'anulada';
  orderStatus?: OrderStatus;
  archivedAt?: string;
  editedAt?: string;
  history?: { date: string; action: string }[];
  consignmentId?: string;
}

/** Código de descuento generado desde el panel (POS + tienda pública). */
export interface DiscountCode {
  code: string; // mayúsculas, sin espacios
  type: 'percent' | 'fixed'; // % del total o monto fijo en Bs
  value: number;
  /** Veces que ya se usó. */
  uses: number;
  /** Límite de usos (sin límite si no se define). */
  maxUses?: number;
  /** Fecha de vencimiento YYYY-MM-DD (sin límite si no se define). */
  expires?: string;
  active: boolean;
  allowOffers?: boolean;
}

export interface StockLot {
  id: string;
  productId: string;
  remaining: number;
  cost: number;
  date: string;
}

export interface StockMovement {
  id: string;
  date: string;
  productId: string;
  type: 'entrada' | 'salida' | 'muestra';
  qty: number;
  note: string;
  cost?: number;
  salePrice?: number;
  allocations?: SaleItem['allocations'];
  /** Un solo registro puede agrupar varias prendas. Los movimientos viejos no tienen lines. */
  lines?: StockMovementLine[];
}

export interface StockMovementLine {
  productId: string;
  qty: number;
  cost?: number;
  salePrice?: number;
  allocations?: SaleItem['allocations'];
}

export interface ConsignmentLine {
  productId: string;
  name: string;
  qty: number;
  price: number;
  allocations: NonNullable<SaleItem['allocations']>;
  sold: number;
  returned: number;
}

export interface Consignment {
  id: string;
  date: string;
  customer: string;
  note: string;
  lines: ConsignmentLine[];
  payments: { id: string; date: string; amount: number; note: string }[];
  history: { date: string; action: string }[];
}

export const DROPS = ['Drop 01: Essentials', 'Drop 02: After Hours', 'Drop 03: Studio'] as const;

/**
 * Completa precio de compra y stock de la semilla (y de cualquier dato viejo
 * guardado en el navegador): el costo queda entre 55% y 63% del precio y el
 * stock alterna entre 8 y 24 unidades. p8 nace agotada para mostrar ese estado.
 */

/** La semilla y los datos viejos pueden venir sin costo/stock. */
type ProductInput = Omit<Product, 'cost' | 'stock'> & Partial<Pick<Product, 'cost' | 'stock'>>;

export const withInventory = (product: ProductInput): Product => {
  const n = Number(product.id.replace(/\D/g, '')) || 0;
  return {
    ...product,
    cost: product.cost ?? Math.round((product.price * (0.55 + (n % 5) * 0.02)) / 5) * 5,
    stock: product.stock ?? (n === 8 ? 0 : [8, 12, 16, 20, 24][n % 5]),
  };
};

// Fotografías compartidas como referencia visual de la colección.
const RAW_PRODUCTS: ProductInput[] = [
  { id: 'p1', name: 'Hoodie Lionss Black', brand: 'LIONSSFIT', drop: DROPS[0], gender: 'hombre', category: 'hoodies', price: 689, image: hoodiePhoto, images: [hoodiePhoto], model3d: 'hoodie', tag: 'Nuevo' },
  { id: 'p2', name: 'Camiseta Lionss Noir', brand: 'LIONSSFIT', drop: DROPS[1], gender: 'hombre', category: 'camisetas', price: 320, image: blackPhoto, images: [blackPhoto], model3d: 'camiseta', tag: 'Nuevo' },
  { id: 'p3', name: 'Camiseta Golden Ash', brand: 'LIONSSFIT', drop: DROPS[0], gender: 'hombre', category: 'camisetas', price: 320, image: beigePhoto, images: [beigePhoto], model3d: 'camiseta', tag: 'Top ventas' },
  { id: 'p4', name: 'Short Golden Ash', brand: 'LIONSSFIT', drop: DROPS[0], gender: 'hombre', category: 'shorts', price: 295, image: shortPhoto, images: [shortPhoto], tag: 'Nuevo' },
  { id: 'p5', name: 'Crop Gym Sis Black', brand: 'LIONSSFIT', drop: DROPS[2], gender: 'mujer', category: 'camisetas', price: 275, image: blackCropPhoto, images: [blackCropPhoto], tag: 'Nuevo' },
  { id: 'p6', name: 'Crop Lioness Cherry', brand: 'LIONSSFIT', drop: DROPS[2], gender: 'mujer', category: 'camisetas', price: 275, image: pinkCropPhoto, images: [pinkCropPhoto], tag: 'Nuevo' },
  { id: 'p7', name: 'Beanie Camo Blue', brand: 'LIONSSFIT', drop: DROPS[1], gender: 'hombre', category: 'accesorios', price: 190, image: beaniePhoto, images: [beaniePhoto], tag: 'Nuevo' },
];

export const PRODUCTS: Product[] = RAW_PRODUCTS.map(withInventory);

export const formatBs = (n: number) =>
  'Bs ' + n.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  efectivo: 'Efectivo',
  qr: 'QR',
  transferencia: 'Transferencia',
  tarjeta: 'Tarjeta',
};

export const CHANNEL_LABELS: Record<SaleChannel, string> = {
  pos: 'POS',
  tienda: 'Tienda',
};

/** Códigos de descuento de la demo (se pueden crear, editar y borrar desde el panel). */
export const DISCOUNT_CODES: DiscountCode[] = [
  { code: 'LIONSS10', type: 'percent', value: 10, uses: 3, maxUses: 100, active: true },
  { code: 'DROP20', type: 'percent', value: 20, uses: 0, maxUses: 50, expires: '2026-12-31', active: true },
  { code: 'BIENVENIDA50', type: 'fixed', value: 50, uses: 12, active: true },
  { code: 'CIERRE', type: 'percent', value: 15, uses: 20, maxUses: 20, active: false },
];

const isoDaysAgo = (days: number) => new Date(Date.now() - days * 86400000).toISOString();

/** Arma una venta de ejemplo a partir de pares [id de producto, cantidad]. */
const seedSale = (
  id: string,
  days: number,
  channel: SaleChannel,
  payment: PaymentMethod,
  lines: [string, number][],
  discount = 0,
  discountCode?: string,
): Sale => {
  const items: SaleItem[] = lines.map(([productId, qty]) => {
    const product = PRODUCTS.find((item) => item.id === productId) ?? PRODUCTS[0];
    return { productId: product.id, name: product.name, qty, price: product.price, cost: product.cost };
  });
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cost = items.reduce((sum, item) => sum + item.cost * item.qty, 0);
  const total = Math.max(0, subtotal - discount);
  return { id, date: isoDaysAgo(days), channel, payment, items, subtotal, discount, discountCode, total, cost, profit: total - cost };
};

/** Movimientos de ejemplo para que el panel nazca con estadísticas. */
export const SALES: Sale[] = [
  seedSale('v1', 6, 'pos', 'efectivo', [['p1', 1], ['p4', 1]]),
  seedSale('v2', 5, 'tienda', 'transferencia', [['p5', 1], ['p2', 1]], 77, 'LIONSS10'),
  seedSale('v3', 4, 'pos', 'qr', [['p6', 1], ['p3', 2]]),
  seedSale('v4', 3, 'pos', 'efectivo', [['p5', 2], ['p4', 1]]),
  seedSale('v5', 2, 'tienda', 'transferencia', [['p1', 1], ['p2', 1]]),
  seedSale('v6', 1, 'pos', 'qr', [['p7', 1], ['p3', 1], ['p4', 2]], 100, 'BIENVENIDA50'),
  seedSale('v7', 0, 'pos', 'efectivo', [['p6', 1], ['p5', 1]]),
];
