import logoUrl from '../img/wordmark.png';

interface LoadingScreenProps {
  /** La App lo deja montado y solo cambia esta bandera: así el cierre hace fade en vez de cortar de golpe. */
  open?: boolean;
}

/**
 * Carga de entrada mínima: solo el logo, sin barra de progreso falsa
 * ni tipografía gigante — se cierra en ~1s para que nada parezca colgado.
 */
export default function LoadingScreen({ open = true }: LoadingScreenProps) {
  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-black transition-opacity duration-400 ${
        open ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!open}
    >
       <img src={logoUrl} alt="LIONSSFIT" className="lz-fade w-64 sm:w-72" />
    </div>
  );
}
