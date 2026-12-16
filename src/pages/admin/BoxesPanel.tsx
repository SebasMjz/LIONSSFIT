import { useState } from 'react';
import { Gift, Pencil, Plus, Star, Trash2, UploadCloud } from 'lucide-react';
import { formatBs, type SurpriseBox } from '../../data/catalog';
import { fileToDataUrl } from '../../lib/images';
import { useCatalog } from '../../state/CatalogContext';
import { Confirm, Field, Modal, SectionHeader, btnGhost, btnIcon, btnPrimary, fieldCls, useToast } from './ui';

const TIERS: { id: SurpriseBox['tier']; label: string }[] = [
  { id: 'basica', label: 'Básica' },
  { id: 'pro', label: 'Pro' },
  { id: 'elite', label: 'Élite' },
];

const blankBox = (): SurpriseBox => ({
  id: '',
  name: '',
  tier: 'basica',
  price: 0,
  value: 0,
  pieces: '2 prendas',
  image: '',
  perks: [],
});

/** Cajas sorpresa: precio, valor declarado, prendas y beneficios. */
export default function BoxesPanel() {
  const { boxes, saveBox, removeBox, nextBoxId } = useCatalog();
  const { notify, node } = useToast();

  const [draft, setDraft] = useState<SurpriseBox | null>(null);
  const [perksText, setPerksText] = useState('');
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [toDelete, setToDelete] = useState<SurpriseBox | null>(null);

  const openNew = () => {
    setDraft(blankBox());
    setPerksText('');
    setIsNew(true);
    setError('');
  };

  const openEdit = (box: SurpriseBox) => {
    setDraft({ ...box });
    setPerksText(box.perks.join('\n'));
    setIsNew(false);
    setError('');
  };

  const close = () => {
    setDraft(null);
    setError('');
  };

  const save = () => {
    if (!draft) return;
    const name = draft.name.trim();
    if (!name) return setError('Poné un nombre para la caja.');
    if (!Number(draft.price) || Number(draft.price) <= 0) return setError('El precio debe ser mayor a 0.');
    if (!Number(draft.value) || Number(draft.value) <= 0) return setError('Declará el valor de las prendas.');
    if (!draft.image.trim()) return setError('Subí una foto para la caja.');
    if (processing) return;

    saveBox({
      ...draft,
      id: isNew ? nextBoxId() : draft.id,
      name,
      price: Number(draft.price),
      value: Number(draft.value),
      image: draft.image.trim(),
      perks: perksText
        .split('\n')
        .map((perk) => perk.trim())
        .filter(Boolean),
    });

    notify(isNew ? `Caja “${name}” creada` : `Caja “${name}” actualizada`);
    close();
  };

  const set = <K extends keyof SurpriseBox>(key: K, value: SurpriseBox[K]) => {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  };

  const upload = async (file: File) => {
    setProcessing(true);
    try {
      const image = await fileToDataUrl(file);
      setDraft((current) => current ? { ...current, image } : current);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo leer la foto.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      <SectionHeader title="CAJAS SORPRESA" subtitle="Los packs misteriosos de la tienda: cuánto cuestan, cuánto valen y qué incluyen.">
        <button onClick={openNew} className={btnPrimary}>
          <Plus className="h-4 w-4" /> Nueva caja
        </button>
      </SectionHeader>

      {boxes.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {boxes.map((box) => (
            <article key={box.id} className="flex flex-col border border-black/10 bg-white">
              <div className="relative aspect-[1.4] overflow-hidden bg-black">
                <img src={box.image} alt={box.name} className="h-full w-full object-cover grayscale" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <span className="absolute left-3 top-3 bg-white px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-black">
                  {TIERS.find((tier) => tier.id === box.tier)?.label ?? box.tier}
                </span>
                {box.featured && (
                  <span className="absolute right-3 top-3 flex items-center gap-1 bg-brand-volt px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-ink-950">
                    <Star className="h-3 w-3" /> Destacada
                  </span>
                )}
                <span className="absolute bottom-3 left-3 bg-white px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-black">
                  {box.pieces}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-sm font-semibold text-black">{box.name}</h2>
                  <span className="shrink-0 text-[11px] text-black/40">{box.id}</span>
                </div>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-xl text-black">{formatBs(box.price)}</span>
                  <span className="text-xs text-black/40 line-through">{formatBs(box.value)}</span>
                </div>

                <ul className="mt-3 flex-1 space-y-1.5 border-t border-black/10 pt-3">
                  {box.perks.map((perk) => (
                    <li key={perk} className="flex gap-2 text-[11px] leading-relaxed text-black/60">
                      <Gift className="mt-0.5 h-3 w-3 shrink-0 text-black/40" />
                      {perk}
                    </li>
                  ))}
                  {box.perks.length === 0 && <li className="text-[11px] text-black/45">Sin beneficios cargados.</li>}
                </ul>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={() => openEdit(box)}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-2 bg-brand-volt px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-950 transition hover:bg-black hover:text-brand-volt"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </button>
                  <button
                    onClick={() => setToDelete(box)}
                    aria-label={`Eliminar ${box.name}`}
                    className={`${btnIcon} hover:border-red-500/50 hover:text-red-500`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-black/15 px-6 py-14 text-center">
          <p className="font-display text-xl text-black">NO HAY CAJAS</p>
          <p className="mx-auto mt-3 max-w-sm text-sm text-black/45">Creá la primera caja sorpresa para que aparezca en la tienda.</p>
          <button onClick={openNew} className={`${btnPrimary} mt-6`}>
            <Plus className="h-4 w-4" /> Nueva caja
          </button>
        </div>
      )}

      <Modal
        open={draft !== null}
        title={isNew ? 'NUEVA CAJA SORPRESA' : 'EDITAR CAJA'}
        subtitle="El valor declarado se muestra tachado junto al precio."
        onClose={close}
        footer={
          <>
            <button onClick={close} className={btnGhost}>Cancelar</button>
            <button onClick={save} disabled={processing} className={btnPrimary}>{processing ? 'Procesando foto…' : isNew ? 'Crear caja' : 'Guardar'}</button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Nombre">
                <input value={draft.name} onChange={(event) => set('name', event.target.value)} placeholder="Caja Sorpresa Pro" className={fieldCls} />
              </Field>
            </div>

            <Field label="Nivel">
              <select value={draft.tier} onChange={(event) => set('tier', event.target.value as SurpriseBox['tier'])} className={fieldCls}>
                {TIERS.map((tier) => (
                  <option key={tier.id} value={tier.id}>{tier.label}</option>
                ))}
              </select>
            </Field>

            <Field label="Prendas incluidas">
              <input value={draft.pieces} onChange={(event) => set('pieces', event.target.value)} placeholder="3-4 prendas" className={fieldCls} />
            </Field>

            <Field label="Precio (Bs)">
              <input type="number" min={0} value={draft.price || ''} onChange={(event) => set('price', Number(event.target.value))} className={fieldCls} />
            </Field>

            <Field label="Valor real (Bs)">
              <input type="number" min={0} value={draft.value || ''} onChange={(event) => set('value', Number(event.target.value))} className={fieldCls} />
            </Field>

            <div className="sm:col-span-2">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-black/45">Foto de la caja</p>
              <label className="flex cursor-pointer items-center gap-3 border border-dashed border-black/20 bg-black/[0.02] p-4 text-xs text-black/65 hover:border-black/40">
                <UploadCloud className="h-5 w-5" />
                <span>{processing ? 'Procesando foto…' : 'Elegir imagen · JPG, PNG, WebP… · se comprime al subir'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = '';
                    if (file) void upload(file);
                  }}
                />
              </label>
              {draft.image && <img src={draft.image} alt="Vista previa de la caja" className="mt-3 h-36 w-32 border border-black/10 object-cover" />}
            </div>

            <div className="sm:col-span-2">
              <Field label="Beneficios" hint="Uno por línea.">
                <textarea
                  value={perksText}
                  onChange={(event) => setPerksText(event.target.value)}
                  rows={4}
                  placeholder={'2 prendas Gymshark originales\nSticker pack Leozma'}
                  className={`${fieldCls} h-auto resize-none py-3`}
                />
              </Field>
            </div>

            <label className="flex cursor-pointer items-center gap-3 border border-black/10 bg-black/[0.03] px-4 py-3 sm:col-span-2">
              <input
                type="checkbox"
                checked={Boolean(draft.featured)}
                onChange={(event) => set('featured', event.target.checked)}
                className="h-4 w-4 accent-[#B9FF52]"
              />
              <span className="text-sm text-black/70">Destacar como “Más elegida” en la tienda</span>
            </label>

            {error && <p className="border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-500 sm:col-span-2">{error}</p>}
          </div>
        )}
      </Modal>

      <Confirm
        open={toDelete !== null}
        title="Eliminar caja"
        message={`Se quita “${toDelete?.name}” de la tienda. Podés restablecer la demo si te arrepentís.`}
        onConfirm={() => {
          if (toDelete) {
            removeBox(toDelete.id);
            notify(`“${toDelete.name}” eliminada`);
          }
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />

      {node}
    </div>
  );
}
