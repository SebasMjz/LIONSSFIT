import { useMemo, useState } from 'react';
import { Banknote, CheckCircle2, Landmark, Minus, Plus, QrCode, Search, Trash2, X } from 'lucide-react';
import { PAYMENT_LABELS, formatBs, type Category, type PaymentMethod, type Product, type Sale } from '../../data/catalog';
import { useCatalog } from '../../state/CatalogContext';
import { applyDiscount } from '../../lib/discounts';
import { Chip, Confirm, btnGhost, btnPrimary, cardCls, fieldCls, labelCls, useToast } from './ui';

/** Categorías del buscador (los shorts quedan solo en "Todos"). */
const CATEGORIES: { id: Category | 'todos'; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'hoodies', label: 'Hoodies' },
  { id: 'camisetas', label: 'Camisetas' },
  { id: 'leggings', label: 'Leggings' },
  { id: 'sudaderas', label: 'Sudaderas' },
  { id: 'tanques', label: 'Tanques' },
  { id: 'accesorios', label: 'Accesorios' },
];

const PAYMENTS: { id: PaymentMethod; label: string; icon: typeof Banknote }[] = [
  { id: 'efectivo', label: 'Efectivo', icon: Banknote },
  { id: 'qr', label: 'QR', icon: QrCode },
  { id: 'transferencia', label: 'Transferencia', icon: Landmark },
];

interface TicketLine {
  productId: string;
  /** Nombre al momento de agregarlo (fallback si después se borra la prenda). */
  name: string;
  qty: number;
  /** Precio unitario cobrado (se puede ajustar antes de cobrar). */
  price: number;
}

/** Chip de stock: verde >3, ámbar 1-3, rojo si no queda nada. */
const stockChip = (stock: number) =>
  stock === 0 ? 'bg-red-50 text-red-500' : stock <= 3 ? 'bg-[#B8755A]/15 text-[#8A4F3B]' : 'bg-[#8E9A81]/20 text-[#55624A]';

const stockLabel = (stock: number) => (stock === 0 ? 'Agotado' : `${stock} u.`);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Punto de venta: elegir prendas, armar el ticket y cobrar. */
export default function PosPanel({ onBack }: { onBack: () => void }) {
  const { products, discountCodes, registerSale } = useCatalog();
  const { notify, node } = useToast();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'todos'>('todos');
  const [ticket, setTicket] = useState<TicketLine[]>([]);
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');
  const [applied, setApplied] = useState<string | null>(null);
  const [manual, setManual] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('efectivo');
  const [recibido, setRecibido] = useState('');
  const [done, setDone] = useState<Sale | null>(null);
  const [mobileTicket, setMobileTicket] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);

  const productMap = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);

  const needle = query.trim().toLowerCase();
  const visible = products.filter((product) => {
    if (category !== 'todos' && product.category !== category) return false;
    if (needle && !`${product.name} ${product.brand}`.toLowerCase().includes(needle)) return false;
    return true;
  });

  const subtotal = ticket.reduce((sum, line) => sum + line.price * line.qty, 0);
  const hasOffers = ticket.some((line) => Boolean(productMap.get(line.productId)?.offer));

  // El código manda; si no hay, se usa el descuento manual. Nunca supera el subtotal.
  const currentCode = applied ? applyDiscount(discountCodes, applied, subtotal, hasOffers) : null;
  const validCode = currentCode?.ok ? currentCode : null;
  const codeAmount = validCode?.amount ?? 0;

  const manualAmount = Math.max(0, Math.min(subtotal, Number(manual) || 0));
  const discount = applied ? codeAmount : manualAmount;
  const total = Math.max(0, subtotal - discount);

  const recibidoNum = Number(recibido) || 0;
  const falta = payment === 'efectivo' ? Math.max(0, total - recibidoNum) : 0;
  const stockOk = ticket.every((line) => {
    const product = productMap.get(line.productId);
    return Boolean(product && line.qty <= product.stock);
  });
  const canCharge = ticket.length > 0 && stockOk && falta === 0 && (!applied || Boolean(validCode));

  const addToTicket = (product: Product) => {
    if (product.stock === 0) {
      notify('Sin stock');
      return;
    }
    const existing = ticket.find((line) => line.productId === product.id);
    if (existing && existing.qty >= product.stock) {
      notify(`Solo hay ${product.stock} unidades`);
      return;
    }
    setTicket((prev) =>
      prev.some((line) => line.productId === product.id)
        ? prev.map((line) => (line.productId === product.id ? { ...line, qty: line.qty + 1 } : line))
        : [...prev, { productId: product.id, name: product.name, qty: 1, price: product.price }],
    );
  };

  const changeQty = (productId: string, delta: number) => {
    const line = ticket.find((item) => item.productId === productId);
    if (!line) return;
    const stock = productMap.get(productId)?.stock ?? Number.MAX_SAFE_INTEGER;
    const next = line.qty + delta;
    if (next > stock) {
      notify(`Solo hay ${stock} unidades`);
      return;
    }
    if (next < 1) return;
    setTicket((prev) => prev.map((item) => (item.productId === productId ? { ...item, qty: next } : item)));
  };

  const setLinePrice = (productId: string, raw: string) => {
    const value = Number(raw);
    setTicket((prev) =>
      prev.map((line) =>
        line.productId === productId ? { ...line, price: Number.isFinite(value) && value >= 0 ? value : 0 } : line,
      ),
    );
  };

  const removeLine = (productId: string) => setTicket((prev) => prev.filter((line) => line.productId !== productId));

  const applyCode = () => {
    const result = applyDiscount(discountCodes, codeInput, subtotal, hasOffers);
    if (!result.ok) {
      setCodeError(result.error);
      return;
    }
    setCodeError('');
    setApplied(result.code.code);
  };

  const removeCode = () => {
    setApplied(null);
    setCodeInput('');
    setCodeError('');
  };

  const charge = () => {
    if (!canCharge) return;
    // El stock puede haber cambiado desde que se armó el ticket.
    for (const line of ticket) {
      const product = productMap.get(line.productId);
      if (product && line.qty > product.stock) {
        notify(`Solo hay ${product.stock} unidades de ${product.name}`);
        return;
      }
    }

    const items = ticket.map((line) => {
      const product = productMap.get(line.productId);
      return {
        productId: line.productId,
        name: product?.name ?? line.name,
        qty: line.qty,
        price: line.price,
        cost: product?.cost ?? 0,
      };
    });

    try {
      const sale = registerSale({
        channel: 'pos',
        payment,
        items,
        discount: discount > 0 ? discount : undefined,
        discountCode: validCode?.code.code,
      });
      notify('Venta registrada');
      setDone(sale);
    } catch (error) {
      notify(error instanceof Error ? error.message : 'No se pudo registrar la venta.');
    }
  };

  const newSale = () => {
    setTicket([]);
    setApplied(null);
    setCodeInput('');
    setCodeError('');
    setManual('');
    setRecibido('');
    setPayment('efectivo');
    setDone(null);
    setMobileTicket(false);
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-3">
        <div className="flex items-baseline gap-3">
          <h1 className="font-display text-xl leading-none sm:text-2xl">PUNTO DE VENTA</h1>
          <span className="hidden text-xs text-black/45 sm:inline">Elegí productos y cobrá</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-black/45 sm:inline">{products.length} productos</span>
          <button type="button" onClick={() => {
            if (ticket.length && !done) setDiscardOpen(true);
            else onBack();
          }} className={btnGhost}>Volver a ventas</button>
        </div>
      </div>

      {done ? (
        <div className="flex justify-center py-4">
          <div className={`${cardCls} w-full max-w-md p-8 text-center`}>
            <span className="mx-auto flex h-14 w-14 items-center justify-center bg-[#8E9A81]/20">
              <CheckCircle2 className="h-7 w-7 text-[#55624A]" />
            </span>
            <h2 className="mt-5 font-display text-3xl leading-none text-black">VENTA REGISTRADA</h2>
            <p className="mt-3 text-sm text-black/50">
              ID {done.id} · {PAYMENT_LABELS[done.payment]}
            </p>

            <dl className="mt-6 divide-y divide-black/10 border-t border-black/10 text-left text-sm">
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-black/50">Fecha</dt>
                <dd className="font-medium text-black">{formatDate(done.date)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-black/50">Total</dt>
                <dd className="font-display text-xl text-black">{formatBs(done.total)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-black/50">Ganancia</dt>
                <dd className="font-semibold text-[#55624A]">{formatBs(done.profit)}</dd>
              </div>
            </dl>

            <button type="button" onClick={newSale} className={`${btnPrimary} mt-6 w-full`}>
              Nueva venta
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 lg:h-[calc(100dvh-225px)] lg:min-h-[350px] lg:grid-cols-[minmax(0,1fr)_350px] xl:grid-cols-[minmax(0,1fr)_390px]">
          {/* ——— IZQUIERDA: productos ——— */}
          <section className="flex min-h-0 min-w-0 flex-col pb-20 lg:pb-0">
            <div className={`${cardCls} shrink-0 p-3`}>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/35" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar por nombre o marca…"
                  className={`${fieldCls} pl-10`}
                />
              </div>
              <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                {CATEGORIES.map((item) => {
                  const active = category === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCategory(item.id)}
                      className={`shrink-0 border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
                        active
                           ? 'border-black bg-black/5 text-black shadow-[inset_0_-3px_0_#20364A]'
                          : 'border-black/10 bg-white text-black/50 hover:border-black/40 hover:text-black'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {visible.length > 0 ? (
              <div className="mt-3 grid auto-rows-[230px] grid-cols-2 content-start gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-1 lg:overflow-y-auto lg:pr-1 xl:grid-cols-2">
                {visible.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    aria-disabled={product.stock === 0}
                    onClick={() => addToTicket(product)}
                    className={`flex min-h-0 min-w-0 flex-col overflow-hidden border border-black/10 bg-white text-left transition ${
                      product.stock === 0 ? 'cursor-not-allowed opacity-40' : 'hover:border-black/40'
                    }`}
                  >
                    <div className="relative h-36 w-full shrink-0">
                      <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-cover" />
                       {product.offer && <span className="absolute left-2 top-2 bg-[#20364A] px-2 py-1 text-[10px] font-bold text-white">{product.tag}</span>}
                    </div>
                    <div className="flex min-h-0 flex-1 flex-col p-2">
                      <p className="line-clamp-2 text-sm font-semibold leading-tight text-black" title={product.name}>
                        {product.name}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-black/45">{product.brand}</p>
                      <div className="mt-auto flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-bold text-black">{formatBs(product.price)} {product.offer && <span className="text-[10px] font-normal text-black/40 line-through">{formatBs(product.oldPrice ?? 0)}</span>}</span>
                        <Chip className={stockChip(product.stock)}>{stockLabel(product.stock)}</Chip>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-4 border border-dashed border-black/20 px-6 py-12 text-center">
                <p className="font-display text-lg text-black">SIN RESULTADOS</p>
                <p className="mt-2 text-sm text-black/50">Probá con otro nombre o categoría.</p>
              </div>
            )}
          </section>

          {/* ——— DERECHA: ticket ——— */}
          <aside className={`${cardCls} ${mobileTicket ? 'fixed inset-0 z-[60] flex h-[100dvh]' : 'hidden'} flex-col overflow-y-auto lg:relative lg:inset-auto lg:z-auto lg:flex lg:h-full lg:min-h-0`}>
            <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-black/10 bg-white px-4 py-3.5">
              <div className="flex items-baseline gap-2">
                <h2 className="font-display text-sm uppercase text-black">Ticket actual</h2>
                <span className="text-[11px] text-black/45">
                  {ticket.length} {ticket.length === 1 ? 'renglón' : 'renglones'}
                </span>
              </div>
              <button type="button" onClick={() => setMobileTicket(false)} aria-label="Cerrar ticket" className="ml-auto inline-flex h-9 w-9 items-center justify-center border border-black/10 lg:hidden"><X className="h-4 w-4" /></button>
              {ticket.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTicket([])}
                  className="inline-flex h-8 items-center gap-1.5 border border-black/10 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-black/50 transition hover:border-red-300 hover:text-red-500"
                >
                  <Trash2 className="h-3 w-3" /> Vaciar
                </button>
              )}
            </header>

            {ticket.length === 0 ? (
              <p className="px-4 py-12 text-center text-sm text-black/45">Tocá un producto para agregarlo</p>
            ) : (
              <div className="divide-y divide-black/10">
                {ticket.map((line) => {
                  const product = productMap.get(line.productId);
                  return (
                    <div key={line.productId} className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-black" title={product?.name ?? line.name}>
                          {product?.name ?? line.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeLine(line.productId)}
                          aria-label={`Quitar ${line.name}`}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-black/10 text-black/45 transition hover:border-red-300 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex shrink-0 items-center border border-black/15">
                          <button
                            type="button"
                            onClick={() => changeQty(line.productId, -1)}
                            disabled={line.qty <= 1}
                            aria-label="Restar unidad"
                            className="flex h-8 w-8 items-center justify-center text-black/60 transition hover:bg-black/5 disabled:opacity-30"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-bold text-black">{line.qty}</span>
                          <button
                            type="button"
                            onClick={() => changeQty(line.productId, 1)}
                            aria-label="Sumar unidad"
                            className="flex h-8 w-8 items-center justify-center text-black/60 transition hover:bg-black/5"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <label className="flex h-8 flex-1 items-center gap-1.5 border border-black/15 px-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-black/40">Bs</span>
                          <input
                            type="number"
                            min={0}
                            step="0.5"
                            value={line.price}
                            onChange={(event) => setLinePrice(line.productId, event.target.value)}
                            aria-label="Precio unitario"
                            className="h-8 w-full min-w-0 bg-transparent text-right text-sm text-black outline-none"
                          />
                        </label>

                        <span className="w-24 shrink-0 text-right text-sm font-bold text-black">
                          {formatBs(line.price * line.qty)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* descuento */}
            <div className="border-t border-black/10 p-4">
              <span className={labelCls}>Código de descuento</span>
              <div className="flex gap-2">
                <input
                  value={codeInput}
                  onChange={(event) => setCodeInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') applyCode();
                  }}
                   placeholder="LIONSS10"
                  className={`${fieldCls} uppercase`}
                />
                <button type="button" onClick={applyCode} className={`${btnPrimary} shrink-0`}>
                  Aplicar
                </button>
              </div>
              {codeError && <p className="mt-2 bg-red-50 px-3 py-2 text-xs text-red-500">{codeError}</p>}

              {validCode && (
                <div className="mt-2 flex items-center justify-between gap-2 bg-[#8E9A81]/20 px-3 py-2">
                    <span className="text-xs font-semibold text-[#55624A]">Descuento {validCode.label}</span>
                  <span className="flex items-center gap-2 text-xs font-bold text-[#55624A]">
                    − {formatBs(codeAmount)}
                    <button
                      type="button"
                      onClick={removeCode}
                      aria-label="Quitar descuento"
                      className="inline-flex h-5 w-5 items-center justify-center border border-[#8E9A81]/40 bg-white text-[#55624A] transition hover:border-[#8E9A81]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                </div>
              )}
              {applied && !validCode && currentCode && !currentCode.ok && (
                <p className="mt-2 bg-red-50 px-3 py-2 text-xs text-red-500">{currentCode.error} Quitá el código para continuar.</p>
              )}

              <div className="mt-3">
                <span className={labelCls}>Descuento manual (Bs)</span>
                <input
                  type="number"
                  min={0}
                  value={manual}
                  disabled={Boolean(applied)}
                  onChange={(event) => setManual(event.target.value)}
                  placeholder="0"
                  className={`${fieldCls} disabled:opacity-40`}
                />
              </div>
            </div>

            {/* totales */}
            <div className="space-y-1.5 border-t border-black/10 p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-black/55">Subtotal</span>
                <span className="font-semibold text-black">{formatBs(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-[#55624A]">
                  <span>Descuento {validCode ? validCode.label : 'manual'}</span>
                  <span className="font-semibold">− {formatBs(discount)}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-black/10 pt-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/45">Total</span>
                <span className="font-display text-3xl text-black">{formatBs(total)}</span>
              </div>
            </div>

            {/* pago */}
            <div className="border-t border-black/10 p-4">
              <span className={labelCls}>Método de pago</span>
              <div className="grid grid-cols-3 gap-2">
                {PAYMENTS.map((item) => {
                  const Icon = item.icon;
                  const active = payment === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPayment(item.id)}
                      className={`flex h-11 flex-col items-center justify-center gap-0.5 border px-1 text-[10px] font-bold uppercase tracking-[0.06em] transition ${
                        active
                           ? 'border-black bg-black/5 text-black shadow-[inset_0_-3px_0_#20364A]'
                          : 'border-black/15 bg-white text-black/50 hover:border-black/40 hover:text-black'
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${active ? 'text-[#20364A]' : 'text-black/40'}`} />
                      <span className="max-w-full truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {payment === 'efectivo' && (
                <div className="mt-3">
                  <span className={labelCls}>Recibido (Bs)</span>
                  <input
                    type="number"
                    min={0}
                    value={recibido}
                    onChange={(event) => setRecibido(event.target.value)}
                    placeholder="0"
                    className={fieldCls}
                  />
                  {falta > 0 ? (
                    <p className="mt-2 bg-[#B8755A]/15 px-3 py-2 text-xs font-semibold text-[#8A4F3B]">
                      Faltan {formatBs(falta)}
                    </p>
                  ) : (
                    ticket.length > 0 && (
                      <p className="mt-2 bg-[#8E9A81]/20 px-3 py-2 text-xs font-semibold text-[#55624A]">
                        Cambio: {formatBs(recibidoNum - total)}
                      </p>
                    )
                  )}
                </div>
              )}
            </div>

            {/* cobrar */}
            <div className="sticky bottom-0 z-10 mt-auto border-t border-black/10 bg-white p-4 shadow-[0_-8px_20px_rgba(0,0,0,0.05)]">
              <button type="button" onClick={charge} disabled={!canCharge} className={`${btnPrimary} w-full`}>
                Cobrar
              </button>
              {!stockOk && (
                <p className="mt-2 bg-red-50 px-3 py-2 text-xs text-red-500">
                  Revisá el stock: hay renglones sin unidades suficientes.
                </p>
              )}
            </div>
          </aside>
          <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-black/10 bg-white p-3 shadow-lg lg:hidden">
            <div className="min-w-0 flex-1"><p className="text-[10px] uppercase tracking-widest text-black/45">{ticket.reduce((sum, line) => sum + line.qty, 0)} prendas</p><p className="font-display text-lg">{formatBs(total)}</p></div>
            <button type="button" onClick={() => setMobileTicket(true)} className={btnPrimary}><span className="sm:hidden">Ver ticket</span><span className="hidden sm:inline">Ver ticket · Cobrar</span></button>
          </div>
        </div>
      )}
      <Confirm open={discardOpen} title="Salir de la nueva venta" message="El ticket sin cobrar se perderá. El historial de ventas no se modifica." confirmLabel="Salir sin cobrar"
        onConfirm={() => { setDiscardOpen(false); onBack(); }} onCancel={() => setDiscardOpen(false)} />

      {node}
    </div>
  );
}
