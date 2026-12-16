import type { Product, SaleItem, StockLot } from '../data/catalog';

export const roundMoney = (value: number) => Math.round(value * 100) / 100;

export function priced(product: Product): Product {
  if (!product.offer) return product;
  const { type, value } = product.offer;
  const discount = type === 'percent' ? product.price * value / 100 : value;
  const price = roundMoney(Math.max(0, product.price - discount));
  return { ...product, basePrice: product.price, price, oldPrice: product.price,
    tag: type === 'percent' ? `-${value}%` : `-Bs ${value}` };
}

export function initialLots(products: Product[]): StockLot[] {
  return products.filter((product) => product.stock > 0).map((product) => ({
    id: `inicial-${product.id}`, productId: product.id, remaining: product.stock,
    cost: product.cost, date: '2020-01-01T00:00:00.000Z',
  }));
}

export function consume(lots: StockLot[], productId: string, qty: number): NonNullable<SaleItem['allocations']> {
  let left = qty;
  const allocations: NonNullable<SaleItem['allocations']> = [];
  for (const lot of lots) {
    if (lot.productId !== productId || lot.remaining <= 0) continue;
    const taken = Math.min(left, lot.remaining);
    lot.remaining -= taken;
    allocations.push({ lotId: lot.id, qty: taken, cost: lot.cost });
    left -= taken;
    if (!left) break;
  }
  if (left) throw new Error('No hay unidades suficientes en los lotes del producto.');
  return allocations;
}

export function restore(lots: StockLot[], productId: string, allocations: SaleItem['allocations'], qty: number, cost: number) {
  if (!allocations?.length) {
    const legacy = lots.find((lot) => lot.id === `inicial-${productId}`);
    if (legacy) legacy.remaining += qty;
    else lots.unshift({ id: `inicial-${productId}`, productId, remaining: qty, cost, date: '2020-01-01T00:00:00.000Z' });
    return;
  }
  for (const allocation of allocations) {
    const lot = lots.find((entry) => entry.id === allocation.lotId);
    if (lot) lot.remaining += allocation.qty;
    else lots.push({ id: allocation.lotId, productId, remaining: allocation.qty, cost: allocation.cost, date: '2020-01-01T00:00:00.000Z' });
  }
}

/** Extrae unidades consecutivas de la reserva de una consignación, sin tocar los lotes. */
export function allocationSlice(allocations: NonNullable<SaleItem['allocations']>, start: number, qty: number): NonNullable<SaleItem['allocations']> {
  let offset = start;
  let remaining = qty;
  const result: NonNullable<SaleItem['allocations']> = [];
  for (const lot of allocations) {
    const available = Math.max(0, lot.qty - offset);
    const taken = Math.min(remaining, available);
    if (taken) result.push({ lotId: lot.lotId, cost: lot.cost, qty: taken });
    remaining -= taken;
    offset = Math.max(0, offset - lot.qty);
    if (!remaining) break;
  }
  if (remaining) throw new Error('La reserva de lotes no alcanza para esta operación.');
  return result;
}
