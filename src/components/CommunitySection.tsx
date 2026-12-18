import { ArrowUpRight, ShieldCheck, Truck, Undo2 } from 'lucide-react';
import Reveal from './Reveal';
import AnimatedText from './AnimatedText';
import hoodiePhoto from '../img/Screenshot 2026-12-17 211928.png';
import pinkPhoto from '../img/Screenshot 2026-12-17 212040.png';
import detailPhoto from '../img/Screenshot 2026-12-17 212025.png';

const GUARANTEES = [{ icon: Truck, title: 'Envíos a Bolivia', text: 'Consultá las opciones de entrega al hacer tu pedido.' }, { icon: ShieldCheck, title: 'Calidad en los detalles', text: 'Prendas diseñadas para sentirse bien en cada uso.' }, { icon: Undo2, title: 'Estamos para ayudarte', text: 'Escribinos si tenés dudas sobre tallas o pedidos.' }];

export default function CommunitySection() {
  return (
    <section id="comunidad" className="border-t border-black/10 bg-[#f3f1eb] py-20 text-[#20282c] sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <Reveal>
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#9b6752]">Nuestra esencia / LIONSSFIT</p>
            <h2 className="mt-3 font-display text-5xl leading-[0.86] tracking-[-0.06em] sm:text-7xl">
              <AnimatedText text="HECHO PARA" /><br /><AnimatedText text="SER VOS." className="text-[#788481]" delay={120} />
            </h2>
            <p className="mt-6 max-w-md leading-relaxed text-black/65">
              LIONSSFIT nace de una idea simple: prendas de calidad que se sienten tan bien como se ven. Sin reglas. A tu manera.
            </p>
            <div className="mt-8 space-y-5">
              {GUARANTEES.map((item) => (
                <div key={item.title} className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#c8c4ba] text-[#20364a]"><item.icon className="h-4 w-4" /></span>
                  <div><h3 className="font-bold">{item.title}</h3><p className="mt-1 text-sm text-black/65">{item.text}</p></div>
                </div>
              ))}
            </div>
            <a href="/tienda" className="mt-8 inline-flex items-center gap-2 border-b border-[#20364a] pb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#20364a] transition hover:gap-4">
              Descubrí LIONSSFIT <ArrowUpRight className="h-4 w-4" />
            </a>
          </Reveal>
          <Reveal delay={150}>
            <div className="grid grid-cols-2 gap-3">
              <img src={hoodiePhoto} alt="Hoodie LIONSSFIT" loading="lazy" className="col-span-2 h-72 w-full object-cover object-[center_28%] sm:h-96" />
              <img src={pinkPhoto} alt="Camiseta LIONSSFIT" loading="lazy" className="h-52 w-full object-cover sm:h-64" />
              <img src={detailPhoto} alt="Detalle de prenda LIONSSFIT" loading="lazy" className="h-52 w-full object-cover sm:h-64" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
