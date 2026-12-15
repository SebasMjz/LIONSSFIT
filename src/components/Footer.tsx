import { Instagram, Lock, Send } from 'lucide-react';
import logoUrl from '../img/logo.png';

const FOOTER_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/novedades', label: 'Novedades' },
  { href: '/tienda', label: 'Tienda' },
  { href: '/estudio', label: 'Estudio 3D' },
  { href: '/#marcas', label: 'Marcas' },
];

const BRAND_COLORS = ['#B9FF52', '#4C6FFF', '#FF8066', '#A855F7', '#FFD84D', '#FF7BB0', '#25D0B8'];

export default function Footer() {
  return (
    <footer className="bg-black text-white">
      {/* franja de colores de las marcas */}
      <div className="flex h-1.5">
        {BRAND_COLORS.map((color) => (
          <span key={color} className="h-full flex-1 transition-all duration-500 hover:flex-[3]" style={{ backgroundColor: color }} />
        ))}
      </div>

      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-10 border-b border-white/15 pb-12 md:flex-row md:items-end">
          <div>
            {/* logo blanco: el footer es negro, así que va sin filtro */}
            <img src={logoUrl} alt="Leozma" className="h-16 w-auto sm:h-20" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
              Ropa original de Gymshark, Dfyne, YoungLA y más. Pedidos directos, entrega a todo Bolivia.
            </p>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-3">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/55 transition hover:text-white"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white/30 transition group-hover:bg-brand-volt" />
                {link.label}
              </a>
            ))}
          </nav>

          <form onSubmit={(event) => event.preventDefault()} className="flex w-full max-w-md gap-2">
            <input
              type="email"
              required
              placeholder="Tu correo para el próximo drop"
              className="h-12 min-w-0 flex-1 border border-white/20 bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-white"
            />
            <button
              type="submit"
              className="flex h-12 items-center gap-2 bg-white px-4 text-xs font-bold text-black transition hover:bg-brand-volt"
            >
              <Send className="h-4 w-4" /> Avisarme
            </button>
          </form>
        </div>

        <div className="flex flex-col items-start justify-between gap-5 pt-8 text-xs text-white/40 sm:flex-row sm:items-center">
          <p>© 2026 Leozma. Todos los derechos reservados.</p>
          <div className="flex items-center gap-5">
            {/* acceso al panel: discreto, no a la vista de todos */}
            <a
              href="/admin"
              title="Panel de control · /admin"
              className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/30 transition hover:text-brand-volt"
            >
              <Lock className="h-3 w-3" /> Iniciar sesión
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="transition hover:text-white">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="https://wa.me/59176355469" target="_blank" rel="noreferrer" className="transition hover:text-white">
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
