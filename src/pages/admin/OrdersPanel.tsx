import { ArrowLeft, ArrowRight, PackageCheck, ShoppingBag } from 'lucide-react';
import { formatBs, PAYMENT_LABELS, type OrderStatus } from '../../data/catalog';
import { useCatalog } from '../../state/CatalogContext';
import { SectionHeader, cardCls } from './ui';

const STAGES: { id: OrderStatus; title: string; color: string }[] = [
  { id: 'nuevo', title: 'Nuevo', color: 'bg-brand-electric' },
  { id: 'preparando', title: 'Preparando', color: 'bg-brand-coral' },
  { id: 'en_camino', title: 'En camino', color: 'bg-brand-violet' },
  { id: 'entregado', title: 'Entregado', color: 'bg-brand-volt' },
];

/** Tablero de despacho: los pedidos web se registran también como ventas. */
export default function OrdersPanel() {
  const { sales, setOrderStatus } = useCatalog();
  const orders = sales.filter((sale) => sale.channel === 'tienda' && sale.status !== 'anulada');

  return (
    <div>
      <SectionHeader title="PEDIDOS" subtitle="Pedidos de la tienda pendientes de despacho. Cobros simulados; datos solo de este navegador." />
      <div className="mb-5 flex flex-wrap gap-3">
        <span className={`${cardCls} px-4 py-3 text-sm font-semibold`}>{orders.filter((sale) => (sale.orderStatus ?? 'nuevo') !== 'entregado').length} por despachar</span>
        <span className={`${cardCls} px-4 py-3 text-sm font-semibold`}>{orders.length} pedidos web</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage, index) => {
          const column = orders.filter((sale) => (sale.orderStatus ?? 'nuevo') === stage.id)
            .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
          return (
            <section key={stage.id} className="min-w-0 border border-black/10 bg-black/[0.025]">
              <header className="flex items-center justify-between border-b border-black/10 bg-white px-4 py-3">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]">
                  <span className={`h-2.5 w-2.5 ${stage.color}`} /> {stage.title}
                </h2>
                <span className="text-xs tabular-nums text-black/45">{column.length}</span>
              </header>
              <div className="space-y-3 p-3">
                {column.map((sale) => (
                  <article key={sale.id} className={`${cardCls} p-3`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">{sale.id.toUpperCase()}</span>
                      <span className="text-[10px] text-black/45">{new Date(sale.date).toLocaleString('es-BO', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="mt-2 text-xs text-black/65">{sale.items.map((item) => `${item.qty}× ${item.name}`).join(' · ')}</p>
                    <p className="mt-3 text-sm font-bold">{formatBs(sale.total)} <span className="ml-1 text-[10px] font-normal text-black/45">· {PAYMENT_LABELS[sale.payment]}</span></p>
                    <div className="mt-3 flex gap-2 border-t border-black/10 pt-3">
                      {index > 0 && (
                        <button type="button" onClick={() => setOrderStatus(sale.id, STAGES[index - 1].id)} aria-label={`Retroceder ${sale.id}`} className="flex h-9 w-9 items-center justify-center border border-black/10 hover:border-black/40"><ArrowLeft className="h-4 w-4" /></button>
                      )}
                      {index < STAGES.length - 1 && (
                        <button type="button" onClick={() => setOrderStatus(sale.id, STAGES[index + 1].id)} className="flex h-9 flex-1 items-center justify-center gap-1.5 bg-brand-volt px-2 text-[10px] font-bold uppercase text-ink-950 hover:bg-black hover:text-brand-volt">
                          {index === 2 ? <PackageCheck className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
                          {STAGES[index + 1].title}
                        </button>
                      )}
                    </div>
                  </article>
                ))}
                {!column.length && (
                  <p className="flex flex-col items-center gap-2 py-10 text-xs text-black/35"><ShoppingBag className="h-5 w-5" /> Sin pedidos</p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
