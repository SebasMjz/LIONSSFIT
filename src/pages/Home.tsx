import { ArrowRight, Box, MoveRight } from 'lucide-react';
import Hero from '../components/Hero';
import NovedadesSection from '../components/NovedadesSection';
import LogoBand from '../components/LogoBand';
import VideoReel from '../components/VideoReel';
import BrandsSection from '../components/BrandsSection';
import BoxesSection from '../components/BoxesSection';
import CardsSection from '../components/CardsSection';
import CommunitySection from '../components/CommunitySection';
import Reveal from '../components/Reveal';
import type { Product } from '../data/catalog';

interface HomeProps {
  onPreview: (product: Product) => void;
  onOpenBox: (price: number, name: string) => void;
  onBuyCard: (cardId: string) => void;
}

/** Banda que invita al estudio 3D (vista separada). */
function StudioTeaser() {
  return (
    <section className="relative overflow-hidden bg-black py-16 text-white sm:py-20">
      <div className="absolute -left-20 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full border-[28px] border-brand-electric/40" />
      <div className="absolute -right-16 top-6 h-48 w-48 rounded-full border-[22px] border-brand-coral/40" />

      <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 lg:flex-row lg:items-center lg:px-8">
        <Reveal>
          <div>
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-white/45">
              <Box className="h-3.5 w-3.5" /> Estudio 3D / nueva vista
            </p>
            <h2 className="mt-4 font-display text-5xl leading-[0.85] tracking-[-0.07em] sm:text-7xl">
              MIRALA<br />
              <span className="text-white/30">ANTES DE COMPRAR.</span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-white/60">
              Prendas en 3D, diferentes colores y ángulos libres. Una vista real, mira cada detalle.
            </p>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <a
            href="/estudio"
            className="group relative inline-flex items-center gap-4 overflow-hidden border border-white/25 px-8 py-6 text-xs font-bold uppercase tracking-[0.2em] transition hover:text-black"
          >
            <span
              className="absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
              style={{ backgroundColor: '#B9FF52' }}
              aria-hidden="true"
            />
            <span className="relative">Abrir el estudio</span>
            <ArrowRight className="relative h-4 w-4 transition group-hover:translate-x-1.5" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

export default function Home({ onPreview, onOpenBox, onBuyCard }: HomeProps) {
  return (
    <main>
      <Hero />
      <NovedadesSection onPreview={onPreview} />
      <LogoBand />
      <VideoReel />
      <BrandsSection />
      <StudioTeaser />
      <BoxesSection onOpen={onOpenBox} />
      <CardsSection onBuy={onBuyCard} />
      <CommunitySection />

      {/* salida rápida a la tienda */}
      <section className="border-t border-black/10 bg-white py-14">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center lg:px-8">
          <p className="max-w-md font-display text-3xl leading-[0.95] tracking-[-0.05em] sm:text-4xl">
            TODO EL CATÁLOGO, EN SU PROPIA VISTA.
          </p>
          <a
            href="/tienda"
            className="group inline-flex items-center gap-3 border-b-2 border-black pb-2 text-xs font-bold uppercase tracking-[0.18em] transition hover:gap-5"
          >
            Ir a la tienda <MoveRight className="h-4 w-4" />
          </a>
        </div>
      </section>
    </main>
  );
}
