import { ArrowUpRight, Lock } from 'lucide-react';
import logoUrl from '../img/wordmark.png';

const FOOTER_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/novedades', label: 'Novedades' },
  { href: '/tienda', label: 'Tienda' },
  { href: '/estudio', label: 'Estudio 3D' },
  { href: '/#marcas', label: 'La marca' },
];

export default function Footer() {
  return (
    <footer className="bg-[#252528] text-white">
       <div className="h-px bg-white/25" />

      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-10 border-b border-white/15 pb-12 md:flex-row md:items-end">
          <div>
            {/* logo blanco: el footer es negro, así que va sin filtro */}
             <img src={logoUrl} alt="LIONSSFIT" className="w-56 sm:w-64" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
               Ropa de alta calidad con identidad propia. Prendas para moverte a tu manera.
            </p>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-3">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/55 transition hover:text-white"
              >
                 <span className="h-1.5 w-1.5 bg-white/30 transition group-hover:bg-white" />
                {link.label}
              </a>
            ))}
          </nav>

           <a href="/novedades" className="group flex h-12 items-center gap-3 border-b border-white text-xs font-bold uppercase tracking-[0.17em] transition hover:gap-5">
             Explorar los drops <ArrowUpRight className="h-4 w-4" />
           </a>
        </div>

         <div className="flex flex-col items-start justify-between gap-5 pt-8 text-xs text-white/55 sm:flex-row sm:items-center">
           <p>© 2026 LIONSSFIT. Todos los derechos reservados.</p>
          <div className="flex items-center gap-5">
            {/* acceso al panel: discreto, no a la vista de todos */}
            <a
              href="/admin"
              title="Panel de control · /admin"
               className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/60 transition hover:text-white"
            >
              <Lock className="h-3 w-3" /> Iniciar sesión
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
