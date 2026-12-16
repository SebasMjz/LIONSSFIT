import type { DiscountCode } from '../data/catalog';

/**
 * Reglas de descuento compartidas por el POS de la panel y la tienda pública.
 * Un código sirve si está activo, no venció y le quedan usos.
 */

export interface DiscountOk {
  ok: true;
  code: DiscountCode;
  /** Descuento en Bs (redondeado a 2 decimales, nunca mayor al subtotal). */
  amount: number;
  /** Etiqueta para mostrar: "10%" o "Bs 50". */
  label: string;
}

export interface DiscountFail {
  ok: false;
  /** Mensaje en español, listo para mostrar al usuario. */
  error: string;
}

export type DiscountResult = DiscountOk | DiscountFail;

/** Hoy en formato YYYY-MM-DD (para comparar con `expires`). */
const today = () => new Date().toISOString().slice(0, 10);

/** Valida un código contra la lista y calcula el descuento para un subtotal. */
export function applyDiscount(codes: DiscountCode[], rawCode: string, subtotal: number, hasOffers = false): DiscountResult {
  const wanted = rawCode.trim().toUpperCase();
  if (!wanted) return { ok: false, error: 'Escribí un código de descuento.' };

  const found = codes.find((item) => item.code.toUpperCase() === wanted);
  if (!found) return { ok: false, error: 'Ese código no existe.' };
  if (!found.active) return { ok: false, error: 'Ese código está desactivado.' };
  if (hasOffers && !found.allowOffers) return { ok: false, error: 'Este código no se combina con productos en oferta.' };
  if (found.expires && today() > found.expires) return { ok: false, error: 'Ese código venció.' };
  if (typeof found.maxUses === 'number' && found.uses >= found.maxUses) {
    return { ok: false, error: 'Ese código ya se agotó.' };
  }

  const raw = found.type === 'percent' ? (subtotal * found.value) / 100 : found.value;
  const amount = Math.max(0, Math.min(subtotal, Math.round(raw * 100) / 100));
  const label = found.type === 'percent' ? `${found.value}%` : `Bs ${found.value}`;

  return { ok: true, code: found, amount, label };
}

/** Texto corto para listar un código: "10% o Bs 50". */
export function discountLabel(code: DiscountCode): string {
  return code.type === 'percent' ? `${code.value}%` : `Bs ${code.value}`;
}
