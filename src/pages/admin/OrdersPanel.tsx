import { useState } from 'react';
import { Archive, ArchiveRestore, ArrowLeft, ArrowRight, Eye, PackageCheck, ShoppingBag } from 'lucide-react';
import { formatBs, PAYMENT_LABELS, type OrderStatus } from '../../data/catalog';
import { useCatalog } from '../../state/CatalogContext';
import { Modal, SectionHeader, btnGhost, cardCls } from './ui';

const STAGES: { id: OrderStatus; title: string; color: string }[] = [
  { id: 'nuevo', title: 'Nuevo', color: 'bg-brand-electric' },
  { id: 'preparando', title: 'Preparando', color: 'bg-brand-coral' },
  { id: 'en_camino', title: 'En camino', color: 'bg-brand-violet' },
  { id: 'entregado', title: 'Entregado', color: 'bg-brand-volt' },
];

/** Tablero de despacho: los pedidos web se registran también como ventas. */
export default function OrdersPanel() {
  const { sales, setOrderStatus, archiveOrder, unarchiveOrder } = useCatalog();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = sales.find((sale) => sale.id === selectedId);
  const orders = sales.filter((sale) => sale.channel === 'tienda' && sale.status !== 'anulada' && !sale.archivedAt);
  const archived = sales.filter((sale) => sale.channel === 'tienda' && sale.status !== 'anulada' && sale.archivedAt);

  return (
    <div>
      <SectionHeader title="PEDIDOS" subtitle="Avanzá el despacho con las flechas. Cuando entregues, archivá el pedido; la venta queda en el historial." />
      <div className="mb-5 flex flex-wrap gap-3">
        <span className={`${cardCls} px-4 py-3 text-sm font-semibold`}>{orders.filter((sale) => (sale.orderStatus ?? 'nuevo') !== 'entregado').length} por despachar</span>
        <span className={`${cardCls} px-4 py-3 text-sm font-semibold`}>{orders.length} pedidos web</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage, index) => {
          const column = orders.filter((sale) => (sale.orderStatus ?? 'nuevo') === stage.id)
            .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
          return (
            <section key={stage.id} className="flex min-w-0 flex-col border border-black/10 bg-black/[0.025] xl:h-[calc(100dvh-260px)] xl:min-h-[410px]">
              <header className="flex items-center justify-between border-b border-black/10 bg-white px-4 py-3">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]">
                  <span className={`h-2.5 w-2.5 ${stage.color}`} /> {stage.title}
                </h2>
                <span className="text-xs tabular-nums text-black/45">{column.length}</span>
              </header>
              <div className="max-h-[460px] space-y-3 overflow-y-auto p-3 xl:max-h-none xl:min-h-0 xl:flex-1">
                {column.map((sale) => (
                  <article key={sale.id} className={`${cardCls} p-3`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">{sale.id.toUpperCase()}</span>
                      <span className="text-[10px] text-black/45">{new Date(sale.date).toLocaleString('es-BO', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="mt-2 text-xs text-black/65">{sale.items.map((item) => `${item.qty}× ${item.name}`).join(' · ')}</p>
                    <p className="mt-3 text-sm font-bold">{formatBs(sale.total)} <span className="ml-1 text-[10px] font-normal text-black/45">· {PAYMENT_LABELS[sale.payment]}</span></p>
                    <div className="mt-3 flex gap-2 border-t border-black/10 pt-3">
                      <button type="button" onClick={() => setSelectedId(sale.id)} title={`Ver detalle de ${sale.id}`} aria-label={`Ver detalle de ${sale.id}`} className="flex h-9 w-9 shrink-0 items-center justify-center border border-black/10 hover:border-black/40"><Eye className="h-4 w-4" /></button>
                      {index > 0 && (
                        <button type="button" onClick={() => setOrderStatus(sale.id, STAGES[index - 1].id)} aria-label={`Retroceder ${sale.id}`} className="flex h-9 w-9 items-center justify-center border border-black/10 hover:border-black/40"><ArrowLeft className="h-4 w-4" /></button>
                      )}
                      {index < STAGES.length - 1 && (
                        <button type="button" onClick={() => setOrderStatus(sale.id, STAGES[index + 1].id)} className="flex h-9 flex-1 items-center justify-center gap-1.5 bg-brand-volt px-2 text-[10px] font-bold uppercase text-ink-950 hover:bg-black hover:text-brand-volt">
                          {index === 2 ? <PackageCheck className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
                          {STAGES[index + 1].title}
                        </button>
                      )}
                      {stage.id === 'entregado' && (
                        <button type="button" onClick={() => archiveOrder(sale.id)} className="flex h-9 flex-1 items-center justify-center gap-1.5 border border-black/10 bg-white px-2 text-[10px] font-bold uppercase text-black hover:border-black/40">
                          <Archive className="h-3.5 w-3.5" /> Archivar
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
      {archived.length > 0 && <details className={`${cardCls} mt-5 p-4`}>
        <summary className="cursor-pointer text-xs font-bold uppercase tracking-widest">Archivados · {archived.length}</summary>
        <div className="mt-3 divide-y divide-black/10">{archived.map((sale) => <div key={sale.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
          <span className="font-bold">{sale.id.toUpperCase()}</span><span className="min-w-0 flex-1 truncate text-black/60">{sale.items.map((item) => `${item.qty}× ${item.name}`).join(', ')}</span><strong>{formatBs(sale.total)}</strong>
          <button type="button" onClick={() => setSelectedId(sale.id)} className="flex h-9 w-9 items-center justify-center border border-black/10" aria-label={`Ver detalle de ${sale.id}`}><Eye className="h-4 w-4" /></button>
          <button type="button" onClick={() => unarchiveOrder(sale.id)} className="flex h-9 items-center gap-1 border border-black/10 px-2 text-xs" aria-label={`Recuperar ${sale.id}`}><ArchiveRestore className="h-4 w-4" /> Recuperar</button>
        </div>)}</div>
      </details>}
      <Modal open={Boolean(selected)} onClose={() => setSelectedId(null)} title={`PEDIDO ${selected?.id.toUpperCase() ?? ''}`} subtitle={selected ? `${new Date(selected.date).toLocaleString('es-BO')} · ${selected.archivedAt ? 'Archivado' : (selected.orderStatus ?? 'nuevo').replace('_', ' ')}` : ''} width="max-w-xl"
        footer={<button type="button" onClick={() => setSelectedId(null)} className={btnGhost}>Cerrar detalle</button>}>
        {selected && <div className="space-y-4 text-sm text-black/70">
          <div className="grid gap-2 sm:grid-cols-2"><p>Canal: <strong>Tienda web</strong></p><p>Pago: <strong>{PAYMENT_LABELS[selected.payment]} (demo)</strong></p><p>Creado: <strong>{new Date(selected.date).toLocaleString('es-BO')}</strong></p><p>Estado: <strong className="capitalize">{selected.archivedAt ? 'Archivado' : (selected.orderStatus ?? 'nuevo').replace('_', ' ')}</strong></p></div>
          <div className="border-t border-black/10 pt-3"><p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-black/45">Artículos</p>{selected.items.map((item, index) => <div key={`${item.productId}-${index}`} className="flex justify-between gap-3 py-1"><span>{item.qty} × {item.name}</span><span className="shrink-0">{formatBs(item.price * item.qty)}</span></div>)}</div>
          <div className="border-t border-black/10 pt-3"><p className="flex justify-between"><span>Subtotal</span><span>{formatBs(selected.subtotal)}</span></p><p className="mt-1 flex justify-between"><span>Descuento {selected.discountCode ? `· ${selected.discountCode}` : ''}</span><span>− {formatBs(selected.discount)}</span></p><p className="mt-2 flex justify-between font-display text-xl text-black"><span>Total</span><span>{formatBs(selected.total)}</span></p></div>
          {selected.history?.length ? <div className="border-t border-black/10 pt-3"><p className="text-[10px] font-bold uppercase tracking-widest text-black/45">Actividad</p>{selected.history.map((event, index) => <p key={index} className="mt-2 text-xs">{new Date(event.date).toLocaleString('es-BO')} · {event.action}</p>)}</div> : null}
          <p className="border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">Demo local: este pedido no incluye datos reales de destinatario ni dirección de envío.</p>
        </div>}
      </Modal>
    </div>
  );
}
