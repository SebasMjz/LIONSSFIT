import { ArrowUpRight } from 'lucide-react';
import beigePhoto from '../img/Screenshot 2026-12-17 211844.png';
import blackPhoto from '../img/Screenshot 2026-12-17 211914.png';
import pinkPhoto from '../img/Screenshot 2026-12-17 212040.png';
import Reveal from './Reveal';
import AnimatedText from './AnimatedText';

/** Universo editorial de la marca y sus colecciones. */
export default function BrandsSection() {
  return (
     <section id="marcas" className="relative overflow-hidden border-t border-black/10 bg-[#e8e4db] py-20 text-[#20282c] sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal>
           <div className="flex flex-col justify-between gap-6 border-b border-black/20 pb-8 sm:flex-row sm:items-end">
            <div>
               <p className="text-[11px] font-bold uppercase tracking-[0.34em] text-[#9b6752]">
                 LIONSSFIT / nuestra esencia
              </p>
              <h2 className="mt-3 font-display text-5xl leading-[0.85] tracking-[-0.07em] sm:text-7xl">
                  <AnimatedText text="UNA MARCA." /><br />
                  <AnimatedText text="MIL FORMAS DE SER." className="text-[#788481]" delay={120} />
              </h2>
            </div>
            <div className="max-w-sm">
               <p className="text-sm leading-relaxed text-black/65">
                 Diseñamos prendas que mezclan actitud, comodidad y calidad. Para entrenar,
                 para salir y para sentirte vos en cada momento.
              </p>
                 <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-black/60">Diseño propio · Detalles que importan</p>
            </div>
          </div>
        </Reveal>

         <div className="mt-10 grid gap-4 sm:grid-cols-3 sm:items-start sm:gap-5 lg:grid-cols-[1.1fr_0.95fr_0.95fr]">
           {[
             { photo: beigePhoto, title: 'EVERYDAY', detail: 'Comodidad en cada detalle', link: '/tienda' },
             { photo: blackPhoto, title: 'AFTER HOURS', detail: 'Estilo que se mueve con vos', link: '/novedades' },
              { photo: pinkPhoto, title: 'STUDIO', detail: 'Tu versión más auténtica', link: '/estudio' },
           ].map((item, index) => (
             <Reveal key={item.title} delay={index * 90}>
                <a href={item.link} className={`group relative block overflow-hidden bg-[#303533] text-white ${index === 0 ? 'aspect-[0.78]' : index === 1 ? 'aspect-[0.83] sm:mt-12' : 'aspect-[0.83] sm:mt-6'}`}>
                  <img src={item.photo} alt={item.title} loading="lazy" className="h-full w-full object-cover transition duration-1000 ease-out group-hover:scale-105 group-hover:brightness-75" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <span className="absolute left-5 top-5 border border-white/70 px-2.5 py-1.5 text-[10px] font-bold tracking-[0.15em]">0{index + 1}</span>
                 <span className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                   <span><span className="block text-[10px] uppercase tracking-[0.22em] text-white/70">{item.detail}</span><span className="mt-2 block font-display text-3xl">{item.title}</span></span>
                   <ArrowUpRight className="h-6 w-6" />
                 </span>
               </a>
             </Reveal>
           ))}
        </div>

      </div>
    </section>
  );
}
