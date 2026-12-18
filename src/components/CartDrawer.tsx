import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Ticket, Trash2, X } from 'lucide-react';
import { formatBs, type PaymentMethod } from '../data/catalog';
import { applyDiscount } from '../lib/discounts';
import { useCatalog } from '../state/CatalogContext';
import type { CartItem } from '../hooks/useCart';

/** Renglón del resumen que viaja al checkout (y que después se registra como venta). */
export interface CheckoutSummaryItem {
  productId: string;
  name: string;
  qty: number;
  price: number;
  cost: number;
}

/** Resumen completo del carrito al confirmar la compra. */
export interface CheckoutSummary {
  items: CheckoutSummaryItem[];
  subtotal: number;
  discount: number;
  discountCode?: string;
  total: number;
  payment: PaymentMethod;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onCheckout: (summary: CheckoutSummary) => void;
  error?: string;
}

export default function CartDrawer({ open, items, onClose, onUpdateQty, onRemove, onCheckout, error: checkoutError }: CartDrawerProps) {
  const { products, discountCodes } = useCatalog();
  const [rawCode, setRawCode] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [payment, setPayment] = useState<'qr' | 'tarjeta'>('qr');

  // Si el precio cambió en el panel, el carrito usa siempre el precio vivo.
  const currentItems = items.map((item) => ({
    ...item,
    price: products.find((product) => product.id === item.id)?.price ?? item.price,
  }));
  const subtotal = currentItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  // el stock real vive en el catálogo: el item del carrito puede haber quedado viejo
  const stockOf = (id: string) => products.find((product) => product.id === id)?.stock ?? 0;

  // el código se recalcula contra el subtotal vivo (si dejó de servir, el descuento se cae)
  const hasOffers = currentItems.some((item) => Boolean(products.find((product) => product.id === item.id)?.offer));
  const discountResult = appliedCode ? applyDiscount(discountCodes, appliedCode, subtotal, hasOffers) : null;
  const discount = discountResult && discountResult.ok ? discountResult : null;
  const discountAmount = discount ? discount.amount : 0;
  const total = Math.max(0, subtotal - discountAmount);

  // no se puede vender de más: nada del carrito puede superar el stock actual
  const overStock = items.some((item) => item.qty > stockOf(item.id));

  // el código se limpia al cerrar el carrito o al vaciarlo
  useEffect(() => {
    if (open && items.length > 0) return;
    setRawCode('');
    setAppliedCode(null);
    setError('');
  }, [open, items.length]);

  if (!open) return null;

  const applyCode = () => {
    const result = applyDiscount(discountCodes, rawCode, subtotal, hasOffers);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    setAppliedCode(result.code.code);
    setRawCode(result.code.code);
  };

  const removeDiscount = () => {
    setAppliedCode(null);
    setError('');
  };

  const handleCheckout = () => {
    if (overStock || items.length === 0) return;
    onCheckout({
      items: currentItems.map((item) => {
        const product = products.find((entry) => entry.id === item.id);
        return { productId: item.id, name: item.name, qty: item.qty, price: item.price, cost: product ? product.cost : 0 };
      }),
      subtotal,
      discount: discountAmount,
      discountCode: discount ? discount.code.code : undefined,
      total,
      payment,
    });
  };

  return (
    <div className="fixed inset-0 z-[70]">
      <button className="absolute inset-0 bg-black/60" onClick={onClose} aria-label="Cerrar carrito" />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white text-black shadow-2xl animate-slideInRight">
        <div className="flex items-center justify-between border-b border-black/10 p-5">
          <h3 className="flex items-center gap-2 font-display text-lg">
            <ShoppingBag className="h-5 w-5" /> TU CARRITO
          </h3>
          <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 transition hover:bg-black hover:text-white" aria-label="Cerrar carrito">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-14 w-14 text-black/20" />
              <p className="mt-4 font-semibold text-black/60">Tu carrito está vacío</p>
              <button onClick={onClose} className="mt-6 bg-black px-6 py-3 font-display text-sm text-white transition hover:bg-black/75">VER PRENDAS</button>
            </div>
          ) : (
            <ul className="space-y-4">
              {currentItems.map((item) => {
                const stock = stockOf(item.id);
                const soldOut = stock <= 0;
                const atLimit = item.qty >= stock;
                return (
                  <li key={item.id} className="flex gap-3 border-b border-black/10 pb-4">
                    <img src={item.image} alt={item.name} className="h-24 w-20 object-cover grayscale" />
                    <div className="flex flex-1 flex-col">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-black/45">{item.drop}</p>
                      <h4 className="truncate text-sm font-semibold">{item.name}</h4>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold">{formatBs(item.price)}</p>
                        {soldOut ? (
                           <span className="bg-black px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-white">Agotado</span>
                        ) : stock <= 3 ? (
                           <span className="border border-black/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-black/70">Últimas {stock}</span>
                        ) : null}
                      </div>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center border border-black/15">
                          <button
                            onClick={() => onUpdateQty(item.id, -1)}
                            className="flex h-8 w-8 items-center justify-center hover:bg-black/5"
                            aria-label="Quitar uno"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-bold tabular-nums">{item.qty}</span>
                          <button
                            onClick={() => onUpdateQty(item.id, 1)}
                            disabled={soldOut || atLimit}
                            className={`flex h-8 w-8 items-center justify-center ${soldOut || atLimit ? 'cursor-not-allowed text-black/25' : 'hover:bg-black/5'}`}
                            aria-label="Agregar uno"
                            aria-disabled={soldOut || atLimit}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button onClick={() => onRemove(item.id)} className="text-black/40 transition hover:text-black" aria-label="Eliminar del carrito">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-black/10 p-5">
            <div className="flex items-center justify-between text-sm text-black/55">
              <span>Subtotal</span>
              <span>{formatBs(subtotal)}</span>
            </div>

            {discount && (
               <div className="mt-1 flex items-center justify-between text-sm font-semibold text-black">
                <span className="flex items-center gap-1.5">
                  <Ticket className="h-3.5 w-3.5" /> Descuento ({discount.code.code})
                </span>
                <span className="flex items-center gap-2">
                  − {formatBs(discount.amount)}
                  <button onClick={removeDiscount} className="flex h-5 w-5 items-center justify-center rounded-full border border-black/10 text-black/45 transition hover:bg-black hover:text-white" aria-label="Quitar descuento">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              </div>
            )}
            {appliedCode && discountResult && !discountResult.ok && (
               <p role="alert" className="mt-2 border-l-2 border-black bg-black/5 p-2 text-xs font-semibold text-black">
                {discountResult.error} Quitá el código o ingresá otro.
              </p>
            )}

            <div className="mt-1 flex items-center justify-between text-sm text-black/55">
              <span>Envío</span>
              <span>Se calcula al pedir</span>
            </div>

            {/* código de descuento */}
            <div className="mt-4 border-t border-dashed border-black/15 pt-4">
              <label htmlFor="lz-discount" className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">
                Código de descuento
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="lz-discount"
                  value={rawCode}
                  onChange={(event) => {
                    setRawCode(event.target.value);
                    if (error) setError('');
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') applyCode();
                  }}
                   placeholder="Ej: LIONSS10"
                  autoComplete="off"
                  className="h-11 min-w-0 flex-1 border border-black/15 px-3 text-sm font-semibold uppercase outline-none transition focus:border-black"
                />
                <button
                  onClick={applyCode}
                  className="h-11 shrink-0 border border-black px-4 text-[11px] font-bold uppercase tracking-[0.14em] transition hover:bg-black hover:text-white"
                >
                  Aplicar
                </button>
              </div>
               {error && <p className="mt-2 border-l-2 border-black bg-black/5 p-2 text-xs font-semibold text-black">{error}</p>}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-3">
              <span className="font-display">TOTAL</span>
              <span className="font-display text-2xl">{formatBs(total)}</span>
            </div>
            <fieldset className="mt-3">
              <legend className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/50">Pago simulado</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(['qr', 'tarjeta'] as const).map((method) => (
                  <button key={method} type="button" onClick={() => setPayment(method)} aria-pressed={payment === method}
                     className={`h-10 border text-xs font-bold uppercase ${payment === method ? 'border-black bg-black text-white' : 'border-black/15 bg-white text-black/55'}`}>
                    {method === 'qr' ? 'QR' : 'Tarjeta'}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-black/45">Demo: no se realiza ningún cargo real.</p>
            </fieldset>

            {checkoutError && (
               <p role="alert" className="mt-3 border-l-2 border-black bg-black/5 p-2.5 text-xs font-semibold text-black">{checkoutError}</p>
            )}
            {overStock && (
               <p className="mt-3 border-l-2 border-black bg-black/5 p-2.5 text-xs font-semibold text-black">
                Hay prendas en el carrito por encima del stock disponible. Ajustá las cantidades para continuar.
              </p>
            )}

            <button
              onClick={handleCheckout}
              disabled={overStock}
              className={`mt-5 w-full py-4 font-display transition ${
                overStock ? 'cursor-not-allowed bg-black/30 text-white' : 'bg-black text-white hover:bg-black/75'
              }`}
            >
              FINALIZAR COMPRA
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
