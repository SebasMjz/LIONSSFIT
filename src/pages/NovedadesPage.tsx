import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarClock, Sparkles } from 'lucide-react';
import { formatBs, type Product } from '../data/catalog';
import { brandStyle, dropStyle, productAccent } from '../data/theme';
import { useCatalog } from '../state/CatalogContext';
import SmartImage from '../components/SmartImage';
import Reveal from '../components/Reveal';

function useCountdown(target: Date) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const diff = Math.max(0, target.getTime() - now);
  return {
    dias: Math.floor(diff / 86400000),
    horas: Math.floor((diff / 3600000) % 24),
    minutos: Math.floor((diff / 60000) % 60),
    segundos: Math.floor((diff / 1000) % 60),
  };
}

/** Próximo viernes 20:00 como fecha del siguiente drop. */
function nextDropDate() {
  const date = new Date();
  const day = date.getDay();
  const daysUntilFriday = (5 - day + 7) % 7;
  date.setDate(date.getDate() + daysUntilFriday);
  date.setHours(20, 0, 0, 0);
  if (date.getTime() <= Date.now()) date.setDate(date.getDate() + 7);
  return date;
}

export default function NovedadesPage({ onPreview }: { onPreview: (product: Product) => void }) {
  const { products, drops } = useCatalog();
  const [drop, setDrop] = useState<string>('todos');
  const countdown = useCountdown(nextDropDate());

  const fresh = useMemo(() => {
    const list = products.filter((product) => product.tag || product.drop === drops[0]);
    if (drop === 'todos') return list;
    return list.filter((product) => product.drop === drop);
  }, [drop, products, drops]);

  const heroProducts = products.filter((product) => product.tag === 'Nuevo').slice(0, 3);

  return (
    <main className="bg-white pt-20 text-black">
      {/* cinta de color */}
      <div className="flex h-1.5">
        {drops.map((name) => (
          <span key={name} className="h-full flex-1" style={{ backgroundColor: dropStyle(name).color }} />
        ))}
      </div>

      {/* cabecera de la vista */}
      <section className="relative overflow-hidden bg-[#f3f3ef] py-16 sm:py-24">
        <div className="absolute -left-20 top-10 h-72 w-72 rounded-full border-[26px] border-brand-volt/70" />
        <div className="absolute -right-16 bottom-[-7rem] h-72 w-72 rounded-full border-[34px] border-brand-coral/40" />

        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <Reveal>
            <a href="/" className="group inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-black/50 transition hover:text-black">
              <ArrowLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-1" /> Volver al inicio
            </a>

            <div className="mt-7 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <h1 className="font-display text-[17vw] leading-[0.76] tracking-[-0.08em] sm:text-8xl lg:text-[9rem]">
                NOVE<span className="text-black/25">DADES.</span>
              </h1>
              <div className="max-w-sm">
                <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.3em] text-black/50">
                  <Sparkles className="h-3.5 w-3.5" /> Vista dedicada / 2026
                </p>
                <p className="mt-4 text-base leading-relaxed text-black/65">
                  Todo lo que llegó esta semana, en un solo lugar. Filtrá por drop y mirá cada pieza antes de
                  que se acabe.
                </p>
                <a href="/tienda" className="group mt-6 inline-flex items-center gap-3 bg-black px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-black/80">
                  Ir a la tienda <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </a>
              </div>
            </div>
          </Reveal>

          {/* destacadas + countdown */}
          <div className="mt-14 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
            <div className="grid grid-cols-3 gap-3">
              {heroProducts.map((product, index) => (
                <Reveal key={product.id} delay={index * 90}>
                  <button onClick={() => onPreview(product)} className="group block w-full text-left">
                    <div className="relative aspect-[0.8] overflow-hidden bg-[#f1f1ef]">
                      <span
                        className="absolute inset-x-0 top-0 z-10 h-1.5"
                        style={{ backgroundColor: productAccent(product) }}
                        aria-hidden="true"
                      />
                      <SmartImage
                        src={product.image}
                        alt={product.name}
                        placeholder={productAccent(product)}
                        className="absolute inset-0 h-full w-full"
                        imgClassName="grayscale-[0.14] transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
                      />
                      <span className="absolute left-2 top-2 bg-white px-2 py-1 text-[9px] font-bold uppercase tracking-widest">
                        {product.tag}
                      </span>
                    </div>
                    <p className="mt-2 truncate text-[13px] font-semibold">{product.name}</p>
                    <p className="font-display text-sm">{formatBs(product.price)}</p>
                  </button>
                </Reveal>
              ))}
            </div>

            <Reveal delay={200}>
              <div className="flex h-full flex-col justify-between bg-black p-6 text-white">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                  <CalendarClock className="h-4 w-4" /> Próximo drop en
                </div>
                <div className="mt-6 grid grid-cols-4 gap-2">
                  {[
                    { value: countdown.dias, label: 'días' },
                    { value: countdown.horas, label: 'hrs' },
                    { value: countdown.minutos, label: 'min' },
                    { value: countdown.segundos, label: 'seg' },
                  ].map((unit) => (
                    <div key={unit.label} className="bg-white/10 px-1 py-3 text-center">
                      <p className="font-display text-2xl tabular-nums leading-none sm:text-3xl">
                        {String(unit.value).padStart(2, '0')}
                      </p>
                      <p className="mt-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white/45">
                        {unit.label}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="mt-6 text-sm leading-relaxed text-white/60">
                  Cada viernes soltamos piezas nuevas. Los drops anteriores se agotan y no vuelven.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* filtros por drop */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-5">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setDrop('todos')}
                className={`px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] transition ${drop === 'todos' ? 'bg-black text-white' : 'bg-[#f3f3ef] text-black/60 hover:bg-black/10'}`}
              >
                Todos
              </button>
              {drops.map((item) => {
                const style = dropStyle(item);
                const active = drop === item;
                return (
                  <button
                    key={item}
                    onClick={() => setDrop(item)}
                    className="flex items-center gap-2 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] transition"
                    style={{
                      backgroundColor: active ? style.color : '#f3f3ef',
                      color: active ? '#0A0A0B' : 'rgba(0,0,0,0.6)',
                    }}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: style.color }} />
                    {style.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-black/45">{fresh.length} prendas</p>
          </div>

          {fresh.length > 0 ? (
            <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
              {fresh.map((product, index) => {
                const style = brandStyle(product.brand);
                return (
                  <Reveal key={product.id} delay={Math.min(index * 60, 420)}>
                    <button onClick={() => onPreview(product)} className="group block w-full text-left">
                      <div className="relative aspect-[0.78] overflow-hidden bg-[#f1f1ef]">
                        <SmartImage
                          src={product.image}
                          alt={product.name}
                          placeholder={style.color}
                          className="absolute inset-0 h-full w-full"
                          imgClassName="grayscale-[0.2] transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
                        />
                        <span
                          className="absolute left-3 top-3 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest"
                          style={{ backgroundColor: productAccent(product) }}
                        >
                          {product.tag ?? 'Nuevo'}
                        </span>
                        <span className="absolute inset-x-0 bottom-0 translate-y-full bg-black px-3 py-3 text-center text-[10px] font-bold uppercase tracking-[0.15em] text-white transition duration-300 group-hover:translate-y-0">
                          Ver prenda
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 pt-3 text-[9px] font-bold uppercase tracking-[0.14em] text-black/45">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: style.color }} />
                        {product.brand}
                      </div>
                      <h3 className="mt-1.5 truncate text-sm font-semibold">{product.name}</h3>
                      <p className="mt-1 font-display text-base">{formatBs(product.price)}</p>
                    </button>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <div className="py-24 text-center">
              <p className="font-display text-3xl">ESE DROP YA SE AGOTÓ</p>
              <p className="mt-3 text-sm text-black/55">Probá con otro drop, llegaron piezas nuevas esta semana.</p>
              <button onClick={() => setDrop('todos')} className="mt-6 bg-black px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white">
                Ver todas
              </button>
            </div>
          )}

          {/* salida a la tienda */}
          <Reveal>
            <div className="mt-16 flex flex-col items-start justify-between gap-6 bg-[#f3f3ef] p-7 sm:flex-row sm:items-center sm:p-10">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-black/45">Siguiente vista</p>
                <h2 className="mt-3 font-display text-4xl leading-[0.9] tracking-[-0.05em] sm:text-5xl">
                  TODO EL CATÁLOGO<span className="text-black/25">.</span>
                </h2>
                <p className="mt-3 max-w-md text-sm text-black/60">
                  27 prendas, 7 marcas, filtros por género, marca, categoría y drop.
                </p>
              </div>
              <a
                href="/tienda"
                className="group relative inline-flex shrink-0 items-center gap-4 overflow-hidden bg-black px-8 py-5 text-xs font-bold uppercase tracking-[0.2em] text-white transition hover:text-black"
              >
                <span
                  className="absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                  style={{ backgroundColor: '#4C6FFF' }}
                  aria-hidden="true"
                />
                <span className="relative">Abrir la tienda</span>
                <ArrowRight className="relative h-4 w-4 transition group-hover:translate-x-1.5" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
