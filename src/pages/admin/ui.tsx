import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

/**
 * Primitivas visuales del panel: botones, campos, modales y toasts.
 * Paleta LIONSSFIT: lino y piedra, carbón y azul profundo, con acentos
 * apagados para distinguir datos sin competir con las prendas.
 *
 * Regla: texto oscuro en superficies claras y blanco en acentos sólidos.
 */

export const btnPrimary =
  'inline-flex min-h-11 min-w-0 items-center justify-center gap-2 border border-[#20364a] !bg-[#20364a] px-4 text-center text-xs font-bold uppercase tracking-[0.12em] !text-white transition-colors hover:!bg-[#304e63] disabled:cursor-not-allowed disabled:!border-[#9caaaf] disabled:!bg-[#d8e0e2] disabled:!text-[#354952] sm:px-5 sm:tracking-[0.16em]';

export const btnGhost =
  'inline-flex h-11 items-center justify-center gap-2 border border-[#d2d0cb] bg-[#f8f7f4] px-5 text-xs font-bold uppercase tracking-[0.16em] text-[#303534] transition hover:border-brand-navy hover:text-brand-navy disabled:cursor-not-allowed disabled:opacity-40';

export const btnDanger =
  'inline-flex h-9 items-center justify-center gap-2 border border-red-200 bg-white px-4 text-[11px] font-bold uppercase tracking-[0.16em] text-red-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white';

export const btnIcon =
  'inline-flex h-9 w-9 items-center justify-center border border-[#d2d0cb] bg-[#f8f7f4] text-[#474d4d] transition hover:border-brand-navy hover:text-brand-navy';

export const fieldCls =
  'h-11 w-full border border-[#d2d0cb] bg-[#fdfcf9] px-3 text-sm text-[#20282c] outline-none transition placeholder:text-black/45 focus:border-brand-navy';

export const labelCls = 'mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-black/45';

/** Caja blanca estándar (tarjetas, tablas, bloques). */
export const cardCls = 'border border-[#dedbd5] bg-[#f9f8f5] shadow-[0_10px_30px_-28px_rgba(22,33,40,0.28)]';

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
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}

export function Modal({ open, title, onClose, children, footer, width = 'max-w-2xl' }: ModalProps) {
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
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-4">
      <button aria-label="Cerrar" onClick={onClose} className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" />
      <div role="dialog" aria-modal="true" aria-label={title} className={`relative flex max-h-[calc(100dvh-1.5rem)] w-full flex-col ${width} animate-popIn border border-black/10 bg-white shadow-2xl sm:max-h-[calc(100dvh-2rem)]`}>
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-black/10 px-4 py-4 sm:px-6 sm:py-5">
          <div>
            <h3 className="font-display text-lg leading-none text-black">{title}</h3>
          </div>
          <button onClick={onClose} aria-label="Cerrar" className={btnIcon}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">{children}</div>
        {footer && <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-black/10 px-4 py-3 [&>button]:w-full sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-3 sm:px-6 sm:py-4 sm:[&>button]:w-auto">{footer}</div>}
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
export function SectionHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 border-b border-[#d1d1cb] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.3em] text-brand-slate">LIONSSFIT / Administración</p>
        <h1 className="font-display text-3xl leading-none tracking-[-0.03em] text-[#20282c] sm:text-4xl">{title}</h1>
      </div>
      {children && <div className="flex w-full flex-wrap items-center gap-3 [&>button]:w-full sm:w-auto sm:[&>button]:w-auto">{children}</div>}
    </div>
  );
}

/**
 * Estadística editorial: línea de acento apagada, número protagonista y
 * superficie cálida para separar métricas del fondo.
 */
export function Stat({ label, value, hint, accent = '#20364A', featured = false }: { label: string; value: string; hint?: string; accent?: string; featured?: boolean }) {
  return (
    <div className={`relative overflow-hidden border p-5 shadow-[0_10px_30px_-28px_rgba(22,33,40,0.28)] ${featured ? 'border-[#20364a] bg-[#20364a] text-white' : 'border-[#dedbd5] bg-[#f9f8f5] text-[#20282c]'}`}>
      <span className="absolute inset-y-0 left-0 w-1" style={{ backgroundColor: accent }} aria-hidden="true" />
      <div className="flex items-center justify-between gap-3">
        <p className={`text-[10px] font-bold uppercase tracking-[0.18em] ${featured ? 'text-white/75' : 'text-[#5f6564]'}`}>{label}</p>
        <span className="h-1 w-8 shrink-0" style={{ backgroundColor: accent }} aria-hidden="true" />
      </div>
      <p className="mt-4 font-display text-3xl leading-none">{value}</p>
      {hint && <p className={`mt-3 text-xs leading-relaxed ${featured ? 'text-white/70' : 'text-[#626967]'}`}>{hint}</p>}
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
