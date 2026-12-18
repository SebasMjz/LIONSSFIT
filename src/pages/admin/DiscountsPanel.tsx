import { useState } from 'react';
import { Copy, Pencil, Plus, Power, Tag, Trash2 } from 'lucide-react';
import { formatBs, type DiscountCode } from '../../data/catalog';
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
  allowOffers: boolean;
}

const blankDraft = (): Draft => ({ code: '', type: 'percent', value: '', uses: 0, maxUses: '', expires: '', active: true, allowOffers: false });

const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric' });

/** Códigos de descuento: se usan en el POS y en el carrito de la tienda. */
export default function DiscountsPanel() {
  const { discountCodes, saveDiscountCode, removeDiscountCode, products, saveOffer } = useCatalog();
  const [tab, setTab] = useState<'codes' | 'offers'>('offers');
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerSearch, setOfferSearch] = useState('');
  const [selectedOfferIds, setSelectedOfferIds] = useState<string[]>([]);
  const [offerType, setOfferType] = useState<'percent' | 'fixed'>('percent');
  const [offerValue, setOfferValue] = useState('');
  const [offerError, setOfferError] = useState('');
  const { notify, node } = useToast();

  const [draft, setDraft] = useState<Draft | null>(null);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState<DiscountCode | null>(null);

  const isNew = editingCode === null;
  const filteredOfferProducts = products.filter((product) =>
    `${product.name} ${product.brand} ${product.id}`.toLocaleLowerCase().includes(offerSearch.trim().toLocaleLowerCase()));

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
      allowOffers: code.allowOffers ?? false,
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
      candidate = `LIONSS-${suffix}`;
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
      allowOffers: draft.allowOffers,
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
      <SectionHeader title="DESCUENTOS">
        {tab === 'offers' ? <button onClick={() => { setOfferOpen(true); setOfferError(''); }} className={btnPrimary}>
          <Plus className="h-4 w-4" /> Nueva rebaja
        </button> : <button onClick={openNew} className={btnPrimary}>
          <Plus className="h-4 w-4" /> Nuevo código
        </button>}
      </SectionHeader>

      <div className="mb-5 flex flex-col gap-2 [&>button]:w-full sm:flex-row sm:[&>button]:w-auto">
        <button className={tab === 'offers' ? btnPrimary : btnGhost} onClick={() => setTab('offers')}>Productos en descuento</button>
        <button className={tab === 'codes' ? btnPrimary : btnGhost} onClick={() => setTab('codes')}>Códigos promocionales</button>
      </div>
      {tab === 'offers' && <div className="space-y-5">
        <div className={`${cardCls} divide-y divide-black/10`}>
          {products.filter((product) => product.offer).map((product) => <div key={product.id} className="flex items-center justify-between gap-3 p-4 text-sm">
            <div className="flex min-w-0 items-center gap-3"><img src={product.image} alt="" className="h-12 w-12 shrink-0 object-cover" /><div className="min-w-0"><strong className="block truncate">{product.name}</strong><p className="text-black/55">{formatBs(product.basePrice ?? product.price)} → {formatBs(product.price)} · {product.tag}</p></div></div>
            <button className={btnGhost} onClick={() => saveOffer(product.id, undefined)}>Quitar</button>
          </div>)}
          {!products.some((product) => product.offer) && <p className="p-8 text-center text-sm text-black/50">Todavía no hay productos en descuento. Usá «Nueva rebaja» para elegir prendas.</p>}
        </div>
      </div>}
      <Modal open={offerOpen} onClose={() => setOfferOpen(false)} title="NUEVA REBAJA"
        footer={<><button onClick={() => setOfferOpen(false)} className={btnGhost}>Cancelar</button><button onClick={() => {
          const value = Number(offerValue);
          if (!selectedOfferIds.length) return setOfferError('Seleccioná al menos una prenda.');
          if (!offerValue || !Number.isFinite(value) || value <= 0 || (offerType === 'percent' && value >= 100)) return setOfferError('Indicá una rebaja válida, menor al 100%.');
          if (offerType === 'fixed' && selectedOfferIds.some((id) => {
            const product = products.find((entry) => entry.id === id);
            return !product || value >= (product.basePrice ?? product.price);
          })) return setOfferError('El monto debe ser menor al precio de cada prenda seleccionada.');
          selectedOfferIds.forEach((id) => saveOffer(id, { type: offerType, value }));
          notify(`Rebaja aplicada a ${selectedOfferIds.length} ${selectedOfferIds.length === 1 ? 'prenda' : 'prendas'}`);
          setSelectedOfferIds([]); setOfferValue(''); setOfferSearch(''); setOfferError(''); setOfferOpen(false);
        }} className={btnPrimary}>Aplicar a {selectedOfferIds.length} {selectedOfferIds.length === 1 ? 'prenda' : 'prendas'}</button></>}>
        <div className="space-y-4">
          <Field label="Buscar prendas"><input aria-label="Buscar prendas para rebaja" value={offerSearch} onChange={(event) => setOfferSearch(event.target.value)} placeholder="Nombre, marca o ID…" className={fieldCls} /></Field>
          <p className="text-xs text-black/55">{selectedOfferIds.length} seleccionadas · {filteredOfferProducts.length} resultados</p>
          <div className="max-h-64 divide-y divide-black/5 overflow-y-auto border border-black/10">
            {filteredOfferProducts.map((product) => <label key={product.id} className="flex cursor-pointer items-center gap-3 p-2 hover:bg-black/5">
              <input type="checkbox" aria-label={`Seleccionar ${product.name}`} checked={selectedOfferIds.includes(product.id)}
                onChange={(event) => setSelectedOfferIds((previous) => event.target.checked
                   ? [...previous, product.id] : previous.filter((id) => id !== product.id))} className="h-4 w-4 shrink-0 accent-[#20364A]" />
              <img src={product.image} alt="" className="h-10 w-10 shrink-0 object-cover" />
              <span className="min-w-0 flex-1"><strong className="block truncate text-sm">{product.name}</strong><span className="text-xs text-black/50">{product.brand} · {product.id} {product.offer ? '· ya tiene rebaja' : ''}</span></span>
              <span className="text-xs">{formatBs(product.basePrice ?? product.price)}</span>
            </label>)}
            {!filteredOfferProducts.length && <p className="p-3 text-sm text-black/50">Sin resultados.</p>}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Tipo"><div className="flex gap-2">{(['percent', 'fixed'] as const).map((type) =>
              <button key={type} onClick={() => setOfferType(type)} aria-pressed={offerType === type} className={offerType === type ? btnPrimary : btnGhost}>{type === 'percent' ? 'Porcentaje' : 'Bs fijos'}</button>)}</div></Field>
            <Field label={offerType === 'percent' ? 'Porcentaje' : 'Monto en Bs'}><input type="number" min="0.01" step="0.01" value={offerValue} onChange={(event) => setOfferValue(event.target.value)} className={fieldCls} /></Field>
          </div>
          {offerError && <p role="alert" className="text-sm text-red-600">{offerError}</p>}
        </div>
      </Modal>
      {tab === 'codes' && <>
      {discountCodes.length > 0 ? (
        <div className="space-y-3">
          {discountCodes.map((code) => (
            <article key={code.code} className={`${cardCls} flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4`}>
              <div className="flex items-center gap-3">
                <span className="bg-black/5 px-2 py-1 font-mono text-sm font-bold text-black">{code.code}</span>
                <Chip className={code.active ? 'bg-[#8E9A81]/20 text-[#55624A]' : 'bg-black/5 text-black/50'}>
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
      </>}

      <Modal
        open={draft !== null}
        title={isNew ? 'NUEVO CÓDIGO' : 'EDITAR CÓDIGO'}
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
                     placeholder="LIONSS-XXXXXX"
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
                 className="h-4 w-4 accent-[#20364A]"
              />
              <span className="text-sm text-black/70">Activo (se puede usar en el POS y en la tienda)</span>
            </label>
             <label className="flex cursor-pointer items-center gap-3 border border-black/10 bg-black/[0.03] px-4 py-3 sm:col-span-2"><input type="checkbox" checked={draft.allowOffers} onChange={(event) => set('allowOffers', event.target.checked)} className="h-4 w-4 accent-[#20364A]" /><span className="text-sm text-black/70">Permitir este código en pedidos con productos ya rebajados</span></label>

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
