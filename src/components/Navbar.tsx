import { Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import logoUrl from '../img/logo.png';

interface NavbarProps {
  route: string;
  cartCount: number;
  onCart: () => void;
  /** Fuerza la barra a modo sólido (durante cargas de vista). */
  solid?: boolean;
}

const LINKS: { href: string; label: string; color: string; match: string }[] = [
  { href: '/', label: 'Inicio', color: '#0A0A0B', match: '/' },
  { href: '/novedades', label: 'Novedades', color: '#B9FF52', match: '/novedades' },
  { href: '/tienda', label: 'Tienda', color: '#4C6FFF', match: '/tienda' },
  { href: '/estudio', label: 'Estudio 3D', color: '#A855F7', match: '/estudio' },
  { href: '/#marcas', label: 'Marcas', color: '#FF8066', match: '/#marcas' },
  { href: '/#cajas', label: 'Cajas', color: '#fb2e2eff', match: '/#cajas' },
  { href: '/#puntos', label: 'Puntos', color: '#02fffbff', match: '/#puntos' },
];

export default function Navbar({ route, cartCount, onCart, solid: solidProp = false }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // solo el inicio arranca con la barra transparente sobre el video
  const solid = scrolled || route !== '/' || solidProp;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = LINKS.map((link) => ({
    ...link,
    href: link.match === '/#marcas' && route === '/' ? '#marcas' : link.href,
    // en una vista de producto, "Tienda" sigue siendo la sección activa
    active: link.match === route || (link.match === '/tienda' && route.startsWith('/producto/')),
  }));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solid ? 'border-b border-black/10 bg-white/90 py-3 text-black backdrop-blur-xl' : 'bg-transparent py-5 text-white'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 lg:px-8">
        <a href="/" className="group flex items-center gap-2.5">
          {/* emblema del logo oficial (recortado del lockup vertical): es blanco, se invierte sobre fondo claro */}
          <span className="relative block h-9 w-7 overflow-hidden transition duration-300 group-hover:rotate-6" aria-hidden="true">
            <img src={logoUrl} alt="" className={`absolute left-[-27px] top-0 h-[63px] max-w-none ${solid ? 'invert' : ''}`} />
          </span>
          <span className="font-display text-xl tracking-[-0.04em]">
            LEOZMA<span className={solid ? 'text-black/30' : 'text-white/40'}>®</span>
          </span>
        </a>

        <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
          {links.map((link) => (
            <a
              key={`${link.href}-${link.label}`}
              href={link.href}
              className={`group relative flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] transition hover:opacity-55 ${
                link.active ? 'opacity-100' : ''
              }`}
            >
              {link.active && (
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: link.color }} aria-hidden="true" />
              )}
              {link.label}
              <span
                className={`absolute -bottom-2 left-0 h-px w-0 transition-all duration-300 group-hover:w-full ${
                  solid ? 'bg-black' : 'bg-white'
                }`}
              />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={onCart}
            className={`relative flex h-10 w-10 items-center justify-center rounded-full border transition ${
              solid ? 'border-black/15 hover:bg-black hover:text-white' : 'border-white/30 hover:bg-white hover:text-black'
            }`}
            aria-label="Abrir carrito"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span
                className={`absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                  solid ? 'bg-black text-white' : 'bg-white text-black'
                }`}
              >
                {cartCount}
              </span>
            )}
          </button>
          <button
            className={`flex h-10 w-10 items-center justify-center rounded-full border lg:hidden ${
              solid ? 'border-black/15' : 'border-white/30'
            }`}
            onClick={() => setOpen(!open)}
            aria-label="Abrir menú"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="absolute inset-x-0 top-full border-t border-black/10 bg-white px-5 py-5 text-black shadow-xl lg:hidden animate-riseIn">
          {links.map((link, index) => (
            <a
              key={`${link.href}-mobile`}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-black/10 py-4 text-sm font-bold uppercase tracking-[0.16em]"
            >
              <span className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: link.color }} />
                {String(index + 1).padStart(2, '0')} / {link.label}
              </span>
              <span>↗</span>
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
