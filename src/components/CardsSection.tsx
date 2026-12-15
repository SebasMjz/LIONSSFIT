import { ArrowUpRight, CreditCard, Star, TrendingUp } from 'lucide-react';
import { POINTS_CARDS, formatBs } from '../data/catalog';
import Reveal from './Reveal';

export default function CardsSection({ onBuy }: { onBuy: (cardId: string) => void }) {
  return (
    <section id="puntos" className="bg-[#f6f6f4] py-20 text-black sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal><div className="flex flex-col justify-between gap-5 border-b border-black pb-8 sm:flex-row sm:items-end"><div><p className="text-[11px] font-bold uppercase tracking-[0.3em] text-black/50">Leozma points</p><h2 className="mt-3 font-display text-5xl leading-[0.85] tracking-[-0.06em] sm:text-7xl">COMPRA.<br /><span className="text-black/30">ACUMULA.</span></h2></div><p className="max-w-sm text-sm leading-relaxed text-black/60">Convierte tus compras en beneficios. Elige tu tarjeta y empieza a sumar puntos desde el primer pedido.</p></div></Reveal>
        <div className="mt-10 grid gap-px border border-black/10 bg-black/10 md:grid-cols-3">
          {POINTS_CARDS.map((card, index) => <Reveal key={card.id} delay={index * 100}><article className="group flex h-full flex-col bg-white p-5 transition hover:bg-black hover:text-white sm:p-7"><div className={`relative h-40 overflow-hidden bg-gradient-to-br ${index === 0 ? 'from-zinc-300 to-zinc-700' : index === 1 ? 'from-zinc-700 to-black' : 'from-zinc-500 via-black to-black'} p-5 text-white`}><div className="absolute -right-8 -top-16 h-44 w-44 rounded-full border border-white/20" /><div className="relative flex h-full flex-col justify-between"><div className="flex items-center justify-between"><span className="font-display text-xs tracking-[0.25em]">LEOZMA</span><CreditCard className="h-5 w-5" /></div><p className="font-display text-2xl">{card.name.toUpperCase()}</p><div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-white/65"><span>•••• 420{index + 1}</span><Star className="h-3.5 w-3.5" /></div></div></div><div className="mt-6 flex items-center justify-between"><span className="font-display text-3xl">{card.points.toLocaleString('es-BO')} <small className="font-body text-xs font-bold uppercase tracking-widest text-black/45 group-hover:text-white/45">pts</small></span><TrendingUp className="h-5 w-5" /></div><ul className="mt-5 flex-1 space-y-2 border-t border-black/10 pt-5 group-hover:border-white/15">{card.perks.map((perk) => <li key={perk} className="text-sm text-black/60 group-hover:text-white/65">— {perk}</li>)}</ul><button onClick={() => onBuy(card.id)} className="mt-7 flex items-center justify-between border-t border-black pt-4 text-left text-xs font-bold uppercase tracking-[0.16em] group-hover:border-white"><span>Comprar por {formatBs(card.price)}</span><ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-1 group-hover:-translate-y-1" /></button></article></Reveal>)}
        </div>
      </div>
    </section>
  );
}
