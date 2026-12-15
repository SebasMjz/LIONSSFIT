import { useState } from 'react';
import { ArrowLeft, ArrowRight, MousePointerClick, RotateCw, Shapes } from 'lucide-react';
import GarmentStudio from '../components/GarmentStudio';
import { GARMENTS, type GarmentDef } from '../data/garments';
import { brandStyle } from '../data/theme';
import Reveal from '../components/Reveal';

const STEPS = [
  {
    icon: MousePointerClick,
    title: 'Arrastrá y girá',
    text: 'Mové la prenda con el mouse o el dedo: frente, perfil, reverso y todo lo que quieras en medio.',
  },
  {
    icon: RotateCw,
    title: 'Elegí el ángulo',
    text: 'Botones de vista rápida para pasar del frente al 3/4 y al reverso sin pelearte con el control.',
  },
  {
    icon: Shapes,
    title: 'Cambiá color y corte',
    text: 'Ocho colores, cinco siluetas y el ajuste de marca para cambiar la identidad de la pieza al instante.',
  },
];

export default function StudioPage() {
  const [active, setActive] = useState<GarmentDef>(GARMENTS[0]);
  const style = brandStyle(active.brand);

  return (
    <main className="bg-white pt-20 text-black">
      {/* cabecera */}
      <section className="relative overflow-hidden border-b border-black/10 bg-[#f3f3ef] py-14 sm:py-20">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[30px] border-brand-volt/60" />
        <div className="absolute -left-16 bottom-[-6rem] h-64 w-64 rounded-full border-[26px] border-brand-violet/40" />

        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <Reveal>
            <a
              href="/"
              className="group inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-black/50 transition hover:text-black"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-1" /> Volver al inicio
            </a>

            <div className="mt-7 flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-black/50">
                  Leozma studio / modelos interactivos
                </p>
                <h1 className="mt-4 font-display text-[16vw] leading-[0.78] tracking-[-0.08em] sm:text-8xl lg:text-[8.5rem]">
                  MÍRALA<br />
                  <span className="text-black/25">EN 3D.</span>
                </h1>
              </div>
              <div className="max-w-sm">
                <p className="text-base leading-relaxed text-black/65">
                  Cinco prendas modeladas en 3D, listas para girar, pintar y mirar desde cualquier ángulo
                  antes de que lleguen a tu casa.
                </p>
                <a
                  href="/tienda"
                  className="group mt-6 inline-flex items-center gap-3 bg-black px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-black/80"
                >
                  Ver en la tienda <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* visor + panel editorial */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
            {/* min-w-0: evita que el visor "revente" la columna en móvil */}
            <Reveal className="min-w-0">
              <GarmentStudio initial={active.id} onChange={setActive} />
            </Reveal>

            <Reveal delay={140} className="min-w-0">
              <div className="flex h-full flex-col justify-between border border-black/10 bg-[#f6f6f4] p-6 sm:p-8">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-black/45">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: style.color }} />
                      {style.name} / {style.tagline}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/35">
                      {String(GARMENTS.findIndex((item) => item.id === active.id) + 1).padStart(2, '0')} / 0{GARMENTS.length}
                    </span>
                  </div>

                  <h2 className="mt-7 font-display text-4xl leading-[0.9] tracking-[-0.05em] sm:text-5xl">
                    {active.label.toUpperCase()}
                  </h2>

                  <p className="mt-5 text-sm leading-relaxed text-black/60">
                    Modelo interactivo construido para que veas el corte, el volumen y cómo cae la pieza.
                    Arrastrá para girar, usá la rueda para acercarte y probá los colores de la temporada.
                  </p>

                  <div className="mt-7 grid grid-cols-2 gap-px bg-black/10">
                    <div className="bg-white p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/45">Desde</p>
                      <p className="mt-1.5 font-display text-2xl">Bs {active.price}</p>
                    </div>
                    <div className="bg-white p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/45">Familia</p>
                      <p className="mt-1.5 font-display text-2xl capitalize">{active.family}</p>
                    </div>
                  </div>

                  <ul className="mt-6 space-y-2 border-t border-black/10 pt-5 text-xs text-black/60">
                    <li>— Ropa original, pedido directo</li>
                    <li>— Envíos a todo Bolivia</li>
                    <li>— Tallas XS a XL según disponibilidad</li>
                  </ul>
                </div>

                <a
                  href="/tienda"
                  className="group relative mt-8 inline-flex items-center justify-between gap-4 overflow-hidden bg-black px-6 py-5 text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:text-black"
                >
                  <span
                    className="absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                    style={{ backgroundColor: style.color }}
                    aria-hidden="true"
                  />
                  <span className="relative">Comprar en la tienda</span>
                  <ArrowRight className="relative h-4 w-4 transition group-hover:translate-x-1.5" />
                </a>
              </div>
            </Reveal>
          </div>

          {/* cómo se usa */}
          <div className="mt-14 grid gap-px border border-black/10 bg-black/10 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <Reveal key={step.title} delay={index * 90}>
                <div className="h-full bg-white p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black text-white">
                      <step.icon className="h-5 w-5" />
                    </span>
                    <span className="font-display text-2xl text-black/20">0{index + 1}</span>
                  </div>
                  <h3 className="mt-5 font-display text-xl tracking-[-0.03em]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-black/55">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
