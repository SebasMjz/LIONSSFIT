import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Reveal from './Reveal';

interface Clip {
  id: string;
  youtubeId: string;
  start?: number;
  end?: number;
  poster: string;
  title: string;
  meta: string;
  span?: string;
}

const ytPoster = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

const CLIPS: Clip[] = [
  {
    id: 'c1',
    youtubeId: 'wnzZTY2d05w',
    start: 20,
    end: 50,
    poster: ytPoster('wnzZTY2d05w'),
    title: 'Gymshark Onyx V5',
    meta: 'Drop / Gymshark',
    span: 'sm:col-span-2 sm:row-span-2',
  },
  {
    id: 'c2',
    youtubeId: 'MchKdKyfdg4',
    start: 150,
    end: 180,
    poster: ytPoster('MchKdKyfdg4'),
    title: 'Darc Sport Try On',
    meta: 'Drop / Wellness collection',
  },
  {
    id: 'c3',
    youtubeId: '2vDxgfENuBw',
    start: 380,
    end: 410,
    poster: ytPoster('2vDxgfENuBw'),
    title: 'Analis Cruz x Gymshark',
    meta: 'Colección / Try on',
  },
];

function ClipCard({ clip, index }: { clip: Clip; index: number }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [playing, setPlaying] = useState(false);

  const sendCommand = (func: 'playVideo' | 'pauseVideo' | 'mute') => {
    iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*');
  };

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            sendCommand('playVideo');
            setPlaying(true);
          } else {
            sendCommand('pauseVideo');
            setPlaying(false);
          }
        });
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const end = clip.end ? `&end=${clip.end}` : '';
  const src = `https://www.youtube.com/embed/${clip.youtubeId}?autoplay=0&mute=1&controls=0&loop=1&playlist=${clip.youtubeId}&playsinline=1&start=${clip.start ?? 0}${end}&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&enablejsapi=1`;

  return (
    <div
      ref={wrapperRef}
      className={`group relative overflow-hidden bg-black ${clip.span ?? ''}`}
      style={{ animation: `riseIn 0.7s cubic-bezier(0.22,1,0.36,1) ${index * 110}ms both` }}
    >
      {!loaded && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#efefec]">
          <Loader2 className="h-5 w-5 animate-spin text-black/40" style={{ animationDuration: '1.2s' }} />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40">Cargando video</span>
          <span className="h-px w-28 bg-black/10 lz-shimmer" />
        </div>
      )}

      <div className={`relative overflow-hidden bg-black transition-all duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${clip.span ? 'min-h-[280px] sm:min-h-[520px]' : 'min-h-[220px] sm:min-h-[252px]'}`}>
        <iframe
          ref={iframeRef}
          title={clip.title}
          src={src}
          className="pointer-events-none absolute inset-0 h-full w-full"
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => {
            setLoaded(true);
            sendCommand('mute');
            if (playing) sendCommand('playVideo');
          }}
        />
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

      {/* etiqueta */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
        <div className="text-white">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">{clip.meta}</p>
          <p className="mt-1 font-display text-lg leading-none sm:text-xl">{clip.title}</p>
        </div>
        <span className="hidden items-center gap-1.5 bg-white/15 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur sm:flex">
          <span className={`h-1.5 w-1.5 rounded-full ${playing ? 'bg-brand-volt animate-blink' : 'bg-white/50'}`} />
          {playing ? 'En video' : 'Pausado'}
        </span>
      </div>
    </div>
  );
}

export default function VideoReel() {
  return (
    <section id="reels" className="bg-white py-20 text-black sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 border-b border-black pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.34em] text-black/50">Motion / Leozma film</p>
              <h2 className="mt-3 font-display text-5xl leading-[0.85] tracking-[-0.07em] sm:text-7xl">
                SE MUEVE<br />
                <span className="text-black/25">SOLA.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-black/60">
              Ropa de entrenamiento de alto impacto. Se cargan solos cuando los mirás: sin
              botón de play, sin excusas.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CLIPS.map((clip, index) => (
            <ClipCard key={clip.id} clip={clip} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
