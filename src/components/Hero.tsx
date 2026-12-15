import { ArrowDown, ArrowUpRight, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const HERO_POSTER = 'https://images.pexels.com/photos/14085371/pexels-photo-14085371.jpeg?auto=compress&cs=tinysrgb&h=1300&w=1600';
// Video de fondo directo desde YouTube (Batman Drop / YoungLA), se muestra completo.
const HERO_YT_ID = 'npmWHv_Grsw';
const HERO_VIDEO = `https://www.youtube.com/embed/${HERO_YT_ID}?autoplay=1&mute=1&controls=0&loop=1&playlist=${HERO_YT_ID}&playsinline=1&start=10&end=40&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&enablejsapi=1`;

export default function Hero() {
  const [y, setY] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const raf = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => setY(window.scrollY));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <section id="top" className="relative min-h-[760px] overflow-hidden bg-black text-white sm:min-h-screen">
      {/* VIDEO de fondo (YouTube, inicia en el segundo 20) */}
      <div className="absolute inset-0">
        <img
          src={HERO_POSTER}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${videoReady ? 'opacity-0' : 'opacity-70'}`}
        />
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ transform: `translateY(${y * 0.12}px) scale(1.25)` }}
        >
          <iframe
            title="Leozma hero video"
            src={HERO_VIDEO}
            className={`pointer-events-none absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000 ${videoReady ? 'opacity-70' : 'opacity-0'}`}
            allow="autoplay; encrypted-media; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => setVideoReady(true)}
          />
        </div>
        {/* grano de cine */}
        <div className="lz-noise absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" />
        {/* franjas de color: el blanco manda, el color asoma */}
        <div className="absolute inset-x-0 top-0 h-1.5 flex">
          <span className="h-full flex-1 bg-brand-volt" />
          <span className="h-full flex-1 bg-brand-electric" />
          <span className="h-full flex-1 bg-brand-coral" />
          <span className="h-full flex-1 bg-brand-violet" />
          <span className="h-full flex-1 bg-brand-sun" />
        </div>
      </div>

      <div className="absolute -right-32 top-16 h-96 w-96 rounded-full border border-white/10 animate-spinSlow" />
      <div className="absolute -right-12 top-36 h-64 w-64 rounded-full border border-white/10" />

      <div className="relative z-10 mx-auto flex min-h-[760px] max-w-7xl items-end px-5 pb-24 pt-36 sm:min-h-screen sm:items-center lg:px-8">
        <div className="grid w-full gap-12 lg:grid-cols-[1fr_0.45fr] lg:items-end">
          <div className="max-w-4xl">
            <div
              className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.34em] text-white/60"
              style={{ animation: 'riseIn 0.8s cubic-bezier(0.22,1,0.36,1) 0.05s both' }}
            >
              <span className="h-px w-10 bg-brand-volt" />
              Motion film / selección Bolivia
            </div>

            <h1
              className="mt-7 font-display text-[18vw] leading-[0.78] tracking-[-0.075em] sm:text-8xl lg:text-[9.5rem]"
              style={{ animation: 'riseIn 0.8s cubic-bezier(0.22,1,0.36,1) 0.1s both' }}
            >
              ENTRENA<br />
              <span className="text-white/35">SIN</span> EXCUSAS<span className="text-brand-volt">.</span>
            </h1>

            <p
              className="mt-8 max-w-lg text-base leading-relaxed text-white/70 sm:text-lg"
              style={{ animation: 'riseIn 0.8s cubic-bezier(0.22,1,0.36,1) 0.25s both' }}
            >
              Ropa para entrenar duro, salir fuerte y volver a hacerlo mañana. Drops seleccionados de
              Gymshark, Dfyne, YoungLA y las marcas que traemos para vos.
            </p>

            <div
              className="mt-9 flex flex-wrap gap-3"
              style={{ animation: 'riseIn 0.8s cubic-bezier(0.22,1,0.36,1) 0.4s both' }}
            >
              <a
                href="/tienda"
                className="group relative inline-flex items-center gap-3 overflow-hidden bg-white px-6 py-4 font-display text-sm text-black transition hover:text-black"
              >
                <span
                  className="absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                  style={{ backgroundColor: '#B9FF52' }}
                  aria-hidden="true"
                />
                <span className="relative">EXPLORAR TIENDA</span>
                <ArrowUpRight className="relative h-4 w-4 transition group-hover:translate-x-1 group-hover:-translate-y-1" />
              </a>
              <a
                href="#novedades"
                className="group inline-flex items-center gap-3 border border-white/30 px-6 py-4 text-sm font-bold transition hover:border-white hover:bg-white hover:text-black"
              >
                <Play className="h-4 w-4 fill-current" /> VER NOVEDADES
              </a>
              <a
                href="/estudio"
                className="inline-flex items-center gap-3 px-2 py-4 text-sm font-bold text-white/70 underline decoration-brand-violet decoration-2 underline-offset-8 transition hover:text-white"
              >
                Probar el 3D
              </a>
            </div>
          </div>

          <div
            className="hidden border-l border-white/20 pl-6 lg:block"
            style={{ animation: 'riseIn 0.8s cubic-bezier(0.22,1,0.36,1) 0.5s both' }}
          >
            <div className="flex items-center gap-2 text-white">
              <span className="h-2 w-2 rounded-full bg-brand-volt animate-blink" />
              <span className="text-xs font-bold uppercase tracking-[0.2em]">Nuevo drop</span>
            </div>
            <p className="mt-4 font-display text-4xl leading-none">
              BLACK<br />TRAINING<br />
              <span className="text-white/35">ISSUE 04</span>
            </p>
            <p className="mt-5 text-sm leading-relaxed text-white/55">
              Piezas limitadas para quienes convierten la disciplina en identidad.
            </p>
          </div>
        </div>
      </div>

      {/* estado del video (sin controles) */}
      <div
        className="absolute bottom-6 right-5 z-10 sm:right-8"
        style={{ animation: 'riseIn 0.8s cubic-bezier(0.22,1,0.36,1) 0.7s both' }}
      >
        <span className="hidden items-center gap-2 bg-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/70 backdrop-blur sm:flex">
          <span className={`h-1.5 w-1.5 rounded-full ${videoReady ? 'bg-brand-coral animate-blink' : 'bg-white/40'}`} />
          {videoReady ? 'Film en reproducción' : 'Cargando video…'}
        </span>
      </div>

      <a
        href="#novedades"
        className="absolute bottom-7 left-5 z-10 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/50 transition hover:text-white sm:left-8"
      >
        <ArrowDown className="h-4 w-4 animate-bounce" /> Desliza para entrar
      </a>
    </section>
  );
}
