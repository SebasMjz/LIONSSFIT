import { ArrowRight, CreditCard, Gift, Layers, Package, Plus, Sparkles } from 'lucide-react';
import { formatBs } from '../../data/catalog';
import { dropStyle } from '../../data/theme';
import { useCatalog } from '../../state/CatalogContext';
import { SectionHeader, Stat, btnPrimary } from './ui';
import type { SectionId } from './AdminDashboard';

const STATUS_LABEL: Record<string, string> = {
  activo: 'Activo',
  proximo: 'Próximo',
  finalizado: 'Finalizado',
};

const STATUS_STYLE: Record<string, string> = {
  activo: 'bg-brand-volt/15 text-brand-volt',
  proximo: 'bg-brand-electric/15 text-brand-electric',
  finalizado: 'bg-white/10 text-white/45',
};

const QUICK: { id: SectionId; label: string; icon: typeof Package }[] = [
  { id: 'productos', label: 'Nuevo producto', icon: Package },
  { id: 'drops', label: 'Nuevo drop', icon: Layers },
  { id: 'cajas', label: 'Nueva caja', icon: Gift },
  { id: 'tarjetas', label: 'Nueva tarjeta', icon: CreditCard },
];

/** Resumen del panel: números de hoy + atajos a cada sección. */
export default function Overview({ onNavigate }: { onNavigate: (section: SectionId) => void }) {
  const { products, drops, dropMeta, boxes, cards } = useCatalog();

  const activeDrops = drops.filter((name) => (dropMeta[name]?.status ?? 'activo') === 'activo');
  const catalogValue = products.reduce((total, product) => total + product.price, 0);
  const average = products.length ? Math.round(catalogValue / products.length) : 0;
  const discounted = products.filter((product) => product.oldPrice).length;

  const perDrop = drops.map((name) => ({
    name,
    count: products.filter((product) => product.drop === name).length,
    meta: dropMeta[name],
  }));
  const maxCount = Math.max(1, ...perDrop.map((item) => item.count));

  const recent = products.slice(-5).reverse();

  return (
    <div>
      <SectionHeader
        title="RESUMEN"
        subtitle="Estado del catálogo en vivo: lo que ves acá es lo que muestra la tienda."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label="Productos" value={String(products.length)} hint={`${discounted} en oferta`} />
        <Stat label="Drops activos" value={`${activeDrops.length}/${drops.length}`} hint="Colecciones publicadas" accent="#4C6FFF" />
        <Stat label="Valor del catálogo" value={formatBs(catalogValue)} hint={`Precio promedio ${formatBs(average)}`} accent="#FF8066" />
        <Stat label="Cajas sorpresa" value={String(boxes.length)} hint={`${boxes.filter((box) => box.featured).length} destacada(s)`} accent="#A855F7" />
        <Stat label="Tarjetas de puntos" value={String(cards.length)} hint="Planes de fidelización" accent="#FFD84D" />
        <Stat
          label="Puntos en juego"
          value={cards.reduce((total, card) => total + card.points, 0).toLocaleString('es-BO')}
          hint="Suma de todas las tarjetas"
          accent="#25D0B8"
        />
      </div>

      {/* atajos */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="group flex items-center justify-between border border-white/10 bg-ink-900 px-4 py-4 text-left transition hover:border-brand-volt/50 hover:bg-white/[0.04]"
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 text-brand-volt" />
                <span className="text-sm font-semibold">{item.label}</span>
              </span>
              <ArrowRight className="h-4 w-4 text-white/30 transition group-hover:translate-x-1 group-hover:text-white" />
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* productos por drop */}
        <section className="border border-white/10 bg-ink-900 p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="font-display text-sm tracking-[0.06em]">PRODUCTOS POR DROP</h2>
            <Sparkles className="h-4 w-4 text-white/25" />
          </div>
          <ul className="mt-5 space-y-4">
            {perDrop.map((item) => (
              <li key={item.name}>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="flex items-center gap-2 truncate text-white/70">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: dropStyle(item.name).color }} />
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span className="shrink-0 font-bold tabular-nums text-white">{item.count}</span>
                </div>
                <div className="mt-2 h-1.5 w-full bg-white/[0.07]">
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
            {perDrop.length === 0 && <p className="text-sm text-white/40">Todavía no hay drops.</p>}
          </ul>
        </section>

        {/* últimos productos */}
        <section className="border border-white/10 bg-ink-900 p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="font-display text-sm tracking-[0.06em]">ÚLTIMAS PRENDAS</h2>
            <button onClick={() => onNavigate('productos')} className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40 transition hover:text-brand-volt">
              Ver todas
            </button>
          </div>
          <ul className="mt-3 divide-y divide-white/5">
            {recent.map((product) => (
              <li key={product.id} className="flex items-center gap-3 py-3">
                <img src={product.image} alt="" className="h-11 w-9 shrink-0 object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{product.name}</p>
                  <p className="truncate text-[11px] text-white/40">{product.brand} · {product.drop}</p>
                </div>
                <span className="shrink-0 text-sm font-bold tabular-nums text-white/80">{formatBs(product.price)}</span>
              </li>
            ))}
            {recent.length === 0 && <p className="py-4 text-sm text-white/40">No hay prendas cargadas.</p>}
          </ul>
        </section>
      </div>

      {/* estado de los drops */}
      <section className="mt-8 border border-white/10 bg-ink-900 p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="font-display text-sm tracking-[0.06em]">ESTADO DE LOS DROPS</h2>
          <button onClick={() => onNavigate('drops')} className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40 transition hover:text-brand-volt">
            Gestionar <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {drops.map((name) => {
            const meta = dropMeta[name];
            const status = meta?.status ?? 'activo';
            return (
              <div key={name} className="border border-white/10 p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="h-2.5 w-2.5 mt-1 shrink-0 rounded-full" style={{ backgroundColor: dropStyle(name).color }} />
                  <span className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] ${STATUS_STYLE[status]}`}>
                    {STATUS_LABEL[status]}
                  </span>
                </div>
                <p className="mt-3 truncate text-sm font-semibold text-white">{name}</p>
                <p className="mt-1 text-[11px] text-white/40">
                  {products.filter((product) => product.drop === name).length} prendas
                  {meta?.date ? ` · ${meta.date}` : ''}
                </p>
              </div>
            );
          })}
          {drops.length === 0 && <p className="text-sm text-white/40">Creá el primer drop desde la sección Drops.</p>}
        </div>
      </section>

      <div className="mt-8 flex justify-end">
        <button onClick={() => onNavigate('productos')} className={btnPrimary}>
          <Plus className="h-4 w-4" /> Cargar un producto
        </button>
      </div>
      <p className="mt-4 text-xs text-white/35">
        Todo lo que edites acá aparece en la tienda pública al instante.
      </p>
    </div>
  );
}
