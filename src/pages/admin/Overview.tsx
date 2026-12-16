import { ArrowRight, ClipboardList, Package, Plus, Receipt, ShoppingCart, Sparkles, Tag } from 'lucide-react';
import { formatBs, PAYMENT_LABELS, type PaymentMethod } from '../../data/catalog';
import { dropStyle } from '../../data/theme';
import { useCatalog } from '../../state/CatalogContext';
import { SectionHeader, Stat, btnPrimary, cardCls } from './ui';
import type { SectionId } from './AdminDashboard';

const STATUS_LABEL: Record<string, string> = {
  activo: 'Activo',
  proximo: 'Próximo',
  finalizado: 'Finalizado',
};

const STATUS_STYLE: Record<string, string> = {
  activo: 'bg-brand-volt/20 text-ink-950',
  proximo: 'bg-brand-electric/15 text-brand-electric',
  finalizado: 'bg-black/5 text-black/50',
};

const QUICK: { id: SectionId | 'newSale'; label: string; icon: typeof Package; tint: string }[] = [
  { id: 'newSale', label: 'Nueva venta', icon: ShoppingCart, tint: 'bg-brand-volt/25' },
  { id: 'pedidos', label: 'Despachar pedidos', icon: ClipboardList, tint: 'bg-brand-electric/10' },
  { id: 'descuentos', label: 'Nuevo código', icon: Tag, tint: 'bg-brand-coral/15' },
  { id: 'movimientos', label: 'Historial de ventas', icon: Receipt, tint: 'bg-brand-teal/15' },
];

/** Resumen del panel: números de las ventas + atajos a cada sección. */
export default function Overview({ onNavigate }: { onNavigate: (section: SectionId | 'newSale') => void }) {
  const { products, drops, dropMeta, boxes, cards, sales, consignments } = useCatalog();

  const activeSales = sales.filter((sale) => sale.status !== 'anulada');
  const todaySales = activeSales.filter((sale) => new Date(sale.date).toDateString() === new Date().toDateString());
  const todayRevenue = todaySales.filter((sale) => !sale.consignmentId).reduce((sum, sale) => sum + sale.total, 0)
    + consignments.flatMap((entry) => entry.payments).filter((payment) => new Date(payment.date).toDateString() === new Date().toDateString()).reduce((sum, payment) => sum + payment.amount, 0);
  const todayProfit = todaySales.reduce((sum, sale) => sum + sale.profit, 0);
  const revenue = activeSales.reduce((total, sale) => total + sale.total, 0);
  const profit = activeSales.reduce((total, sale) => total + sale.profit, 0);
  const margin = revenue ? Math.round((profit / revenue) * 100) : 0;
  const pending = activeSales.filter((sale) => sale.channel === 'tienda' && (sale.orderStatus ?? 'nuevo') !== 'entregado').length;
  const top = [...activeSales.flatMap((sale) => sale.items)].reduce((map, item) => {
    const row = map.get(item.productId) ?? { name: item.name, qty: 0, amount: 0 };
    row.qty += item.qty; row.amount += item.price * item.qty;
    map.set(item.productId, row);
    return map;
  }, new Map<string, { name: string; qty: number; amount: number }>());
  const best = [...top.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);
  const daily = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - index));
    const amount = activeSales.filter((sale) => !sale.consignmentId && new Date(sale.date).toDateString() === day.toDateString()).reduce((sum, sale) => sum + sale.total, 0)
      + consignments.flatMap((entry) => entry.payments).filter((payment) => new Date(payment.date).toDateString() === day.toDateString()).reduce((sum, payment) => sum + payment.amount, 0);
    return { label: day.toLocaleDateString('es-BO', { weekday: 'short' }), amount };
  });
  const maxDaily = Math.max(1, ...daily.map((day) => day.amount));
  const payments: PaymentMethod[] = ['efectivo', 'qr', 'tarjeta', 'transferencia'];

  const perDrop = drops.map((name) => ({
    name,
    count: products.filter((product) => product.drop === name).length,
  }));
  const maxCount = Math.max(1, ...perDrop.map((item) => item.count));

  const recent = products.slice(-5).reverse();

  return (
    <div>
      <SectionHeader
        title="RESUMEN"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label="Cobros de hoy" value={formatBs(todayRevenue)} hint="Ventas directas + abonos de consignaciones" accent="#4C6FFF" />
        <Stat label="Ganancia facturada hoy" value={formatBs(todayProfit)} hint="Ventas confirmadas menos costo FIFO; puede quedar por cobrar" accent="#B9FF52" />
        <Stat label="Pedidos por despachar" value={String(pending)} hint="Tienda web · QR o tarjeta simulados" accent="#FF8066" />
        <Stat label="Ventas totales" value={String(activeSales.length)} hint={`${formatBs(revenue)} facturados`} accent="#25D0B8" />
        <Stat label="Margen global" value={`${margin}%`} hint={`${formatBs(profit)} de ganancia acumulada`} accent="#A855F7" />
        <Stat label="Ticket promedio" value={formatBs(activeSales.length ? revenue / activeSales.length : 0)} hint={`${products.filter((p) => p.stock <= 3).length} productos con stock bajo`} accent="#FFD84D" />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <section className={`${cardCls} p-5`}>
          <div className="flex items-center justify-between"><h2 className="font-display text-sm">INGRESOS · ÚLTIMOS 7 DÍAS</h2><span className="text-xs text-black/45">{formatBs(daily.reduce((sum, day) => sum + day.amount, 0))}</span></div>
          <div className="mt-5 flex h-40 items-end gap-3 border-b border-black/10 pb-1">
            {daily.map((day, index) => <div key={index} title={`${day.label}: ${formatBs(day.amount)}`} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div className="flex w-full flex-1 items-end justify-center"><span className="w-full max-w-10 bg-brand-electric" style={{ height: `${day.amount ? Math.max(4, day.amount / maxDaily * 100) : 2}%` }} /></div><span className="text-[10px] text-black/45">{day.label}</span></div>)}
          </div>
        </section>
        <section className={`${cardCls} p-5`}>
          <h2 className="font-display text-sm">PRODUCTOS MÁS VENDIDOS</h2>
          <ol className="mt-3 divide-y divide-black/10">{best.map((item, index) => <li key={item.name} className="flex items-center gap-3 py-2.5"><span className="font-display text-lg text-black/30">0{index + 1}</span><span className="min-w-0 flex-1 truncate text-xs font-semibold">{item.name}</span><span className="text-xs text-black/50">{item.qty} u.</span><span className="text-xs font-bold">{formatBs(item.amount)}</span></li>)}</ol>
          {!best.length && <p className="py-5 text-xs text-black/45">Aún no hay ventas.</p>}
          <div className="mt-2 border-t border-black/10 pt-3 text-xs text-black/50">Métodos: {payments.map((method) => `${PAYMENT_LABELS[method]} ${activeSales.filter((sale) => !sale.consignmentId && sale.payment === method).length}`).join(' · ')} · Consignación {activeSales.filter((sale) => sale.consignmentId).length}</div>
        </section>
      </div>
      <p className="mt-3 text-xs text-black/45">{products.length} productos · {boxes.length} cajas · {cards.length} tarjetas · {products.reduce((sum, p) => sum + p.stock, 0)} unidades disponibles</p>

      {/* atajos */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="group flex items-center justify-between border border-black/10 bg-white px-4 py-4 text-left transition hover:border-black/30"
            >
              <span className="flex items-center gap-3">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center ${item.tint}`}>
                  <Icon className="h-4 w-4 text-ink-950" />
                </span>
                <span className="text-sm font-semibold text-black">{item.label}</span>
              </span>
              <ArrowRight className="h-4 w-4 text-black/30 transition group-hover:translate-x-1 group-hover:text-black" />
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* productos por drop */}
        <section className={`${cardCls} p-5 sm:p-6`}>
          <div className="flex items-center justify-between border-b border-black/10 pb-4">
            <h2 className="font-display text-sm tracking-[0.06em] text-black">PRODUCTOS POR DROP</h2>
            <Sparkles className="h-4 w-4 text-black/25" />
          </div>
          <ul className="mt-5 space-y-4">
            {perDrop.map((item) => (
              <li key={item.name}>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="flex min-w-0 items-center gap-2 text-black/70">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: dropStyle(item.name).color }} />
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span className="shrink-0 font-bold tabular-nums text-black">{item.count}</span>
                </div>
                <div className="mt-2 h-1.5 w-full bg-black/5">
                  <div
                    className="h-full transition-all duration-500"
                    style={{
                      width: `${Math.max(4, (item.count / maxCount) * 100)}%`,
                      backgroundColor: dropStyle(item.name).color,
                    }}
                  />
                </div>
              </li>
            ))}
            {perDrop.length === 0 && <p className="text-sm text-black/40">Todavía no hay drops.</p>}
          </ul>
        </section>

        {/* últimos productos */}
        <section className={`${cardCls} p-5 sm:p-6`}>
          <div className="flex items-center justify-between border-b border-black/10 pb-4">
            <h2 className="font-display text-sm tracking-[0.06em] text-black">ÚLTIMAS PRENDAS</h2>
            <button
              onClick={() => onNavigate('productos')}
              className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/40 transition hover:text-black"
            >
              Ver todas
            </button>
          </div>
          <ul className="mt-3 divide-y divide-black/5">
            {recent.map((product) => (
              <li key={product.id} className="flex items-center gap-3 py-3">
                <img src={product.image} alt="" className="h-11 w-9 shrink-0 object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-black">{product.name}</p>
                  <p className="truncate text-[11px] text-black/40">
                    {product.brand} · {product.drop}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-bold tabular-nums text-black/70">{formatBs(product.price)}</span>
              </li>
            ))}
            {recent.length === 0 && <p className="py-4 text-sm text-black/40">No hay prendas cargadas.</p>}
          </ul>
        </section>
      </div>

      {/* estado de los drops */}
      <section className={`${cardCls} mt-8 p-5 sm:p-6`}>
        <div className="flex items-center justify-between border-b border-black/10 pb-4">
          <h2 className="font-display text-sm tracking-[0.06em] text-black">ESTADO DE LOS DROPS</h2>
          <button
            onClick={() => onNavigate('drops')}
            className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-black/40 transition hover:text-black"
          >
            Gestionar <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {drops.map((name) => {
            const meta = dropMeta[name];
            const status = meta?.status ?? 'activo';
            return (
              <div key={name} className="border border-black/10 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: dropStyle(name).color }}
                  />
                  <span className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] ${STATUS_STYLE[status]}`}>
                    {STATUS_LABEL[status]}
                  </span>
                </div>
                <p className="mt-3 truncate text-sm font-semibold text-black">{name}</p>
                <p className="mt-1 text-[11px] text-black/40">
                  {products.filter((product) => product.drop === name).length} prendas
                  {meta?.date ? ` · ${meta.date}` : ''}
                </p>
              </div>
            );
          })}
          {drops.length === 0 && (
            <p className="text-sm text-black/40">Creá el primer drop desde la sección Drops.</p>
          )}
        </div>
      </section>

      <div className="mt-8 flex justify-end">
        <button onClick={() => onNavigate('productos')} className={btnPrimary}>
          <Plus className="h-4 w-4" /> Cargar un producto
        </button>
      </div>
      <p className="mt-4 text-right text-xs text-black/40">
        Todo lo que edites acá aparece en la tienda pública al instante.
      </p>
    </div>
  );
}
