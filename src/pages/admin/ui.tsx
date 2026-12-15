import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

/**
 * Primitivas visuales del panel: botones, campos, modales y toasts.
 * Todo en oscuro (ink) para que el panel se sienta "de backend" y no compita
 * con el look blanco de la tienda.
 */

export const btnPrimary =
  'inline-flex h-11 items-center justify-center gap-2 bg-brand-volt px-5 text-xs font-bold uppercase tracking-[0.16em] text-ink-950 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40';

export const btnGhost =
  'inline-flex h-11 items-center justify-center gap-2 border border-white/15 px-5 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:border-white/40 hover:bg-white/5';

export const btnDanger =
  'inline-flex h-9 items-center justify-center gap-2 border border-red-500/40 px-4 text-[11px] font-bold uppercase tracking-[0.16em] text-red-400 transition hover:bg-red-500/15';

export const btnIcon =
  'inline-flex h-9 w-9 items-center justify-center border border-white/15 text-white/70 transition hover:border-white/40 hover:bg-white/5 hover:text-white';

export const fieldCls =
  'h-11 w-full border border-white/15 bg-ink-900 px-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-brand-volt';

export const labelCls = 'mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-white/45';

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[11px] leading-relaxed text-white/35">{hint}</span>}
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
    <div className="fixed bottom-6 left-1/2 z-[95] -translate-x-1/2 animate-riseIn border border-white/10 bg-ink-850 px-5 py-3 text-sm font-medium text-white shadow-2xl sm:left-auto sm:right-6 sm:translate-x-0">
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
      <button aria-label="Cerrar" onClick={onClose} className="fixed inset-0 bg-black/75 backdrop-blur-[2px]" />
      <div className={`relative w-full ${width} animate-popIn border border-white/10 bg-ink-900 shadow-2xl sm:my-8`}>
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <h3 className="font-display text-lg leading-none">{title}</h3>
            {subtitle && <p className="mt-2 text-xs text-white/45">{subtitle}</p>}
          </div>
          <button onClick={onClose} aria-label="Cerrar" className={btnIcon}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[64vh] overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 px-6 py-4">{footer}</div>}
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
      <p className="text-sm leading-relaxed text-white/65">{message}</p>
    </Modal>
  );
}

/** Cabecera estándar de cada sección del panel. */
export function SectionHeader({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl leading-none tracking-[-0.03em] sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-xl text-sm text-white/45">{subtitle}</p>
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </div>
  );
}

/** Caja de estadística del resumen. */
export function Stat({ label, value, hint, accent = '#B9FF52' }: { label: string; value: string; hint?: string; accent?: string }) {
  return (
    <div className="border border-white/10 bg-ink-900 p-5">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">{label}</p>
      <p className="mt-3 font-display text-3xl leading-none" style={{ color: accent }}>{value}</p>
      {hint && <p className="mt-2 text-xs text-white/35">{hint}</p>}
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
