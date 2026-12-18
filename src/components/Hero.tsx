import { ArrowDown, ArrowUpRight } from 'lucide-react';
import heroPhoto from '../img/Screenshot 2026-12-17 211844.png';
import AnimatedText from './AnimatedText';

export default function Hero() {
  return (
    <section id="top" className="bg-[#e9e6de] pt-16 text-[#20282c]">
      <div className="mx-auto grid max-w-[1600px] lg:min-h-[720px] lg:grid-cols-2">
        <div className="order-2 flex flex-col justify-center px-6 pb-16 pt-14 sm:px-10 lg:order-1 lg:px-[clamp(2.5rem,6vw,7rem)] lg:py-20">
          <p className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.28em] text-[#555d5b]">
            <span className="h-px w-9 bg-[#b8755a]" aria-hidden="true" />
            LIONSSFIT / ropa con identidad
          </p>
           <h1 className="mt-8 font-display text-[clamp(3rem,15vw,3.8rem)] leading-[0.85] tracking-[-0.07em] lg:text-[clamp(3.8rem,7.5vw,7.5rem)]">
            <AnimatedText text="HECHO" className="block" /><AnimatedText text="PARA" className="block" delay={110} /><AnimatedText text="MOVERTE." className="block text-[#a96e56]" delay={200} />
          </h1>
          <p className="mt-8 max-w-md text-base leading-relaxed text-[#4b5453] sm:text-lg">
            Prendas para entrenar, salir y vivir a tu manera. Diseño LIONSSFIT con detalles que se sienten.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-5">
            <a href="/tienda" className="group inline-flex min-h-14 items-center gap-4 bg-[#20364a] px-6 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#304e63]">
              Explorar prendas <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </a>
            <a href="#novedades" className="inline-flex min-h-14 items-center gap-3 border-b border-[#20282c] text-xs font-bold uppercase tracking-[0.16em] transition hover:gap-5">
              Ver novedades <ArrowDown className="h-4 w-4" />
            </a>
          </div>
          <div className="mt-14 flex items-center gap-4 border-t border-[#20282c]/15 pt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#5c6562]">
            <span>Diseño LIONSSFIT</span>
            <span className="h-px w-8 bg-[#b8755a]" aria-hidden="true" />
            Hecho para moverse
          </div>
        </div>
        <div className="relative order-1 min-h-[490px] overflow-hidden bg-[#b5ac9c] lg:order-2 lg:min-h-full">
          <img
            src={heroPhoto}
            alt="Prenda LIONSSFIT en la colección"
            className="hero-drift absolute inset-0 h-full w-full object-cover object-[center_30%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" aria-hidden="true" />
          <div className="absolute bottom-8 left-6 right-6 flex items-end justify-between gap-4 text-white sm:bottom-10 sm:left-10 sm:right-10">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/80">Colección LIONSSFIT</p>
              <p className="mt-2 font-display text-2xl leading-none sm:text-3xl">TU ESTILO, EN MOVIMIENTO.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
