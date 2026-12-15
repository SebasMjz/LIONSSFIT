interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  color: string;
  size: number;
}

/**
 * Confeti en un canvas fijo.
 * - Se busca el canvas por id (no por estado del módulo): así no quedan canvas
 *   huérfanos si el módulo se recarga (HMR) o si dos ráfagas se solapan.
 * - Al terminar la ráfaga el canvas se limpia y se **elimina del DOM**,
 *   con un tiempo máximo de seguridad por si el navegador pausa los frames.
 * - El z-index se actualiza en cada ráfaga (antes se quedaba con el del primer uso).
 */
function ensureCanvas(zIndex: number): HTMLCanvasElement {
  let c = document.getElementById('lz-confetti') as HTMLCanvasElement | null;
  if (!c) {
    c = document.createElement('canvas');
    c.id = 'lz-confetti';
    document.body.appendChild(c);
  }
  // tamaño en CSS = viewport real (en HiDPI el atributo va en device px)
  c.style.cssText = `position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:${zIndex};`;
  return c;
}

export function animate(
  id: string,
  opts: { burst?: boolean; colors?: string[]; zIndex?: number } = {},
) {
  if (!opts.burst) return;
  const colors = opts.colors ?? ['#F9D23C', '#F03E1E', '#ffffff'];
  const c = ensureCanvas(opts.zIndex ?? 60);
  const ctx = c.getContext('2d');
  if (!ctx) return;

  // cancela la ráfaga anterior (guardada en el propio canvas, no en el módulo)
  const prevRaf = Number(c.dataset.raf ?? 0);
  if (prevRaf) cancelAnimationFrame(prevRaf);
  const prevKill = Number(c.dataset.kill ?? 0);
  if (prevKill) window.clearTimeout(prevKill);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = Math.round(window.innerWidth * dpr);
  c.height = Math.round(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2.4;
  const parts: Particle[] = Array.from({ length: 140 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 6 + Math.random() * 13;
    return {
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 5,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 5 + Math.random() * 7,
    };
  });

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    const raf = Number(c!.dataset.raf ?? 0);
    if (raf) cancelAnimationFrame(raf);
    const kill = Number(c!.dataset.kill ?? 0);
    if (kill) window.clearTimeout(kill);
    ctx.clearRect(0, 0, c!.width, c!.height);
    c!.remove(); // nada puede quedarse en pantalla
  };

  const tick = () => {
    if (done) return;
    ctx.clearRect(0, 0, c!.width, c!.height);
    let alive = false;
    for (const p of parts) {
      p.vy += 0.28;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      if (p.y < window.innerHeight + 40) alive = true;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    }
    if (alive) {
      c!.dataset.raf = String(requestAnimationFrame(tick));
    } else {
      finish();
    }
  };

  // respaldo: aunque el navegador pause los frames, a los 6s se elimina
  c.dataset.kill = String(window.setTimeout(finish, 6000));
  tick();
}
