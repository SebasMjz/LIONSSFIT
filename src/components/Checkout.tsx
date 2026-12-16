import { formatBs } from '../data/catalog';
import type { CheckoutSummary } from './CartDrawer';

interface CheckoutProps {
  total: number;
  pointsEarned: number;
  /** Si viene, es la confirmación de un pedido de la tienda: se registra la venta. */
  summary?: CheckoutSummary;
  onDone: () => void;
}

export default function Checkout({ total, pointsEarned, summary, onDone }: CheckoutProps) {
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4" onClick={onDone}>
      <div className="w-full max-w-md bg-white p-8 text-center text-black shadow-2xl animate-riseIn" onClick={(event) => event.stopPropagation()}>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-black text-white">
          <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="mt-6 font-display text-2xl">PEDIDO CONFIRMADO</h3>
        {summary && <p className="mt-2 text-xs font-bold uppercase tracking-widest text-black/50">Pago simulado por {summary.payment === 'tarjeta' ? 'tarjeta' : 'QR'} · pedido enviado al tablero</p>}
        <p className="mt-2 text-black/60">
          Compra simulada de <span className="font-bold text-black">Bs {total.toLocaleString('es-BO', { minimumFractionDigits: 2 })}</span>. Tu pedido quedaría registrado para entrega en Bolivia.
        </p>

        {summary && summary.items.length > 0 && (
          <div className="mt-5 border border-black/10 bg-[#f6f6f4] p-4 text-left">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-black/45">Resumen</p>
            <div className="space-y-1 text-sm text-black/60">
              <div className="flex justify-between gap-3">
                <span>Subtotal ({summary.items.reduce((sum, item) => sum + item.qty, 0)} prendas)</span>
                <span>{formatBs(summary.subtotal)}</span>
              </div>
              {summary.discount > 0 && (
                <div className="flex justify-between gap-3 font-semibold text-emerald-600">
                  <span>Descuento{summary.discountCode ? ` (${summary.discountCode})` : ''}</span>
                  <span>− {formatBs(summary.discount)}</span>
                </div>
              )}
              <div className="flex justify-between gap-3 border-t border-black/10 pt-1.5 font-bold text-black">
                <span>Total</span>
                <span>{formatBs(summary.total)}</span>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 border border-black/10 bg-[#f6f6f4] p-4">
          <p className="text-xs uppercase tracking-widest text-black/45">Puntos acumulados</p>
          <p className="font-display text-3xl">+{pointsEarned.toLocaleString('es-BO')} pts</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-black/40">Sobre el total con descuento</p>
        </div>

        <button onClick={onDone} className="mt-6 w-full bg-black py-3.5 font-display text-white transition hover:bg-black/75">
          SEGUIR COMPRANDO
        </button>
      </div>
    </div>
  );
}
