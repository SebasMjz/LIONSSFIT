import { ArrowDown, ArrowRight, Box, Sparkles } from 'lucide-react';
import type { Product } from '../data/catalog';
import ShopSection from './ShopSection';
import Reveal from './Reveal';

const STATS = [
  { value: '27', label: 'prendas en stock', color: '#B9FF52' },
  { value: '7', label: 'marcas originales', color: '#4C6FFF' },
  { value: '4', label: 'drops activos', color: '#FF8066' },
  { value: '24h', label: 'respuesta WhatsApp', color: '#A855F7' },
];

export default function StorePage({ onPreview, onQuickAdd }: { onPreview: (product: Product) => void; onQuickAdd: (product: Product) => void }) {
  return (
    <main className="bg-white pt-20 text-black">
      {/* cabecera de la vista tienda */}
      <section className="relative overflow-hidden bg-[#f3f3ef] py-20 sm:py-28">
        <div className="absolute -right-16 -top-24 h-80 w-80 rounded-full border-[24px] border-[#b9ff52]/70 blur-[1px]" />
        <div className="absolute -bottom-40 left-1/3 h-80 w-80 rounded-full border-[38px] border-[#ff8066]/40" />

        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <Reveal>
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.3em] text-black/50">
              <Sparkles className="h-3.5 w-3.5" /> Leozma / selección completa
            </p>

            <div className="mt-6 flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
              <h1 className="max-w-4xl font-display text-[18vw] leading-[0.75] tracking-[-0.08em] sm:text-8xl lg:text-[10rem]">
                THE<br />
                <span className="text-black/25">SHOP.</span>
              </h1>
              <div className="max-w-sm">
                <p className="text-base leading-relaxed text-black/65">
                  Todas las prendas, todos los drops, todas las marcas. Tómate tu tiempo: filtrá, compará y
                  abrí cada prenda a detalle.
                </p>
                <a
                  href="#catalogo"
                  className="mt-6 inline-flex items-center gap-3 bg-black px-6 py-4 text-xs font-bold uppercase tracking-[0.15em] text-white transition hover:bg-black/75"
                >
                  Ir al catálogo <ArrowDown className="h-4 w-4" />
                </a>
              </div>
            </div>
          </Reveal>

          {/* stats con color */}
          <div className="mt-16 grid grid-cols-2 gap-px border border-black/10 bg-black/10 sm:grid-cols-4">
            {STATS.map((stat, index) => (
              <div key={stat.label} className="group relative overflow-hidden bg-white p-4 sm:p-5">
                <span
                  className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
                  style={{ backgroundColor: stat.color }}
                  aria-hidden="true"
                />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40">0{index + 1}</span>
                <p className="mt-5 font-display text-3xl sm:text-4xl">{stat.value}</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-black/45">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* navegación rápida hacia las otras vistas */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <a href="/novedades" className="group relative flex items-center justify-between overflow-hidden bg-black p-5 text-white">
              <span
                className="absolute inset-y-0 left-0 w-0 transition-all duration-500 group-hover:w-full"
                style={{ backgroundColor: '#B9FF52' }}
                aria-hidden="true"
              />
              <span className="relative">
                <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/50 transition group-hover:text-black/60">
                  Vista aparte
                </span>
                <span className="mt-1 block font-display text-2xl transition group-hover:text-black">NOVEDADES</span>
              </span>
              <ArrowRight className="relative h-5 w-5 transition group-hover:translate-x-1 group-hover:text-black" />
            </a>

            <a href="/estudio" className="group relative flex items-center justify-between overflow-hidden border border-black/15 bg-white p-5">
              <span className="relative">
                <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-black/45">
                  <Box className="h-3.5 w-3.5" /> Vista aparte
                </span>
                <span className="mt-1 block font-display text-2xl">ESTUDIO 3D</span>
              </span>
              <span className="relative flex h-11 w-11 items-center justify-center rounded-full transition group-hover:rotate-45" style={{ backgroundColor: '#A855F7' }}>
                <ArrowRight className="h-5 w-5 text-white" />
              </span>
            </a>
          </div>
        </div>
      </section>

      <div id="catalogo">
        <ShopSection onPreview={onPreview} onQuickAdd={onQuickAdd} />
      </div>

      {/* cierre */}
      <section className="bg-black py-16 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 sm:flex-row sm:items-end lg:px-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/45">
              ¿No encontraste lo que buscas?
            </p>
            <h2 className="mt-3 font-display text-4xl tracking-[-0.06em] sm:text-6xl">
              PIDE TU MARCA<span className="text-white/35">.</span>
            </h2>
            <p className="mt-3 max-w-md text-sm text-white/55">
              Traemos ropa original por pedido: decinos qué buscas y lo conseguimos.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://wa.me/59176355469"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 bg-white px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-black transition hover:bg-brand-volt"
            >
              Escribir por WhatsApp <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#catalogo"
              className="inline-flex items-center gap-3 border-b border-white pb-2 text-xs font-bold uppercase tracking-[0.18em] transition hover:gap-5"
            >
              Volver al catálogo
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
