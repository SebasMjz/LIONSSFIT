import { useMemo, useState } from 'react';
import { Eye, Pencil, Search, Ban, Trash2 } from 'lucide-react';
import { CHANNEL_LABELS, PAYMENT_LABELS, formatBs, type PaymentMethod, type Sale, type SaleItem } from '../../data/catalog';
import { useCatalog } from '../../state/CatalogContext';
import { Confirm, Field, Modal, SectionHeader, btnGhost, btnIcon, btnPrimary, cardCls, fieldCls, useToast } from './ui';

type Period = 'hoy' | '7d' | '30d' | 'todo';
const PERIODS: { id: Period; label: string }[] = [
  { id: 'hoy', label: 'Hoy' }, { id: '7d', label: '7 días' },
  { id: '30d', label: '30 días' }, { id: 'todo', label: 'Todo' },
];
const METHODS: PaymentMethod[] = ['efectivo', 'qr', 'transferencia', 'tarjeta'];
const fmt = (iso: string) => new Date(iso).toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' });

/** Historial permanente: se puede ajustar o anular una venta, pero nunca borrarla. */
export default function SalesPanel() {
  const { sales, products, updateSale, voidSale } = useCatalog();
  const { notify, node } = useToast();
  const [period, setPeriod] = useState<Period>('7d');
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(20);
  const [selected, setSelected] = useState<Sale | null>(null);
  const [editing, setEditing] = useState(false);
  const [items, setItems] = useState<SaleItem[]>([]);
  const [payment, setPayment] = useState<PaymentMethod>('qr');
  const [discount, setDiscount] = useState(0);
  const [error, setError] = useState('');
  const [toVoid, setToVoid] = useState<Sale | null>(null);

  const filtered = useMemo(() => {
    const now = new Date();
    const needle = query.trim().toLowerCase();
    return sales.filter((sale) => {
      const date = new Date(sale.date);
      const inPeriod = period === 'todo' || (period === 'hoy'
        ? date.toDateString() === now.toDateString()
        : date.getTime() >= Date.now() - (period === '7d' ? 7 : 30) * 86400000);
      return inPeriod && (!needle || `${sale.id} ${sale.items.map((item) => item.name).join(' ')} ${sale.discountCode ?? ''}`.toLowerCase().includes(needle));
    }).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  }, [sales, period, query]);
  const active = filtered.filter((sale) => sale.status !== 'anulada');
  const today = active.filter((sale) => new Date(sale.date).toDateString() === new Date().toDateString());
  const shown = filtered.slice(0, visible);
  const current = selected ? sales.find((sale) => sale.id === selected.id) ?? selected : null;
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  const open = (sale: Sale, edit = false) => {
    setSelected(sale); setItems(sale.items.map((item) => ({ ...item })));
    setPayment(sale.payment); setDiscount(sale.discount); setError(''); setEditing(edit);
  };
  const close = () => { setSelected(null); setEditing(false); setError(''); };
  const save = () => {
    if (!current) return;
    try {
      updateSale(current.id, { items, payment, discount });
      notify(`Venta ${current.id} ajustada`); close();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo editar la venta.');
    }
  };

  return (
    <div>
      <SectionHeader title="HISTORIAL DE VENTAS" subtitle="Cada movimiento queda registrado. Podés corregirlo o anularlo, pero nunca eliminarlo." />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className={`${cardCls} p-4`}><p className="text-[10px] uppercase tracking-wider text-black/45">Ingresos de hoy</p><p className="mt-2 font-display text-xl">{formatBs(today.reduce((sum, sale) => sum + sale.total, 0))}</p></div>
        <div className={`${cardCls} p-4`}><p className="text-[10px] uppercase tracking-wider text-black/45">Ventas de hoy</p><p className="mt-2 font-display text-xl">{today.length}</p></div>
        <div className={`${cardCls} p-4`}><p className="text-[10px] uppercase tracking-wider text-black/45">Movimientos anulados</p><p className="mt-2 font-display text-xl">{filtered.length - active.length}</p></div>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {PERIODS.map((item) => (
          <button key={item.id} onClick={() => { setPeriod(item.id); setVisible(20); }} aria-pressed={period === item.id}
            className={`h-9 border px-3 text-[10px] font-bold uppercase tracking-widest ${period === item.id ? 'border-black bg-black text-brand-volt' : 'border-black/15 bg-white text-black/60'}`}>{item.label}</button>
        ))}
        <div className="relative min-w-[180px] flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-black/35" />
          <input value={query} onChange={(event) => { setQuery(event.target.value); setVisible(20); }} placeholder="Buscar ID, prenda o código…" className={`${fieldCls} pl-10`} />
        </div>
      </div>
      <section className={`${cardCls} overflow-hidden`}>
        <header className="flex justify-between border-b border-black/10 p-4"><h2 className="font-display text-sm">MOVIMIENTOS</h2><span className="text-xs text-black/45">{filtered.length} en el período</span></header>
        {filtered.length === 0 ? <p className="p-10 text-center text-sm text-black/45">No hay ventas en este período.</p> : (
          <>
            <div className="divide-y divide-black/10">
              {shown.map((sale) => (
                <article key={sale.id} className={`flex flex-wrap items-center gap-4 p-4 transition hover:bg-black/[0.02] ${sale.status === 'anulada' ? 'bg-red-50/50' : ''}`}>
                  <div className="min-w-[105px]"><p className="text-sm font-bold">{sale.id.toUpperCase()}</p><p className="text-[11px] text-black/45">{fmt(sale.date)}</p></div>
                  <div className="min-w-[180px] flex-1">
                    <p className="truncate text-sm font-semibold">{sale.items.map((item) => `${item.qty}× ${item.name}`).join(' · ')}</p>
                    <p className="mt-1 text-[11px] text-black/50">{CHANNEL_LABELS[sale.channel]} · {PAYMENT_LABELS[sale.payment]} {sale.discountCode ? `· ${sale.discountCode}` : ''}</p>
                  </div>
                  <span className={`px-2 py-1 text-[10px] font-bold uppercase ${sale.status === 'anulada' ? 'bg-red-100 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{sale.status === 'anulada' ? 'Anulada' : 'Cobrada'}</span>
                  <div className="min-w-[115px] text-right"><p className={`text-sm font-bold ${sale.status === 'anulada' ? 'text-black/40 line-through' : ''}`}>{formatBs(sale.total)}</p><p className="text-[11px] text-black/45">Ganancia {formatBs(sale.profit)}</p></div>
                  <div className="flex gap-1">
                    <button aria-label={`Detalle ${sale.id}`} onClick={() => open(sale)} className={btnIcon}><Eye className="h-4 w-4" /></button>
                    {sale.status !== 'anulada' && <>
                      <button aria-label={`Editar ${sale.id}`} onClick={() => open(sale, true)} className={btnIcon}><Pencil className="h-4 w-4" /></button>
                      <button aria-label={`Anular ${sale.id}`} onClick={() => setToVoid(sale)} className={`${btnIcon} hover:text-red-600`}><Ban className="h-4 w-4" /></button>
                    </>}
                  </div>
                </article>
              ))}
            </div>
            {shown.length < filtered.length && <div className="border-t border-black/10 p-4 text-center"><button onClick={() => setVisible((n) => n + 20)} className={btnGhost}>Ver más</button></div>}
          </>
        )}
      </section>
      <Modal open={current !== null} onClose={close} title={`VENTA ${current?.id.toUpperCase() ?? ''}`} subtitle={current ? `${fmt(current.date)} · ${CHANNEL_LABELS[current.channel]}` : ''} width="max-w-3xl"
        footer={<><button onClick={close} className={btnGhost}>Cerrar</button>{editing && <button onClick={save} className={btnPrimary}>Guardar ajuste</button>}</>}>
        {current && <div className="space-y-4">
          <div className="flex flex-wrap gap-2 text-xs"><span className="bg-black/5 px-2 py-1">{PAYMENT_LABELS[current.payment]}</span><span className={current.status === 'anulada' ? 'bg-red-50 px-2 py-1 text-red-600' : 'bg-emerald-50 px-2 py-1 text-emerald-700'}>{current.status === 'anulada' ? 'Anulada' : 'Cobrada'}</span>{current.orderStatus && <span className="bg-brand-electric/10 px-2 py-1">Pedido: {current.orderStatus.replace('_', ' ')}</span>}</div>
          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={`${item.productId}-${index}`} className="grid items-end gap-2 border-b border-black/10 pb-3 sm:grid-cols-[1fr_95px_120px_auto]">
                <div><p className="text-sm font-semibold">{item.name}</p><p className="text-[11px] text-black/45">Costo histórico: {formatBs(item.cost)} / unidad</p></div>
                {editing ? <Field label="Unidades"><input type="number" min={1} step={1} value={item.qty} onChange={(event) => setItems((prev) => prev.map((line, i) => i === index ? { ...line, qty: Number(event.target.value) } : line))} className={fieldCls} /></Field> : <p className="text-sm">× {item.qty}</p>}
                {editing ? <Field label="Precio unitario"><input type="number" min={0} step="0.01" value={item.price} onChange={(event) => setItems((prev) => prev.map((line, i) => i === index ? { ...line, price: Number(event.target.value) } : line))} className={fieldCls} /></Field> : <p className="text-sm font-bold">{formatBs(item.price * item.qty)}</p>}
                {editing && <button type="button" aria-label={`Quitar ${item.name} de la venta`} onClick={() => setItems((prev) => prev.filter((_, i) => i !== index))} className={`${btnIcon} hover:text-red-600`}><Trash2 className="h-4 w-4" /></button>}
              </div>
            ))}
          </div>
          {editing && <Field label="Agregar prenda a la venta">
            <select value="" onChange={(event) => {
              const product = products.find((entry) => entry.id === event.target.value);
              if (product) setItems((prev) => prev.some((line) => line.productId === product.id) ? prev.map((line) => line.productId === product.id ? { ...line, qty: line.qty + 1 } : line) : [...prev, { productId: product.id, name: product.name, qty: 1, price: product.price, cost: product.cost }]);
            }} className={fieldCls}><option value="">Seleccionar producto…</option>{products.filter((product) => product.stock > 0 || items.some((item) => item.productId === product.id)).map((product) => <option key={product.id} value={product.id}>{product.name} · {product.stock} disponibles</option>)}</select>
          </Field>}
          {editing && <div className="grid gap-3 sm:grid-cols-2"><Field label="Descuento final (Bs)"><input type="number" min={0} max={subtotal} step="0.01" value={discount} onChange={(event) => setDiscount(Number(event.target.value))} className={fieldCls} /></Field><Field label="Método de pago"><select value={payment} onChange={(event) => setPayment(event.target.value as PaymentMethod)} className={fieldCls}>{METHODS.map((method) => <option key={method} value={method}>{PAYMENT_LABELS[method]}</option>)}</select></Field></div>}
          <div className="border-t border-black/10 pt-3 text-sm"><p className="flex justify-between"><span>Subtotal</span><span>{formatBs(editing ? subtotal : current.subtotal)}</span></p><p className="mt-1 flex justify-between"><span>Descuento</span><span>− {formatBs(editing ? discount : current.discount)}</span></p><p className="mt-2 flex justify-between font-display text-xl"><span>Total</span><span>{formatBs(editing ? Math.max(0, subtotal - discount) : current.total)}</span></p></div>
          {current.history?.length ? <div className="border-t border-black/10 pt-3"><h4 className="text-[10px] font-bold uppercase tracking-widest text-black/45">Historial de cambios</h4>{current.history.map((entry, index) => <p key={index} className="mt-2 text-xs text-black/60">{fmt(entry.date)} · {entry.action}</p>)}</div> : null}
          {error && <p role="alert" className="bg-red-50 p-3 text-xs text-red-600">{error}</p>}
        </div>}
      </Modal>
      <Confirm open={toVoid !== null} title="Anular venta" confirmLabel="Anular venta" message={`Se conservará ${toVoid?.id} en el historial, se devolverá el stock y dejará de contar como ingreso. No se puede deshacer.`}
        onCancel={() => setToVoid(null)} onConfirm={() => { if (toVoid) { voidSale(toVoid.id); notify(`Venta ${toVoid.id} anulada`); } setToVoid(null); }} />
      {node}
    </div>
  );
}
