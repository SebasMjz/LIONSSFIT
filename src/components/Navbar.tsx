import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import logoUrl from '../img/wordmark.png';

interface NavbarProps {
  route: string;
  cartCount: number;
  onCart: () => void;
}

const LINKS: { href: string; label: string; match: string }[] = [
  { href: '/', label: 'Inicio', match: '/' },
  { href: '/novedades', label: 'Drops', match: '/novedades' },
  { href: '/tienda', label: 'Tienda', match: '/tienda' },
  { href: '/estudio', label: 'Estudio 3D', match: '/estudio' },
  { href: '/#marcas', label: 'La marca', match: '/#marcas' },
];

export default function Navbar({ route, cartCount, onCart }: NavbarProps) {
  const [open, setOpen] = useState(false);

  const links = LINKS.map((link) => ({
    ...link,
    href: link.match === '/#marcas' && route === '/' ? '#marcas' : link.href,
    // en una vista de producto, "Tienda" sigue siendo la sección activa
    active: link.match === route || (link.match === '/tienda' && route.startsWith('/producto/')),
  }));

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-black/10 bg-[#f7f6f2]/95 py-3 text-[#20282c] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 lg:px-8">
        <a href="/" className="group flex items-center gap-2.5">
          <img src={logoUrl} alt="LIONSSFIT" className="h-auto w-36 invert sm:w-40" />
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
                <span className="h-1.5 w-1.5 rounded-full bg-[#b8755a]" aria-hidden="true" />
              )}
              {link.label}
              <span
                className="absolute -bottom-2 left-0 h-px w-0 bg-[#20364a] transition-all duration-300 group-hover:w-full"
              />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={onCart}
            className="relative flex h-10 w-10 items-center justify-center border border-black/20 transition hover:bg-[#20364a] hover:text-white"
            aria-label="Abrir carrito"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span
                className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#20364a] px-1 text-[10px] font-bold text-white"
              >
                {cartCount}
              </span>
            )}
          </button>
          <button
            className="flex h-10 w-10 items-center justify-center border border-black/20 lg:hidden"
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
                <span className="h-2 w-2 rounded-full bg-black/60" />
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
