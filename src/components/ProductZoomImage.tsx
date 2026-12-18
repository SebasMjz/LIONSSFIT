import { useRef, useState, type PointerEvent } from 'react';

/** Zoom dentro de la fotografía: cursor en escritorio, toque y arrastre en móvil. */
export default function ProductZoomImage({ src, alt }: { src: string; alt: string }) {
  const [hovered, setHovered] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const pointerType = useRef('');
  const touchStart = useRef({ x: 0, y: 0 });
  const dragged = useRef(false);
  const active = hovered || zoomed;

  const moveTo = (event: PointerEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setPosition({
      x: Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100)),
    });
  };

  return (
    <button
      type="button"
      className={`absolute inset-0 block h-full w-full overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#20364a] ${active ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
      aria-label={zoomed ? `Alejar ${alt}` : `Ampliar ${alt}`}
      aria-pressed={zoomed}
      style={{ touchAction: zoomed ? 'none' : 'pan-y' }}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
          setHovered(true);
          moveTo(event);
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse' || event.pointerType === 'pen') setHovered(false);
      }}
      onPointerDown={(event) => {
        pointerType.current = event.pointerType;
        dragged.current = false;
        touchStart.current = { x: event.clientX, y: event.clientY };
        if (event.pointerType === 'touch') moveTo(event);
      }}
      onPointerMove={(event) => {
        if (event.pointerType === 'mouse' || event.pointerType === 'pen' || (event.pointerType === 'touch' && zoomed)) moveTo(event);
        if (event.pointerType === 'touch' && zoomed && Math.hypot(event.clientX - touchStart.current.x, event.clientY - touchStart.current.y) > 8) {
          dragged.current = true;
        }
      }}
      onClick={(event) => {
        if (pointerType.current === 'touch' && dragged.current) return;
        if (pointerType.current === 'touch' || event.detail === 0) setZoomed((current) => !current);
      }}
    >
      <span className="lz-fade absolute inset-0 block">
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="h-full w-full select-none object-cover transition-transform duration-200 ease-out motion-reduce:transition-none"
          style={{ transform: active ? 'scale(2.25)' : 'scale(1)', transformOrigin: `${position.x}% ${position.y}%` }}
        />
      </span>
    </button>
  );
}
