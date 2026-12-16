import { useMemo, useState } from 'react';
import { CHANNEL_LABELS, PAYMENT_LABELS, formatBs, type PaymentMethod, type Sale } from '../../data/catalog';
import { useCatalog } from '../../state/CatalogContext';
import { Chip, SectionHeader, Stat, btnGhost, cardCls } from './ui';

/**
 * Ventas y movimientos: ingresos, costos, ganancia y detalle de cada venta
 * (POS + tienda pública). Todo sale del catálogo en localStorage.
 */

type Period = 'hoy' | '7d' | '30d' | 'todo';

const PERIODS: { id: Period; label: string }[] = [
  { id: 'hoy', label: 'Hoy' },
  { id: '7d', label: '7 días' },
  { id: '30d', label: '30 días' },
  { id: 'todo', label: 'Todo' },
];

const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const fmtDay = (date: Date) => `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
const fmtMoment = (date: Date) => `${fmtDay(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

const CHANNEL_CLS: Record<Sale['channel'], string> = {
  pos: 'bg-brand-volt/20 text-ink-950',
  tienda: 'bg-brand-electric/15 text-brand-electric',
};

const PAYMENT_FILL: Record<PaymentMethod, string> = {
  efectivo: 'bg-brand-volt',
  qr: 'bg-brand-electric',
  transferencia: 'bg-brand-teal',
};

/** ¿La venta cae dentro del período elegido? */
function withinPeriod(iso: string, period: Period): boolean {
  if (period === 'todo') return true;
  const date = new Date(iso);
  if (period === 'hoy') {
    const now = new Date();
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate()
    );
  }
  const days = period === '7d' ? 7 : 30;
  return date.getTime() >= Date.now() - days * 86_400_000;
}

interface DayBucket {
  key: string;
  label: string;
  weekday: string;
  total: number;
  profit: number;
}

export default function SalesPanel() {
  const { sales } = useCatalog();
  const [period, setPeriod] = useState<Period>('7d');
  const [visible, setVisible] = useState(25);

  const filtered = useMemo(() => sales.filter((sale) => withinPeriod(sale.date, period)), [sales, period]);

  // KPIs del período
  const totals = useMemo(() => {
    const revenue = filtered.reduce((sum, sale) => sum + sale.total, 0);
    const cost = filtered.reduce((sum, sale) => sum + sale.cost, 0);
    const profit = filtered.reduce((sum, sale) => sum + sale.profit, 0);
    const count = filtered.length;
    return {
      revenue,
      cost,
      profit,
      count,
      margin: revenue ? (profit / revenue) * 100 : 0,
      average: count ? revenue / count : 0,
    };
  }, [filtered]);

  // Serie fija de los últimos 14 días (todos los movimientos, con o sin ventas)
  const series = useMemo<DayBucket[]>(() => {
    const days: DayBucket[] = [];
    const today = new Date();
    for (let offset = 13; offset >= 0; offset--) {
      const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      days.push({ key: dayKey(day), label: fmtDay(day), weekday: WEEKDAYS[day.getDay()], total: 0, profit: 0 });
    }
    const index = new Map(days.map((day) => [day.key, day]));
    for (const sale of sales) {
      const bucket = index.get(dayKey(new Date(sale.date)));
      if (bucket) {
        bucket.total += sale.total;
        bucket.profit += sale.profit;
      }
    }
    return days;
  }, [sales]);
  const seriesMax = Math.max(1, ...series.map((day) => day.total));
  const hasSeriesSales = series.some((day) => day.total > 0);

  // Top 5 productos por ingresos dentro del período
  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; units: number; revenue: number }>();
    for (const sale of filtered) {
      for (const item of sale.items) {
        const entry = map.get(item.productId) ?? { name: item.name, units: 0, revenue: 0 };
        entry.units += item.qty;
        entry.revenue += item.price * item.qty;
        map.set(item.productId, entry);
      }
    }
    return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [filtered]);
  const topMax = Math.max(1, ...topProducts.map((item) => item.revenue));

  // Reparto por método de pago (cantidad de movimientos)
  const paymentStats = useMemo(() => {
    const methods: PaymentMethod[] = ['efectivo', 'qr', 'transferencia'];
    return methods.map((method) => {
      const count = filtered.filter((sale) => sale.payment === method).length;
      return {
        method,
        label: PAYMENT_LABELS[method],
        count,
        pct: filtered.length ? Math.round((count / filtered.length) * 100) : 0,
      };
    });
  }, [filtered]);

  const sorted = useMemo(
    () => [...filtered].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)),
    [filtered],
  );
  const shown = sorted.slice(0, visible);

  const changePeriod = (next: Period) => {
    setPeriod(next);
    setVisible(25);
  };

  return (
    <div>
      <SectionHeader
        title="VENTAS"
        subtitle="Ingresos, costos y ganancia de todo lo vendido (POS + tienda)."
      >
        <div className="flex flex-wrap items-center gap-2">
          {PERIODS.map((item) => {
            const active = period === item.id;
            return (
              <button
                key={item.id}
                onClick={() => changePeriod(item.id)}
                aria-pressed={active}
                className={`h-9 border px-3.5 text-[10px] font-bold uppercase tracking-[0.16em] transition ${
                  active
                    ? 'border-black bg-black text-brand-volt'
                    : 'border-black/15 bg-white text-black/60 hover:border-black/40 hover:text-black'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </SectionHeader>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label="Ingresos" value={formatBs(totals.revenue)} hint="Bruto cobrado en el período" accent="#4C6FFF" />
        <Stat label="Costo" value={formatBs(totals.cost)} hint="Lo que costó lo vendido" accent="#FF8066" />
        <Stat label="Ganancia" value={formatBs(totals.profit)} hint="Ingresos menos costos" accent="#B9FF52" />
        <Stat
          label="Margen"
          value={`${totals.margin.toLocaleString('es-BO', { maximumFractionDigits: 1 })}%`}
          hint="Ganancia sobre ingresos"
          accent="#A855F7"
        />
        <Stat label="Ventas" value={String(totals.count)} hint="Movimientos registrados" accent="#25D0B8" />
        <Stat
          label="Ticket promedio"
          value={formatBs(totals.average)}
          hint="Ingreso por venta"
          accent="#FFD84D"
        />
      </div>

      {/* gráfico de últimos 14 días */}
      <section className={`${cardCls} mt-6 p-5 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
          <h2 className="font-display text-sm tracking-[0.06em] text-black">VENTAS POR DÍA · ÚLTIMOS 14 DÍAS</h2>
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-black/40">Bs por día</span>
        </div>

        {hasSeriesSales ? (
          <>
            <div className="mt-5 flex h-44 items-end gap-1.5 sm:gap-2">
              {series.map((day) => {
                const height = Math.max(6, (day.total / seriesMax) * 100);
                const share = day.total > 0 ? Math.min(100, Math.max(0, (day.profit / day.total) * 100)) : 0;
                return (
                  <div
                    key={day.key}
                    title={`${day.label}: ${formatBs(day.total)}`}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                  >
                    <div className="flex w-full flex-1 items-end justify-center">
                      {day.total > 0 ? (
                        <div
                          className="relative w-full max-w-[38px] bg-brand-electric/80 transition hover:bg-brand-electric"
                          style={{ height: `${height}%` }}
                        >
                          {share > 0 && (
                            <div className="absolute inset-x-0 bottom-0 bg-brand-volt" style={{ height: `${share}%` }} />
                          )}
                        </div>
                      ) : (
                        <div className="h-0.5 w-full max-w-[38px] bg-black/5" />
                      )}
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-black/40">{day.weekday}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-black/5 pt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-black/45">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 bg-brand-electric/80" aria-hidden="true" /> Ingresos
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 bg-brand-volt" aria-hidden="true" /> Ganancia
              </span>
            </div>
          </>
        ) : (
          <p className="py-12 text-center text-sm text-black/40">Sin ventas en este período</p>
        )}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* top productos */}
        <section className={`${cardCls} p-5 sm:p-6`}>
          <div className="flex items-center justify-between gap-3 border-b border-black/10 pb-4">
            <h2 className="font-display text-sm tracking-[0.06em] text-black">TOP PRODUCTOS</h2>
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-black/40">Por ingresos</span>
          </div>
          <ul className="mt-5 space-y-4">
            {topProducts.map((item) => (
              <li key={item.name}>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="truncate font-semibold text-black">{item.name}</span>
                  <span className="shrink-0 font-bold tabular-nums text-black">{formatBs(item.revenue)}</span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-1.5 flex-1 bg-black/5">
                    <div
                      className="h-full bg-brand-electric/80 transition-all duration-500"
                      style={{ width: `${Math.max(4, (item.revenue / topMax) * 100)}%` }}
                    />
                  </div>
                  <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.14em] text-black/40">
                    {item.units} u.
                  </span>
                </div>
              </li>
            ))}
            {topProducts.length === 0 && (
              <p className="py-6 text-center text-sm text-black/40">Sin ventas en este período</p>
            )}
          </ul>
        </section>

        {/* método de pago */}
        <section className={`${cardCls} p-5 sm:p-6`}>
          <div className="flex items-center justify-between gap-3 border-b border-black/10 pb-4">
            <h2 className="font-display text-sm tracking-[0.06em] text-black">MÉTODO DE PAGO</h2>
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-black/40">
              {totals.count} venta{totals.count === 1 ? '' : 's'}
            </span>
          </div>
          <ul className="mt-5 space-y-5">
            {paymentStats.map((item) => (
              <li key={item.method}>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-black">{item.label}</span>
                  <span className="tabular-nums text-black/50">
                    {item.pct}% · {item.count}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full bg-black/5">
                  <div
                    className={`h-full transition-all duration-500 ${PAYMENT_FILL[item.method]}`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </li>
            ))}
            {totals.count === 0 && (
              <p className="py-6 text-center text-sm text-black/40">Sin ventas en este período</p>
            )}
          </ul>
        </section>
      </div>

      {/* tabla de movimientos */}
      <section className={`${cardCls} mt-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 px-5 py-4 sm:px-6">
          <h2 className="font-display text-sm tracking-[0.06em] text-black">MOVIMIENTOS</h2>
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-black/40">
            {sorted.length} en el período
          </span>
        </div>

        {sorted.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-black/40">
            No hay movimientos en este período. Cambiá el filtro o registrá una venta.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-black/10 bg-black/[0.03] text-[10px] font-bold uppercase tracking-[0.16em] text-black/40">
                    <th className="px-4 py-3 sm:px-5">Fecha</th>
                    <th className="px-4 py-3">Canal</th>
                    <th className="px-4 py-3">Ítems</th>
                    <th className="px-4 py-3">Descuento</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3 text-right">Ganancia</th>
                    <th className="px-4 py-3 sm:px-5">Método</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((sale) => {
                    const date = new Date(sale.date);
                    const names = sale.items.slice(0, 2).map((item) => item.name).join(', ');
                    const extra = sale.items.length - Math.min(2, sale.items.length);
                    return (
                      <tr key={sale.id} className="border-b border-black/5 transition hover:bg-black/[0.02]">
                        <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-black/60 sm:px-5">
                          {fmtMoment(date)}
                        </td>
                        <td className="px-4 py-3">
                          <Chip className={CHANNEL_CLS[sale.channel]}>{CHANNEL_LABELS[sale.channel]}</Chip>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-black/45">
                            {sale.items.length} {sale.items.length === 1 ? 'renglón' : 'renglones'}
                          </p>
                          <p className="mt-0.5 max-w-[240px] truncate text-xs text-black/70">
                            {names}
                            {extra > 0 && <span className="text-black/40"> …y {extra} más</span>}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {sale.discount > 0 ? (
                            <>
                              <span className="font-bold tabular-nums text-red-500">-{formatBs(sale.discount)}</span>
                              {sale.discountCode && (
                                <span className="mt-1 block w-fit bg-black/5 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-black/50">
                                  {sale.discountCode}
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="text-black/30">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right text-sm font-bold tabular-nums text-black">
                          {formatBs(sale.total)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span
                            className={`inline-flex px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                              sale.profit >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'
                            }`}
                          >
                            {formatBs(sale.profit)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-black/60 sm:px-5">{PAYMENT_LABELS[sale.payment]}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {sorted.length > visible && (
              <div className="flex items-center justify-between gap-3 border-t border-black/10 px-5 py-4 sm:px-6">
                <span className="text-[11px] text-black/45">
                  Mostrando {shown.length} de {sorted.length} movimientos
                </span>
                <button onClick={() => setVisible((current) => current + 25)} className={btnGhost}>
                  Ver más
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
