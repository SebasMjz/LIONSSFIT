import { ArrowUpRight, Gift } from 'lucide-react';
import { formatBs } from '../data/catalog';
import { useCatalog } from '../state/CatalogContext';
import Reveal from './Reveal';

export default function BoxesSection({ onOpen }: { onOpen: (price: number, name: string) => void }) {
  const { boxes } = useCatalog();
  return (
    <section id="cajas" className="bg-white py-20 text-black sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-5 border-b border-black pb-8 sm:flex-row sm:items-end">
            <div><p className="text-[11px] font-bold uppercase tracking-[0.3em] text-black/50">Una apuesta diferente</p><h2 className="mt-3 font-display text-5xl leading-[0.85] tracking-[-0.06em] sm:text-7xl">CAJAS<br /><span className="text-black/30">SORPRESA.</span></h2></div>
            <p className="max-w-sm text-sm leading-relaxed text-black/60">Prendas originales elegidas al azar, con un valor superior al precio de la caja. Descubre qué te toca.</p>
          </div>
        </Reveal>
        <div className="mt-10 grid gap-px border border-black/10 bg-black/10 md:grid-cols-3">
          {boxes.map((box, index) => <Reveal key={box.id} delay={index * 100}>
            <article className={`group flex h-full flex-col bg-[#f6f6f4] p-5 transition hover:bg-white sm:p-7 ${box.featured ? 'outline outline-2 outline-black outline-offset-[-2px]' : ''}`}>
              <div className="relative aspect-[1.25] overflow-hidden bg-black"><img src={box.image} alt={box.name} className="h-full w-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" /><div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" /><div className="absolute bottom-4 left-4 flex items-center gap-2 text-white"><Gift className="h-4 w-4" /><span className="text-[10px] font-bold uppercase tracking-[0.2em]">{box.pieces}</span></div>{box.featured && <span className="absolute right-3 top-3 bg-white px-2 py-1 text-[9px] font-bold uppercase tracking-widest">Más elegida</span>}</div>
              <div className="flex flex-1 flex-col"><div className="mt-6 flex items-start justify-between gap-3"><h3 className="font-display text-2xl leading-none">{box.name}</h3><span className="text-xs text-black/45">0{index + 1}</span></div><ul className="mt-5 flex-1 space-y-2 border-t border-black/10 pt-5">{box.perks.map((perk) => <li key={perk} className="text-sm text-black/65">— {perk}</li>)}</ul><div className="mt-6 flex items-end justify-between"><div><span className="font-display text-2xl">{formatBs(box.price)}</span><span className="ml-2 text-xs text-black/40 line-through">{formatBs(box.value)}</span></div><button onClick={() => onOpen(box.price, box.name)} className="flex h-11 w-11 items-center justify-center rounded-full bg-black text-white transition group-hover:rotate-45" aria-label={`Abrir ${box.name}`}><ArrowUpRight className="h-5 w-5" /></button></div></div>
            </article>
          </Reveal>)}
        </div>
      </div>
    </section>
  );
}
