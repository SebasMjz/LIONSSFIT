import { useState } from 'react';
import { Copy, Pencil, Plus, Power, Tag, Trash2 } from 'lucide-react';
import type { DiscountCode } from '../../data/catalog';
import { discountLabel } from '../../lib/discounts';
import { useCatalog } from '../../state/CatalogContext';
import { Chip, Confirm, Field, Modal, SectionHeader, btnGhost, btnIcon, btnPrimary, cardCls, fieldCls, useToast } from './ui';

/** Borrador del modal: números como texto para poder dejarlos vacíos. */
interface Draft {
  code: string;
  type: DiscountCode['type'];
  value: string;
  /** Usos ya acumulados (se conserva al editar). */
  uses: number;
  maxUses: string;
  expires: string;
  active: boolean;
}

const blankDraft = (): Draft => ({ code: '', type: 'percent', value: '', uses: 0, maxUses: '', expires: '', active: true });

const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric' });

/** Códigos de descuento: se usan en el POS y en el carrito de la tienda. */
export default function DiscountsPanel() {
  const { discountCodes, saveDiscountCode, removeDiscountCode } = useCatalog();
  const { notify, node } = useToast();

  const [draft, setDraft] = useState<Draft | null>(null);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState<DiscountCode | null>(null);

  const isNew = editingCode === null;

  const openNew = () => {
    setDraft(blankDraft());
    setEditingCode(null);
    setError('');
  };

  const openEdit = (code: DiscountCode) => {
    setDraft({
      code: code.code,
      type: code.type,
      value: String(code.value),
      uses: code.uses,
      maxUses: typeof code.maxUses === 'number' ? String(code.maxUses) : '',
      expires: code.expires ?? '',
      active: code.active,
    });
    setEditingCode(code.code);
    setError('');
  };

  const close = () => {
    setDraft(null);
    setEditingCode(null);
    setError('');
  };

  const generate = () => {
    let candidate = '';
    do {
      let suffix = '';
      for (let i = 0; i < 6; i += 1) suffix += CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
      candidate = `LEOZMA-${suffix}`;
    } while (discountCodes.some((item) => item.code.toUpperCase() === candidate.toUpperCase()));
    setDraft((current) => (current ? { ...current, code: candidate } : current));
  };

  const save = () => {
    if (!draft) return;

    const code = draft.code.trim().toUpperCase().replace(/\s+/g, '');
    if (!code) return setError('Escribí un código.');
    const clash = discountCodes.some(
      (item) => item.code.toUpperCase() === code && item.code.toUpperCase() !== (editingCode ?? '').toUpperCase(),
    );
    if (clash) return setError('Ese código ya existe.');

    const value = Number(draft.value);
    if (!Number.isFinite(value) || value <= 0) return setError('El valor debe ser mayor a 0.');
    if (draft.type === 'percent' && value > 100) return setError('El porcentaje no puede superar el 100%.');

    let maxUses: number | undefined;
    if (draft.maxUses.trim()) {
      const parsed = Number(draft.maxUses);
      if (!Number.isInteger(parsed) || parsed < 1) return setError('Los usos máximos deben ser un número entero mayor a 0.');
      if (parsed < draft.uses) return setError('El límite no puede ser menor a los usos ya registrados.');
      maxUses = parsed;
    }

    // Si se renombró el código, el registro viejo se reemplaza por el nuevo.
    if (!isNew && editingCode && editingCode.toUpperCase() !== code) removeDiscountCode(editingCode);

    saveDiscountCode({
      code,
      type: draft.type,
      value,
      uses: draft.uses,
      maxUses,
      expires: draft.expires || undefined,
      active: draft.active,
    });

    notify(isNew ? `Código “${code}” creado` : `Código “${code}” actualizado`);
    close();
  };

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  };

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      notify('Código copiado');
    } catch {
      notify('No se pudo copiar. Seleccioná el código y copialo manualmente.');
    }
  };

  const toggle = (code: DiscountCode) => {
    saveDiscountCode({ ...code, active: !code.active });
    notify(code.active ? `Código “${code.code}” desactivado` : `Código “${code.code}” activado`);
  };

  return (
    <div>
      <SectionHeader title="DESCUENTOS" subtitle="Se aplican en el punto de venta y en el carrito de la tienda pública.">
        <button onClick={openNew} className={btnPrimary}>
          <Plus className="h-4 w-4" /> Nuevo código
        </button>
      </SectionHeader>

      {discountCodes.length > 0 ? (
        <div className="space-y-3">
          {discountCodes.map((code) => (
            <article key={code.code} className={`${cardCls} flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4`}>
              <div className="flex items-center gap-3">
                <span className="bg-black/5 px-2 py-1 font-mono text-sm font-bold text-black">{code.code}</span>
                <Chip className={code.active ? 'bg-emerald-50 text-emerald-600' : 'bg-black/5 text-black/50'}>
                  {code.active ? 'Activo' : 'Inactivo'}
                </Chip>
              </div>

              <span className="text-sm font-bold text-black">{discountLabel(code)}</span>
              <span className="text-xs text-black/50">
                Usos: {code.uses} / {code.maxUses ?? 'sin límite'}
              </span>
              <span className="text-xs text-black/50">Vence: {code.expires ? formatDate(code.expires) : '—'}</span>

              <div className="ml-auto flex items-center gap-2">
                <button type="button" onClick={() => copy(code.code)} aria-label={`Copiar ${code.code}`} className={btnIcon}>
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => openEdit(code)} aria-label={`Editar ${code.code}`} className={btnIcon}>
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggle(code)}
                  aria-label={code.active ? `Desactivar ${code.code}` : `Activar ${code.code}`}
                  className={btnIcon}
                >
                  <Power className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setToDelete(code)}
                  aria-label={`Eliminar ${code.code}`}
                  className={`${btnIcon} hover:border-red-500 hover:text-red-500`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-black/20 px-6 py-14 text-center">
          <Tag className="mx-auto h-8 w-8 text-black/25" />
          <p className="mt-4 font-display text-xl text-black">SIN CÓDIGOS</p>
          <p className="mx-auto mt-3 max-w-sm text-sm text-black/50">
            Creá el primer código de descuento para la tienda y el punto de venta.
          </p>
          <button onClick={openNew} className={`${btnPrimary} mt-6`}>
            <Plus className="h-4 w-4" /> Nuevo código
          </button>
        </div>
      )}

      <Modal
        open={draft !== null}
        title={isNew ? 'NUEVO CÓDIGO' : 'EDITAR CÓDIGO'}
        subtitle="Se valida al momento de cobrar: activo, sin vencer y con usos disponibles."
        onClose={close}
        footer={
          <>
            <button onClick={close} className={btnGhost}>
              Cancelar
            </button>
            <button onClick={save} className={btnPrimary}>
              {isNew ? 'Crear código' : 'Guardar'}
            </button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Código">
                <div className="flex gap-2">
                  <input
                    value={draft.code}
                    onChange={(event) => set('code', event.target.value.toUpperCase().replace(/\s+/g, ''))}
                    placeholder="LEOZMA-XXXXXX"
                    className={`${fieldCls} font-mono uppercase`}
                  />
                  <button type="button" onClick={generate} className={`${btnGhost} shrink-0`}>
                    Generar
                  </button>
                </div>
              </Field>
            </div>

            <Field label="Tipo">
              <select
                value={draft.type}
                onChange={(event) => set('type', event.target.value as DiscountCode['type'])}
                className={fieldCls}
              >
                <option value="percent">% del total</option>
                <option value="fixed">Bs fijos</option>
              </select>
            </Field>

            <Field label={draft.type === 'percent' ? 'Valor (%)' : 'Valor (Bs)'}>
              <input
                type="number"
                min={0}
                step="0.5"
                value={draft.value}
                onChange={(event) => set('value', event.target.value)}
                placeholder={draft.type === 'percent' ? '10' : '50'}
                className={fieldCls}
              />
            </Field>

            <Field label="Usos máximos" hint="Vacío = sin límite.">
              <input
                type="number"
                min={1}
                value={draft.maxUses}
                onChange={(event) => set('maxUses', event.target.value)}
                placeholder="100"
                className={fieldCls}
              />
            </Field>

            <Field label="Vence" hint="Vacío = sin fecha.">
              <input
                type="date"
                value={draft.expires}
                onChange={(event) => set('expires', event.target.value)}
                className={fieldCls}
              />
            </Field>

            <label className="flex cursor-pointer items-center gap-3 border border-black/10 bg-black/[0.03] px-4 py-3 sm:col-span-2">
              <input
                type="checkbox"
                checked={draft.active}
                onChange={(event) => set('active', event.target.checked)}
                className="h-4 w-4 accent-[#B9FF52]"
              />
              <span className="text-sm text-black/70">Activo (se puede usar en el POS y en la tienda)</span>
            </label>

            {error && <p className="bg-red-50 px-3 py-2.5 text-xs text-red-500 sm:col-span-2">{error}</p>}
          </div>
        )}
      </Modal>

      <Confirm
        open={toDelete !== null}
        title="Eliminar código"
        message={`Se elimina “${toDelete?.code}”. Las ventas que ya lo usaron quedan registradas igual.`}
        onConfirm={() => {
          if (toDelete) {
            removeDiscountCode(toDelete.code);
            notify(`Código “${toDelete.code}” eliminado`);
          }
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />

      {node}
    </div>
  );
}
