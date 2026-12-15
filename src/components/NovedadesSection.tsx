import { ArrowRight, Sparkles } from 'lucide-react';
import { formatBs, type Product } from '../data/catalog';
import { brandStyle, productAccent } from '../data/theme';
import { useCatalog } from '../state/CatalogContext';
import SmartImage from './SmartImage';
import Reveal from './Reveal';

/**
 * NOVEDADES del home: unas cuantas prendas nuevas y el botón "VER MÁS"
 * que redirige a la vista completa de novedades (misma pestaña, vista aparte).
 */
export default function NovedadesSection({ onPreview }: { onPreview: (product: Product) => void }) {
  const { products } = useCatalog();
  const fresh = products.filter((product) => product.tag === 'Nuevo' || product.tag === 'Top ventas').slice(0, 6);
  const rest = products.filter((product) => product.tag === 'Nuevo' || product.tag === 'Top ventas').length - fresh.length;

  return (
    <section id="novedades" className="relative overflow-hidden bg-white py-20 text-black sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-8 border-b border-black/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.34em] text-black/55">
                <Sparkles className="h-3.5 w-3.5" /> Acaba de llegar
              </p>
              <h2 className="mt-3 font-display text-5xl leading-none tracking-[-0.06em] sm:text-7xl">
                NOVEDADES<span className="text-black/25">.</span>
              </h2>
            </div>
            <div className="max-w-xs">
              <p className="text-sm leading-relaxed text-black/60">
                Las piezas más recientes de los drops activos. Mirá, girá y decidí a tu ritmo.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-6">
          {fresh.map((product, index) => {
            const accent = productAccent(product);
            const style = brandStyle(product.brand);
            return (
              <Reveal key={product.id} delay={index * 70}>
                <button onClick={() => onPreview(product)} className="group block w-full text-left">
                  <div className="relative aspect-[0.76] overflow-hidden bg-[#f1f1ef]">
                    <span className="absolute inset-x-0 top-0 z-10 h-1.5" style={{ backgroundColor: accent }} aria-hidden="true" />
                    <SmartImage
                      src={product.image}
                      alt={product.name}
                      placeholder={accent}
                      className="absolute inset-0 h-full w-full"
                      imgClassName="grayscale-[0.14] transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
                    />
                    <span className="absolute bottom-2 left-2 bg-white px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-black/70">
                      {product.drop.replace('Drop ', '')}
                    </span>
                    <span
                      className="absolute left-2 top-2 px-2 py-1 text-[9px] font-bold uppercase tracking-widest"
                      style={{ backgroundColor: '#ffffff', color: '#0A0A0B' }}
                    >
                      {product.tag}
                    </span>
                    <span
                      className="absolute bottom-2 right-2 flex h-8 w-8 translate-y-2 items-center justify-center rounded-full opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
                      style={{ backgroundColor: style.color }}
                    >
                      <ArrowRight className="h-4 w-4 text-black" />
                    </span>
                  </div>
                  <div className="pt-3">
                    <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-black/45">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: style.color }} />
                      {product.brand}
                    </div>
                    <h3 className="mt-1.5 truncate text-[13px] font-semibold leading-tight">{product.name}</h3>
                    <p className="mt-1 font-display text-[15px]">{formatBs(product.price)}</p>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>

        {/* Botón VER MÁS -> redirige a la vista de novedades */}
        <Reveal delay={120}>
          <div className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-black/10 pt-8 sm:flex-row">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-black/45">
              Mostrando {fresh.length} de {fresh.length + Math.max(rest, 0) + 4} piezas nuevas
            </p>
            <a
              href="/novedades"
              className="group relative inline-flex items-center gap-4 overflow-hidden bg-black px-8 py-5 text-xs font-bold uppercase tracking-[0.2em] text-white transition hover:text-black"
            >
              <span
                className="absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                style={{ backgroundColor: '#B9FF52' }}
                aria-hidden="true"
              />
              <span className="relative">Ver más novedades</span>
              <ArrowRight className="relative h-4 w-4 transition group-hover:translate-x-1.5" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
