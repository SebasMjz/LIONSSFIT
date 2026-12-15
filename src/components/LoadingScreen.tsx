import { useEffect, useState } from 'react';
import logoUrl from '../img/logo.png';

interface LoadingScreenProps {
  /** La App lo deja montado y solo cambia esta bandera: así el cierre hace fade en vez de cortar de golpe. */
  open?: boolean;
}

export default function LoadingScreen({ open = true }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const next = Math.min(100, Math.round(((now - start) / 2400) * 100));
      setProgress(next);
      if (next < 100) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-black p-5 text-white transition-opacity duration-500 sm:p-8 ${
        open ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!open}
    >
      <div className="flex items-center justify-between">
        <img src={logoUrl} alt="Leozma" className="h-16 w-auto sm:h-20" />
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">Bolivia / 2026</span>
      </div>

      <div>
        <p className="font-display text-[17vw] leading-[0.8] tracking-[-0.08em] sm:text-9xl">
          NO<br />
          <span className="text-white/30">EXCUSES.</span>
        </p>
        <div className="mt-8 flex items-center gap-4">
          <div className="h-px flex-1 bg-white/20">
            <div className="h-full bg-white transition-all duration-100" style={{ width: `${progress}%` }} />
          </div>
          <span className="w-9 text-right text-xs font-bold">{progress}%</span>
        </div>
      </div>

      <div className="flex justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
        <span>Loading selected pieces</span>
        <span>Scroll / explore / repeat</span>
      </div>
    </div>
  );
}
