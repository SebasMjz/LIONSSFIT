import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

/**
 * Primitivas visuales del panel: botones, campos, modales y toasts.
 * Paleta clara (fondo blanco/gris) manteniendo los acentos de marca
 * (volt, electric, coral…) para el "juego de colores" de la tienda.
 *
 * Regla para los paneles: texto negro (principal) / black/60 (secundario) /
 * black/40 (terciario), fondos blancos, bordes black/10. Nada de text-white
 * ni bg-ink-* dentro del panel.
 */

export const btnPrimary =
  'inline-flex h-11 items-center justify-center gap-2 bg-brand-volt px-5 text-xs font-bold uppercase tracking-[0.16em] text-ink-950 transition hover:bg-ink-950 hover:text-brand-volt disabled:cursor-not-allowed disabled:opacity-40';

export const btnGhost =
  'inline-flex h-11 items-center justify-center gap-2 border border-black/15 bg-white px-5 text-xs font-bold uppercase tracking-[0.16em] text-black/70 transition hover:border-black hover:text-black disabled:cursor-not-allowed disabled:opacity-40';

export const btnDanger =
  'inline-flex h-9 items-center justify-center gap-2 border border-red-200 bg-white px-4 text-[11px] font-bold uppercase tracking-[0.16em] text-red-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white';

export const btnIcon =
  'inline-flex h-9 w-9 items-center justify-center border border-black/10 bg-white text-black/55 transition hover:border-black/30 hover:text-black';

export const fieldCls =
  'h-11 w-full border border-black/15 bg-white px-3 text-sm text-black outline-none transition placeholder:text-black/35 focus:border-black';

export const labelCls = 'mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-black/45';

/** Caja blanca estándar (tarjetas, tablas, bloques). */
export const cardCls = 'border border-black/10 bg-white';

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[11px] leading-relaxed text-black/45">{hint}</span>}
    </label>
  );
}

/** Toast de confirmación (guardado / eliminado). */
export function useToast() {
  const [message, setMessage] = useState<string | null>(null);

  const notify = useCallback((text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage((current) => (current === text ? null : current)), 2600);
  }, []);

  const node = message ? (
    <div className="fixed bottom-6 left-1/2 z-[95] -translate-x-1/2 animate-riseIn border border-black/10 bg-white px-5 py-3 text-sm font-medium text-black shadow-2xl sm:left-auto sm:right-6 sm:translate-x-0">
      {message}
    </div>
  ) : null;

  return { notify, node };
}

interface ModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}

export function Modal({ open, title, subtitle, onClose, children, footer, width = 'max-w-2xl' }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center overflow-y-auto sm:items-center sm:p-4">
      <button aria-label="Cerrar" onClick={onClose} className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" />
      <div className={`relative w-full ${width} animate-popIn border border-black/10 bg-white shadow-2xl sm:my-8`}>
        <div className="flex items-start justify-between gap-4 border-b border-black/10 px-6 py-5">
          <div>
            <h3 className="font-display text-lg leading-none text-black">{title}</h3>
            {subtitle && <p className="mt-2 text-xs text-black/50">{subtitle}</p>}
          </div>
          <button onClick={onClose} aria-label="Cerrar" className={btnIcon}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[64vh] overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-3 border-t border-black/10 px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

interface ConfirmProps {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function Confirm({ open, title, message, confirmLabel = 'Eliminar', onConfirm, onCancel }: ConfirmProps) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      width="max-w-md"
      footer={
        <>
          <button onClick={onCancel} className={btnGhost}>Cancelar</button>
          <button
            onClick={onConfirm}
            className="inline-flex h-11 items-center justify-center gap-2 bg-red-500 px-5 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-red-600"
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-black/65">{message}</p>
    </Modal>
  );
}

/** Cabecera estándar de cada sección del panel. */
export function SectionHeader({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 border-b border-black/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl leading-none tracking-[-0.03em] text-black sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-xl text-sm text-black/50">{subtitle}</p>
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </div>
  );
}

/**
 * Caja de estadística del resumen: número en negro + barra de acento de color
 * (los acentos de marca no tienen contraste suficiente como texto sobre blanco).
 */
export function Stat({ label, value, hint, accent = '#B9FF52' }: { label: string; value: string; hint?: string; accent?: string }) {
  return (
    <div className="border border-black/10 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/45">{label}</p>
        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
      </div>
      <p className="mt-3 font-display text-3xl leading-none text-black">{value}</p>
      {hint && <p className="mt-2 text-xs text-black/45">{hint}</p>}
    </div>
  );
}

export function Chip({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${className}`}>
      {children}
    </span>
  );
}
