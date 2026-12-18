import { useEffect, useState } from 'react';
import {
  ExternalLink,
  Layers,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  ClipboardList,
  PanelLeft,
  RotateCcw,
  TicketPercent,
  TrendingUp,
  X,
} from 'lucide-react';
import adminLogoUrl from '../../img/wordmark.png';
import type { AdminSession } from '../../state/auth';
import { useCatalog } from '../../state/CatalogContext';
import { btnGhost, Confirm } from './ui';
import Overview from './Overview';
import PosPanel from './PosPanel';
import ProductsPanel from './ProductsPanel';
import DiscountsPanel from './DiscountsPanel';
import SalesPanel from './SalesPanel';
import OrdersPanel from './OrdersPanel';
import DropsPanel from './DropsPanel';
import StockMovementsPanel from './StockMovementsPanel';

export type SectionId = 'resumen' | 'pedidos' | 'productos' | 'descuentos' | 'movimientos' | 'inventario' | 'drops';

const SECTIONS: { id: SectionId; label: string; icon: typeof Package; hint: string }[] = [
  { id: 'resumen', label: 'Resumen', icon: LayoutGrid, hint: 'Todo de un vistazo' },
  { id: 'movimientos', label: 'Ventas', icon: TrendingUp, hint: 'Historial y nueva venta' },
  { id: 'pedidos', label: 'Pedidos', icon: ClipboardList, hint: 'Tablero de despacho' },
  { id: 'productos', label: 'Productos', icon: Package, hint: 'Catálogo de prendas' },
  { id: 'descuentos', label: 'Descuentos', icon: TicketPercent, hint: 'Códigos de descuento' },
  { id: 'inventario', label: 'Movimientos de stock', icon: Package, hint: 'Entradas, salidas y lotes' },
  { id: 'drops', label: 'Drops', icon: Layers, hint: 'Colecciones' },
];

const NAV_KEY = 'lionssfit:admin-nav';

interface AdminDashboardProps {
  session: AdminSession;
  onLogout: () => void;
}

export default function AdminDashboard({ session, onLogout }: AdminDashboardProps) {
  const { products, drops, discountCodes, sales, stockMovements, consignments, storageFull, reset } = useCatalog();
  const [section, setSection] = useState<SectionId>('resumen');
  const [newSaleOpen, setNewSaleOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(NAV_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(NAV_KEY, collapsed ? '1' : '0');
    } catch {
      // La preferencia del menú se mantiene en memoria si no hay almacenamiento.
    }
  }, [collapsed]);

  const counts: Record<SectionId, number> = {
    resumen: 0,
    pedidos: sales.filter((sale) => sale.channel === 'tienda' && sale.status !== 'anulada' && sale.orderStatus !== 'entregado').length,
    productos: products.length,
    descuentos: discountCodes.length,
    movimientos: sales.length,
    inventario: stockMovements.length + consignments.filter((entry) => entry.lines.some((line) => line.qty > line.sold + line.returned)).length,
    drops: drops.length,
  };

  const goTo = (id: SectionId | 'newSale') => {
    setSection(id === 'newSale' ? 'movimientos' : id);
    setNewSaleOpen(id === 'newSale');
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleNav = () => setCollapsed((value) => !value);

  const nav = (mobile = false) => (
    <nav className="space-y-1 px-3">
      {SECTIONS.map((item) => {
        const active = section === item.id;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => goTo(item.id)}
            title={collapsed && !mobile ? item.label : undefined}
            className={`flex w-full items-center gap-3 border-l-2 py-3 text-left transition ${
              collapsed && !mobile ? 'justify-center px-0' : 'px-3'
            } ${
              active
                ? 'border-[#c5a184] bg-white/10 text-white'
                : 'border-transparent text-white/60 hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#d6b699]' : ''}`} />
            {(!collapsed || mobile) && <span className="flex-1 text-sm font-semibold">{item.label}</span>}
            {(!collapsed || mobile) && counts[item.id] > 0 && (
              <span className="text-[10px] font-bold tabular-nums text-white/50">{counts[item.id]}</span>
            )}
          </button>
        );
      })}
    </nav>
  );

  const actions = (
    <div className="flex flex-wrap items-center gap-2">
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

  const toggleBtn = (
    <button
      onClick={toggleNav}
      title={collapsed ? 'Expandir menú' : 'Contraer menú'}
      aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/20 bg-white/5 text-white/70 transition hover:border-white/60 hover:text-white"
    >
      <PanelLeft className="h-4 w-4" />
    </button>
  );

  return (
    <div className="min-h-screen bg-[#eae9e4] text-[#20282c]">
      {/* barra lateral */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-[#354047] bg-[#20282c] text-white transition-[width] duration-300 lg:flex ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {collapsed ? (
          <div className="flex flex-col items-center gap-3 border-b border-white/10 px-3 py-5">
             <span className="flex h-9 w-9 items-center justify-center border border-white/35 font-display text-sm text-white" aria-label="LIONSSFIT">LF</span>
            {toggleBtn}
          </div>
        ) : (
          <div className="flex items-start justify-between gap-2 border-b border-white/10 px-5 py-6">
            <div className="min-w-0">
               <img src={adminLogoUrl} alt="LIONSSFIT" className="w-44" />
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.24em] text-white/50">Panel de control</p>
            </div>
            {toggleBtn}
          </div>
        )}

        <div className="flex-1 overflow-y-auto py-5">
          {!collapsed && <p className="mb-4 px-6 text-[10px] font-bold uppercase tracking-[0.3em] text-[#c5a184]">Espacio de trabajo</p>}
          {nav()}
        </div>

        <div className={`border-t border-white/10 py-5 ${collapsed ? 'px-3' : 'px-5'}`}>
          <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
            <span
              title={collapsed ? `${session.name} · ${session.email}` : undefined}
               className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#c5a184] font-display text-sm text-[#20282c]"
            >
              {session.name.slice(0, 1).toUpperCase()}
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{session.name}</p>
                <p className="truncate text-[11px] text-white/50">{session.email}</p>
              </div>
            )}
          </div>
          <button
            onClick={onLogout}
            title={collapsed ? 'Cerrar sesión' : undefined}
            className={`mt-4 flex w-full items-center justify-center gap-2 border border-white/20 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white/70 transition hover:border-white/60 hover:text-white ${
              collapsed ? 'px-0' : ''
            }`}
          >
            <LogOut className="h-3.5 w-3.5" />
            {!collapsed && 'Cerrar sesión'}
          </button>
        </div>
      </aside>

      {/* barra superior móvil */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#20282c]/95 text-white backdrop-blur lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
             <img src={adminLogoUrl} alt="LIONSSFIT" className="w-32" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">Panel</span>
          </div>
          <button onClick={() => setMenuOpen((value) => !value)} aria-label="Menú" className="flex h-9 w-9 items-center justify-center border border-white/20 text-white">
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-white/10 bg-[#20282c] px-2 pb-4 pt-2">
            {nav(true)}
            <div className="mt-3 px-2 [&_a]:bg-[#f8f7f4] [&_button]:bg-[#f8f7f4]">{actions}</div>
          </div>
        )}
      </header>

      {/* contenido */}
      <div
        className={`transition-[padding] duration-300 ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-64'}`}
      >
        <div className="mx-auto max-w-[1320px] px-5 py-8 sm:px-8 sm:py-10 xl:px-12">
          {storageFull && (
            <div className="mb-6 border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
              Sin espacio en el navegador: los cambios no se guardarán al recargar. Borrá fotos o restablecé la demo.
            </div>
          )}

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="border border-[#bdc9c6] bg-[#dce6e1] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#20364a]">
                LIONSSFIT · Demo
              </span>
            </div>
            <div className="hidden lg:block">{actions}</div>
          </div>

          {section === 'resumen' && <Overview onNavigate={goTo} />}
          {section === 'pedidos' && <OrdersPanel />}
          {section === 'productos' && <ProductsPanel />}
          {section === 'descuentos' && <DiscountsPanel />}
           {section === 'movimientos' && (newSaleOpen
             ? <PosPanel onBack={() => setNewSaleOpen(false)} />
             : <SalesPanel onNewSale={() => setNewSaleOpen(true)} />)}
          {section === 'inventario' && <StockMovementsPanel />}
          {section === 'drops' && <DropsPanel />}
        </div>
      </div>

      <Confirm
        open={resetOpen}
        title="Restablecer la demo"
          message="Se restablecen productos y drops. Las ventas, pedidos, consignaciones y códigos se conservan. Si hay prendas pendientes en consignación, el inventario y los drops se mantienen hasta resolverlas."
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
