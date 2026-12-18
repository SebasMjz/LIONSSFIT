import { useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  /** Color de fondo mientras la imagen carga (sirve de placeholder). */
  placeholder?: string;
  className?: string;
  imgClassName?: string;
  /** Marca la imagen como decorativa y no muestra el shimmer. */
  eager?: boolean;
}

/**
 * Imagen con estado de carga visible: mientras descarga se muestra un
 * placeholder con shimmer y la imagen entra con fade.
 */
export default function SmartImage({ src, alt, placeholder = '#ececea', className = '', imgClassName = '', eager = false }: SmartImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <span className={`relative block overflow-hidden ${className}`} style={{ backgroundColor: placeholder }}>
       {!loaded && !failed && <span className="absolute inset-0 lz-shimmer-light" aria-hidden="true" />}
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-all duration-700 ${loaded ? 'scale-100 opacity-100 blur-0' : 'scale-105 opacity-0 blur-md'} ${imgClassName}`}
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#f2f2f0,#e4e4e0)] text-[10px] font-bold uppercase tracking-[0.2em] text-black/35">
           LIONSSFIT
        </span>
      )}
    </span>
  );
}
