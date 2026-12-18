import { ArrowDown, ArrowRight } from 'lucide-react';
import type { Product } from '../data/catalog';
import ShopSection from './ShopSection';
import Reveal from './Reveal';
import AnimatedText from './AnimatedText';
import editorialPhoto from '../img/Screenshot 2026-12-17 211914.png';

export default function StorePage({ onPreview, onQuickAdd }: { onPreview: (product: Product) => void; onQuickAdd: (product: Product) => void }) {
  return (
    <main className="bg-white pt-20 text-[#171719]">
      <section className="relative isolate overflow-hidden bg-[#252c2f] text-white">
        <div className="absolute inset-y-0 right-0 w-full sm:w-3/5">
          <img src={editorialPhoto} alt="Prenda LIONSSFIT de la colección" className="h-full w-full object-cover object-[center_30%] opacity-65 sm:opacity-100" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#252c2f] via-[#252c2f]/90 to-[#252c2f]/5" />
        <div className="relative mx-auto flex min-h-[540px] max-w-7xl flex-col justify-center px-5 py-20 lg:px-8">
          <Reveal>
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#d9bda4]">LIONSSFIT / Colección actual</p>
            <h1 className="mt-7 max-w-3xl font-display text-[15vw] leading-[0.85] tracking-[-0.07em] sm:text-[7rem]"><AnimatedText text="TU FIT." /><br /><AnimatedText text="TU FORMA." className="text-white/75" delay={120} /></h1>
            <p className="mt-7 max-w-sm text-sm leading-relaxed text-white/80">Cada pieza tiene su momento. Descubrí las prendas y encontrá la que va con vos.</p>
            <a href="#catalogo" className="group mt-8 inline-flex items-center gap-3 border-b border-white pb-2 text-xs font-bold uppercase tracking-[0.17em] transition hover:gap-5">Explorar la colección <ArrowDown className="h-4 w-4" /></a>
          </Reveal>
        </div>
        <div className="absolute bottom-0 left-0 h-1 w-24 bg-[#b8755a]" aria-hidden="true" />
      </section>

      <div id="catalogo">
        <ShopSection onPreview={onPreview} onQuickAdd={onQuickAdd} />
      </div>

      {/* cierre */}
      <section className="bg-[#252528] py-16 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 sm:flex-row sm:items-end lg:px-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/45">
              ¿No encontraste lo que buscas?
            </p>
            <h2 className="mt-3 font-display text-4xl tracking-[-0.06em] sm:text-6xl">
               ENCONTRÁ TU ESTILO<span className="text-white/35">.</span>
            </h2>
            <p className="mt-3 max-w-md text-sm text-white/55">
               ¿Necesitás ayuda con tallas o con tu pedido? Hablemos.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://wa.me/59176355469"
              target="_blank"
              rel="noreferrer"
               className="inline-flex items-center gap-3 bg-white px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-black transition hover:bg-zinc-300"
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
