import { ArrowRight, Box, MoveRight } from 'lucide-react';
import Hero from '../components/Hero';
import NovedadesSection from '../components/NovedadesSection';
import LogoBand from '../components/LogoBand';
import BrandsSection from '../components/BrandsSection';
import CommunitySection from '../components/CommunitySection';
import Reveal from '../components/Reveal';
import AnimatedText from '../components/AnimatedText';
import type { Product } from '../data/catalog';

interface HomeProps {
  onPreview: (product: Product) => void;
}

/** Banda que invita al estudio 3D (vista separada). */
function StudioTeaser() {
  return (
    <section className="relative overflow-hidden bg-[#252528] py-16 text-white sm:py-20">
      <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 lg:flex-row lg:items-center lg:px-8">
        <Reveal>
          <div>
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-white/45">
              <Box className="h-3.5 w-3.5" /> Estudio 3D / nueva vista
            </p>
            <h2 className="mt-4 font-display text-5xl leading-[0.85] tracking-[-0.07em] sm:text-7xl">
              <AnimatedText text="MIRALA" /><br />
              <AnimatedText text="ANTES DE COMPRAR." className="text-white/50" delay={110} />
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-white/60">
               Explorá siluetas, colores y ángulos en nuestro estudio interactivo. Una vista conceptual para elegir tu estilo.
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
               style={{ backgroundColor: '#ffffff' }}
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

export default function Home({ onPreview }: HomeProps) {
  return (
    <main>
      <Hero />
      <NovedadesSection onPreview={onPreview} />
      <LogoBand />
      <BrandsSection />
      <StudioTeaser />
      <CommunitySection />

      {/* salida rápida a la tienda */}
      <section className="border-t border-white/10 bg-[#252528] py-14 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center lg:px-8">
          <p className="max-w-md font-display text-3xl leading-[0.95] tracking-[-0.05em] sm:text-4xl">
            TODO EL CATÁLOGO, EN SU PROPIA VISTA.
          </p>
          <a
            href="/tienda"
             className="group inline-flex items-center gap-3 border-b-2 border-white pb-2 text-xs font-bold uppercase tracking-[0.18em] transition hover:gap-5"
          >
            Ir a la tienda <MoveRight className="h-4 w-4" />
          </a>
        </div>
      </section>
    </main>
  );
}
