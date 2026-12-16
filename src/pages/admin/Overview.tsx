import { ArrowRight, Package, Plus, Receipt, ShoppingCart, Sparkles, Tag } from 'lucide-react';
import { formatBs } from '../../data/catalog';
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

const QUICK: { id: SectionId; label: string; icon: typeof Package; tint: string }[] = [
  { id: 'venta', label: 'Nueva venta', icon: ShoppingCart, tint: 'bg-brand-volt/25' },
  { id: 'productos', label: 'Nuevo producto', icon: Package, tint: 'bg-brand-electric/10' },
  { id: 'descuentos', label: 'Nuevo código', icon: Tag, tint: 'bg-brand-coral/15' },
  { id: 'movimientos', label: 'Ver movimientos', icon: Receipt, tint: 'bg-brand-teal/15' },
];

/** Resumen del panel: números de las ventas + atajos a cada sección. */
export default function Overview({ onNavigate }: { onNavigate: (section: SectionId) => void }) {
  const { products, drops, dropMeta, boxes, cards, sales } = useCatalog();

  const revenue = sales.reduce((total, sale) => total + sale.total, 0);
  const profit = sales.reduce((total, sale) => total + sale.profit, 0);
  const margin = revenue ? Math.round((profit / revenue) * 100) : 0;
  const discounted = products.filter((product) => product.oldPrice).length;
  const featuredBoxes = boxes.filter((box) => box.featured).length;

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
        subtitle="Estado del catálogo y de las ventas en vivo: lo que ves acá es lo que muestra la tienda."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label="Ingresos totales" value={formatBs(revenue)} hint="Ventas POS + tienda" accent="#4C6FFF" />
        <Stat label="Ganancia" value={formatBs(profit)} hint={`${margin}% de margen`} accent="#B9FF52" />
        <Stat label="Ventas" value={String(sales.length)} hint="Movimientos registrados" accent="#25D0B8" />
        <Stat label="Productos" value={String(products.length)} hint={`${discounted} en oferta`} accent="#FF8066" />
        <Stat label="Cajas sorpresa" value={String(boxes.length)} hint={`${featuredBoxes} destacada(s)`} accent="#A855F7" />
        <Stat label="Tarjetas de puntos" value={String(cards.length)} hint="Planes de fidelización" accent="#FFD84D" />
      </div>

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
