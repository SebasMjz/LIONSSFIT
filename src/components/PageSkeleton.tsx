/**
 * Esqueleto que se muestra mientras el bundler carga la siguiente vista.
 * Da la sensación de "que se note que cargan elementos".
 */
export default function PageSkeleton({ label = 'Cargando sección' }: { label?: string }) {
  return (
    <main className="min-h-screen bg-white pt-28 text-black">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.3em] text-black/45">
          <span className="h-2 w-2 animate-blink rounded-full bg-brand-electric" />
          {label}
          <span className="h-px flex-1 bg-black/10" />
          <span className="text-black/30">Leozma</span>
        </div>

        <div className="mt-8 h-[16vw] max-h-56 min-h-24 w-full max-w-3xl rounded-sm bg-black/5 lz-shimmer" />

        <div className="mt-6 flex flex-wrap gap-2">
          {[0, 1, 2, 3].map((item) => (
            <span
              key={item}
              className="h-8 w-24 rounded-full bg-black/5 lz-shimmer"
              style={{ animationDelay: `${item * 120}ms` }}
            />
          ))}
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
            <div key={item} className="space-y-3">
              <div
                className="aspect-[0.78] w-full rounded-sm bg-black/5 lz-shimmer"
                style={{ animationDelay: `${item * 90}ms` }}
              />
              <div className="h-3 w-2/3 rounded-full bg-black/5 lz-shimmer" />
              <div className="h-3 w-1/3 rounded-full bg-black/5 lz-shimmer" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
