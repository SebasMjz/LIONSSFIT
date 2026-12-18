import logoUrl from '../img/wordmark.png';

/**
 * Franja simple entre secciones del home, con el logo como protagonista.
 * Reemplaza a la cinta infinita de marcas, que parecía una pantalla de carga.
 */
export default function LogoBand() {
  return (
    <section className="border-y border-white/10 bg-[#252528] py-10 sm:py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-5 sm:flex-row sm:justify-between lg:px-8">
         <img src={logoUrl} alt="LIONSSFIT" className="w-48 sm:w-56" />
        <p className="text-center text-[10px] font-bold uppercase tracking-[0.3em] text-white/45 sm:text-right">
           Diseño propio · Envíos a toda Bolivia
        </p>
        <span className="flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.3em] text-white/45">
           <span className="h-1.5 w-1.5 bg-white" aria-hidden="true" />
           Hecho para moverse
        </span>
      </div>
    </section>
  );
}
