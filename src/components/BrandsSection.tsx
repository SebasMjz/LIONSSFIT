import { ArrowUpRight, Package } from 'lucide-react';
import { BRAND_STYLES, BRAND_NAMES } from '../data/theme';
import Reveal from './Reveal';

/**
 * Las marcas con las que trabajamos: ropa original traída por pedido,
 * como si fuéramos su distribuidor. Cada marca tiene su color propio.
 */
export default function BrandsSection() {
  const total = BRAND_NAMES.reduce((sum, name) => sum + (BRAND_STYLES[name].count ?? 0), 0);

  return (
    <section id="marcas" className="relative overflow-hidden bg-white py-20 text-black sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 border-b border-black pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.34em] text-black/50">
                Distribución oficial / pedidos directos
              </p>
              <h2 className="mt-3 font-display text-5xl leading-[0.85] tracking-[-0.07em] sm:text-7xl">
                NUESTRAS<br />
                <span className="text-black/25">MARCAS.</span>
              </h2>
            </div>
            <div className="max-w-sm">
              <p className="text-sm leading-relaxed text-black/60">
                Traemos ropa original de las marcas que te gustan: hacemos el pedido, llega verificada y
                sale directo a tu puerta en Bolivia.
              </p>
              <p className="mt-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-black/45">
                <Package className="h-3.5 w-3.5" />
                {total.toLocaleString('es-BO')} prendas manejadas · {BRAND_NAMES.length} marcas
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-px border border-black/10 bg-black/10 sm:grid-cols-2 lg:grid-cols-4">
          {BRAND_NAMES.map((name, index) => {
            const brand = BRAND_STYLES[name];
            return (
              <Reveal key={name} delay={index * 70}>
                <a
                  href="/tienda"
                  className="group relative flex h-full min-h-[210px] flex-col justify-between overflow-hidden bg-white p-5 transition-colors duration-300 sm:p-6"
                >
                  {/* bloque de color que crece al pasar el mouse */}
                  <span
                    className="absolute inset-x-0 bottom-0 h-0 origin-bottom transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:h-full"
                    style={{ backgroundColor: brand.color }}
                    aria-hidden="true"
                  />

                  <span className="relative flex items-start justify-between">
                    <span
                      className="flex h-3 w-3 rounded-full transition-transform duration-300 group-hover:scale-150"
                      style={{ backgroundColor: brand.color }}
                    />
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/35 transition group-hover:text-black/60">
                      {brand.count ? `${brand.count} prod.` : 'nuevo'}
                    </span>
                  </span>

                  <span className="relative">
                    <span className="block font-display text-2xl leading-[0.95] tracking-[-0.04em] transition duration-300 group-hover:-translate-y-1 sm:text-[26px]">
                      {brand.name}
                    </span>
                    <span className="mt-2 flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-black/45 transition group-hover:text-black/70">
                      <span>{brand.tagline}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </span>
                  </span>
                </a>
              </Reveal>
            );
          })}

          {/* tile final: ¿no ves tu marca? */}
          <Reveal delay={BRAND_NAMES.length * 70}>
            <a
              href="https://wa.me/59176355469"
              target="_blank"
              rel="noreferrer"
              className="group flex h-full min-h-[210px] flex-col justify-between bg-black p-5 text-white sm:p-6"
            >
              <span className="flex items-start justify-between">
                <span className="h-3 w-3 rounded-full bg-white/40" />
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">Pedidos</span>
              </span>
              <span>
                <span className="block font-display text-2xl leading-[0.95] tracking-[-0.04em] transition group-hover:-translate-y-1 sm:text-[26px]">
                  TRAE TU<br />MARCA.
                </span>
                <span className="mt-2 flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/50">
                  <span>La conseguimos para vos</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-1 group-hover:-translate-y-1" />
                </span>
              </span>
            </a>
          </Reveal>
        </div>

        {/* cinta de colores */}
        <div className="mt-6 flex h-2 overflow-hidden">
          {BRAND_NAMES.map((name) => (
            <span
              key={name}
              className="h-full flex-1 transition-all duration-500 hover:flex-[2]"
              style={{ backgroundColor: BRAND_STYLES[name].color }}
              title={BRAND_STYLES[name].name}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
