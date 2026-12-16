import type { GarmentId } from './garments';

export type Gender = 'hombre' | 'mujer';
export type Brand =
  | 'YoungLA'
  | 'Breathe Divinity'
  | 'Civil Regime'
  | 'Gymshark'
  | 'Darc Sport'
  | 'Controlled Insanity'
  | 'Dfyne';
export type Category = 'hoodies' | 'camisetas' | 'leggings' | 'shorts' | 'sudaderas' | 'tanques' | 'accesorios';

export interface Product {
  id: string;
  name: string;
  brand: Brand;
  drop: string;
  gender: Gender;
  category: Category;
  price: number; // Bs — precio de venta
  /** Precio de compra (costo para Leozma): de acá sale la ganancia. */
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

export interface SurpriseBox {
  id: string;
  name: string;
  tier: 'basica' | 'pro' | 'elite';
  price: number;
  value: number;
  pieces: string;
  image: string;
  perks: string[];
  featured?: boolean;
}

export interface PointsCard {
  id: string;
  name: string;
  price: number;
  points: number;
  bonus: string;
  gradient: string;
  featured?: boolean;
  perks: string[];
}

export const DROPS = ['Drop 04: Volt Season', 'Drop 03: Iron Mind', 'Drop 02: Street Lift', 'Legacy Sale'] as const;

/** URL de foto de Pexels (todas verificadas). */
const px = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&h=900&w=700`;

/** Foto principal + fotos extra de la galería. */
const shots = (main: number, extras: number[]) => ({
  image: px(main),
  images: [px(main), ...extras.map(px)],
});

const RAW_LIST: ProductInput[] = [
  { id: 'p1', name: 'Hoodie Apex Oversized', brand: 'Gymshark', drop: 'Drop 04: Volt Season', gender: 'hombre', category: 'hoodies', price: 689, oldPrice: 850, ...shots(16265819, [841130, 1488463]), model3d: 'hoodie', tag: 'Nuevo' },
  { id: 'p2', name: 'Hoodie Shadow Training', brand: 'Gymshark', drop: 'Drop 03: Iron Mind', gender: 'hombre', category: 'hoodies', price: 620, ...shots(17883716, [949129, 703016]), model3d: 'hoodie' },
  { id: 'p3', name: 'Tanque Power Cut', brand: 'Gymshark', drop: 'Drop 04: Volt Season', gender: 'hombre', category: 'tanques', price: 340, ...shots(16265818, [841130, 949129]), model3d: 'tank', tag: 'Top ventas' },
  { id: 'p4', name: 'Camiseta Motion Seamless', brand: 'Gymshark', drop: 'Drop 03: Iron Mind', gender: 'hombre', category: 'camisetas', price: 295, ...shots(16996373, [1552106, 2803158]), model3d: 'camiseta' },
  { id: 'p5', name: 'Camiseta Grit B&W', brand: 'Gymshark', drop: 'Legacy Sale', gender: 'hombre', category: 'camisetas', price: 230, oldPrice: 310, ...shots(19791813, [136404, 3764014]), tag: '-25%' },
  { id: 'p6', name: 'Hoodie Focus Barbell', brand: 'Gymshark', drop: 'Drop 02: Street Lift', gender: 'hombre', category: 'hoodies', price: 575, ...shots(16976089, [4793228, 7679720]) },
  { id: 'p7', name: 'Hoodie Street Sleeveless', brand: 'Gymshark', drop: 'Drop 02: Street Lift', gender: 'hombre', category: 'hoodies', price: 540, ...shots(31097315, [414029, 1954524]) },
  { id: 'p8', name: 'Camiseta Base Motion', brand: 'Gymshark', drop: 'Legacy Sale', gender: 'hombre', category: 'camisetas', price: 250, ...shots(13104546, [3838389, 2261477]) },

  { id: 'p9', name: 'Leggings Vital Seamless', brand: 'Dfyne', drop: 'Drop 04: Volt Season', gender: 'mujer', category: 'leggings', price: 460, ...shots(16701769, [3757376, 4662349]), model3d: 'leggings', tag: 'Nuevo' },
  { id: 'p10', name: 'Set Training Sculpt', brand: 'Dfyne', drop: 'Drop 03: Iron Mind', gender: 'mujer', category: 'leggings', price: 720, oldPrice: 890, ...shots(14085371, [3768916, 4056723]), tag: '-19%' },
  { id: 'p11', name: 'Leggings Flex Press', brand: 'Dfyne', drop: 'Drop 03: Iron Mind', gender: 'mujer', category: 'leggings', price: 480, ...shots(37570727, [6454069, 7991662]), model3d: 'leggings' },
  { id: 'p12', name: 'Conjunto Velocity Trainer', brand: 'Dfyne', drop: 'Drop 02: Street Lift', gender: 'mujer', category: 'sudaderas', price: 640, ...shots(4842737, [8436587, 863977]), tag: 'Top ventas' },
  { id: 'p13', name: 'Leggings Stretch Blue', brand: 'Dfyne', drop: 'Legacy Sale', gender: 'mujer', category: 'leggings', price: 380, oldPrice: 470, ...shots(5262958, [1552242, 3775566]) },
  { id: 'p14', name: 'Set Outdoor Active', brand: 'Dfyne', drop: 'Drop 02: Street Lift', gender: 'mujer', category: 'sudaderas', price: 590, ...shots(8455867, [3764014, 2827400]) },
  { id: 'p15', name: 'Leggings Sculpt Pink', brand: 'Dfyne', drop: 'Drop 04: Volt Season', gender: 'mujer', category: 'leggings', price: 450, ...shots(4842725, [4662349, 7679720]), tag: 'Nuevo' },
  { id: 'p16', name: 'Set Mobility Flow', brand: 'Dfyne', drop: 'Drop 03: Iron Mind', gender: 'mujer', category: 'leggings', price: 610, ...shots(6740088, [4056723, 6456300]) },

  { id: 'p17', name: 'Hoodie Oversized Streetline', brand: 'YoungLA', drop: 'Drop 02: Street Lift', gender: 'hombre', category: 'hoodies', price: 720, ...shots(20596907, [1552106, 1954524]), model3d: 'hoodie', tag: 'Nuevo' },
  { id: 'p18', name: 'Camiseta Graphic LA', brand: 'YoungLA', drop: 'Drop 03: Iron Mind', gender: 'hombre', category: 'camisetas', price: 310, ...shots(32430590, [7187872, 414029]), model3d: 'camiseta' },
  { id: 'p19', name: 'Hoodie Oversize Divine', brand: 'Breathe Divinity', drop: 'Drop 04: Volt Season', gender: 'hombre', category: 'hoodies', price: 640, ...shots(29463935, [5327465, 1092878]), tag: 'Nuevo' },
  { id: 'p20', name: 'Sudadera Calle Mono', brand: 'Breathe Divinity', drop: 'Drop 02: Street Lift', gender: 'hombre', category: 'sudaderas', price: 590, ...shots(4118956, [1488463, 703016]) },
  { id: 'p21', name: 'Hoodie Civil Black', brand: 'Civil Regime', drop: 'Drop 03: Iron Mind', gender: 'hombre', category: 'hoodies', price: 690, ...shots(8320150, [3838389, 1476185]), model3d: 'hoodie' },
  { id: 'p22', name: 'Hoodie Graffiti Regime', brand: 'Civil Regime', drop: 'Drop 04: Volt Season', gender: 'hombre', category: 'hoodies', price: 710, ...shots(20596908, [2827400, 7187872]), tag: 'Top ventas' },
  { id: 'p23', name: 'Hoodie Edge Gray', brand: 'Darc Sport', drop: 'Drop 02: Street Lift', gender: 'hombre', category: 'hoodies', price: 655, ...shots(14888314, [2261477, 841130]) },
  { id: 'p24', name: 'Hoodie Darc Shadow', brand: 'Darc Sport', drop: 'Legacy Sale', gender: 'hombre', category: 'hoodies', price: 545, oldPrice: 675, ...shots(34582212, [1954524, 4793228]), tag: '-19%' },
  { id: 'p25', name: 'Tanque Insanity Raw', brand: 'Controlled Insanity', drop: 'Drop 03: Iron Mind', gender: 'hombre', category: 'tanques', price: 280, ...shots(19791126, [5327465, 4793228]), model3d: 'tank', tag: 'Nuevo' },
  { id: 'p26', name: 'Hoodie Power Session', brand: 'Controlled Insanity', drop: 'Drop 04: Volt Season', gender: 'hombre', category: 'hoodies', price: 610, ...shots(19790236, [703016, 5327465]) },
  { id: 'p27', name: 'Hoodie Dfyne Flow', brand: 'Dfyne', drop: 'Legacy Sale', gender: 'mujer', category: 'sudaderas', price: 520, oldPrice: 640, ...shots(9789598, [1488463, 3757376]), tag: '-18%' },
];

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

const RAW_PRODUCTS: ProductInput[] = RAW_LIST;

export const PRODUCTS: Product[] = RAW_PRODUCTS.map(withInventory);

export const SURPRISE_BOXES: SurpriseBox[] = [
  {
    id: 'b1', name: 'Caja Sorpresa Básica', tier: 'basica', price: 390, value: 650, pieces: '2 prendas', perks: ['2 prendas Gymshark originales', 'Mínimo 1 prenda de drop activo', 'Sticker pack Leozma'],
    image: 'https://images.pexels.com/photos/33773995/pexels-photo-33773995.jpeg?auto=compress&cs=tinysrgb&h=900&w=700',
  },
  {
    id: 'b2', name: 'Caja Sorpresa Pro', tier: 'pro', price: 690, value: 1200, pieces: '3-4 prendas', perks: ['3 a 4 prendas Gymshark originales', 'Chance de pieza edición limitada', 'Sticker pack + pulsera Leozma'],
    image: 'https://images.pexels.com/photos/7984849/pexels-photo-7984849.jpeg?auto=compress&cs=tinysrgb&h=900&w=700', featured: true,
  },
  {
    id: 'b3', name: 'Caja Sorpresa Élite', tier: 'elite', price: 1150, value: 2100, pieces: '5-6 prendas', perks: ['5 a 6 prendas Gymshark originales', 'Garantizada del drop más reciente', 'Kit completo Leozma +Envío gratis'],
    image: 'https://images.pexels.com/photos/6631417/pexels-photo-6631417.jpeg?auto=compress&cs=tinysrgb&h=900&w=700',
  },
];

export const POINTS_CARDS: PointsCard[] = [
  {
    id: 'c1', name: 'Tarjeta Volt', price: 150, points: 1500, bonus: 'Sin bonus', gradient: 'from-zinc-300 to-zinc-700', perks: ['1.500 puntos al activar', '1 punto por cada Bs 1', 'Vigencia 6 meses'],
  },
  {
    id: 'c2', name: 'Tarjeta Iron', price: 300, points: 3400, bonus: '+13% bonus', gradient: 'from-zinc-700 to-black', featured: true, perks: ['3.400 puntos al activar', '1 punto por cada Bs 1', 'Vigencia 12 meses', 'Acceso a preventas 24h antes'],
  },
  {
    id: 'c3', name: 'Tarjeta Beast', price: 550, points: 6600, bonus: '+20% bonus', gradient: 'from-zinc-500 via-black to-black', perks: ['6.600 puntos al activar', '1.5 puntos por cada Bs 1', 'Vigencia 18 meses', 'Preventas + envío gratis todo el año'],
  },
];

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
  { code: 'LEOZMA10', type: 'percent', value: 10, uses: 3, maxUses: 100, active: true },
  { code: 'VOLT20', type: 'percent', value: 20, uses: 0, maxUses: 50, expires: '2026-12-31', active: true },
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
  seedSale('v2', 5, 'tienda', 'transferencia', [['p9', 1], ['p18', 1]], 77, 'LEOZMA10'),
  seedSale('v3', 4, 'pos', 'qr', [['p10', 1], ['p3', 2]]),
  seedSale('v4', 3, 'pos', 'efectivo', [['p5', 2], ['p8', 1]]),
  seedSale('v5', 2, 'tienda', 'transferencia', [['p17', 1], ['p21', 1]]),
  seedSale('v6', 1, 'pos', 'qr', [['p22', 1], ['p25', 1], ['p4', 2]], 100, 'BIENVENIDA50'),
  seedSale('v7', 0, 'pos', 'efectivo', [['p12', 1], ['p9', 1]]),
];
