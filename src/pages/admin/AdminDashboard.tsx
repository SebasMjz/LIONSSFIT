import { useState } from 'react';
import { CreditCard, ExternalLink, Gift, Layers, LayoutGrid, LogOut, Menu, Package, RotateCcw, X } from 'lucide-react';
import logoUrl from '../../img/logo.png';
import type { AdminSession } from '../../state/auth';
import { useCatalog } from '../../state/CatalogContext';
import { btnGhost, btnIcon, Confirm } from './ui';
import Overview from './Overview';
import ProductsPanel from './ProductsPanel';
import DropsPanel from './DropsPanel';
import BoxesPanel from './BoxesPanel';
import CardsPanel from './CardsPanel';

export type SectionId = 'resumen' | 'productos' | 'drops' | 'cajas' | 'tarjetas';

const SECTIONS: { id: SectionId; label: string; icon: typeof Package; hint: string }[] = [
  { id: 'resumen', label: 'Resumen', icon: LayoutGrid, hint: 'Todo de un vistazo' },
  { id: 'productos', label: 'Productos', icon: Package, hint: 'Catálogo de prendas' },
  { id: 'drops', label: 'Drops', icon: Layers, hint: 'Colecciones' },
  { id: 'cajas', label: 'Cajas sorpresa', icon: Gift, hint: 'Packs misteriosos' },
  { id: 'tarjetas', label: 'Tarjetas', icon: CreditCard, hint: 'Puntos y bonus' },
];

interface AdminDashboardProps {
  session: AdminSession;
  onLogout: () => void;
}

export default function AdminDashboard({ session, onLogout }: AdminDashboardProps) {
  const { products, drops, boxes, cards, dirty, reset } = useCatalog();
  const [section, setSection] = useState<SectionId>('resumen');
  const [menuOpen, setMenuOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const counts: Record<SectionId, number> = {
    resumen: 0,
    productos: products.length,
    drops: drops.length,
    cajas: boxes.length,
    tarjetas: cards.length,
  };

  const goTo = (id: SectionId) => {
    setSection(id);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nav = (
    <nav className="space-y-1">
      {SECTIONS.map((item) => {
        const active = section === item.id;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => goTo(item.id)}
            className={`flex w-full items-center gap-3 border-l-2 px-4 py-3 text-left transition ${
              active
                ? 'border-brand-volt bg-white/[0.06] text-white'
                : 'border-transparent text-white/50 hover:bg-white/[0.03] hover:text-white'
            }`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-brand-volt' : ''}`} />
            <span className="flex-1 text-sm font-semibold">{item.label}</span>
            {counts[item.id] > 0 && (
              <span className="text-[10px] font-bold tabular-nums text-white/35">{counts[item.id]}</span>
            )}
          </button>
        );
      })}
    </nav>
  );

  const actions = (
    <div className="flex items-center gap-2">
      <a href="/" className={btnGhost}>
        <ExternalLink className="h-4 w-4" /> Ver tienda
      </a>
      <button onClick={() => setResetOpen(true)} className={btnGhost} title="Restablecer el catálogo de la demo">
        <RotateCcw className="h-4 w-4" /> Restablecer
      </button>
      <button onClick={onLogout} className={btnGhost}>
        <LogOut className="h-4 w-4" /> Salir
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-ink-950">
      {/* barra lateral */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/10 bg-ink-900 lg:flex">
        <div className="border-b border-white/10 px-5 py-6">
          <img src={logoUrl} alt="LEOZMA" className="h-9 w-auto" />
          <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.24em] text-brand-volt">Panel de control</p>
        </div>

        <div className="flex-1 overflow-y-auto py-4">{nav}</div>

        <div className="border-t border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center bg-brand-volt font-display text-sm text-ink-950">
              {session.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{session.name}</p>
              <p className="truncate text-[11px] text-white/40">{session.email}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="mt-4 flex w-full items-center justify-center gap-2 border border-white/15 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white/60 transition hover:border-white/40 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* barra superior móvil */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-900/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img src={logoUrl} alt="LEOZMA" className="h-8 w-auto" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-volt">Panel</span>
          </div>
          <button onClick={() => setMenuOpen((value) => !value)} aria-label="Menú" className={btnIcon}>
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-white/10 bg-ink-900 px-2 pb-4 pt-2">
            {nav}
            <div className="mt-3 px-2">{actions}</div>
          </div>
        )}
      </header>

      {/* contenido */}
      <div className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="border border-brand-volt/40 bg-brand-volt/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-volt">
                Demo
              </span>
              <span className="text-[11px] text-white/35">
                {dirty ? 'Cambios guardados en este navegador' : 'Catálogo original'}
              </span>
            </div>
            <div className="hidden lg:block">{actions}</div>
          </div>

          {section === 'resumen' && <Overview onNavigate={goTo} />}
          {section === 'productos' && <ProductsPanel />}
          {section === 'drops' && <DropsPanel />}
          {section === 'cajas' && <BoxesPanel />}
          {section === 'tarjetas' && <CardsPanel />}
        </div>
      </div>

      <Confirm
        open={resetOpen}
        title="Restablecer la demo"
        message="Se descartan todos los cambios (productos, drops, cajas y tarjetas) y vuelve el catálogo original de Leozma."
        confirmLabel="Restablecer"
        onConfirm={() => {
          reset();
          setResetOpen(false);
        }}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}
