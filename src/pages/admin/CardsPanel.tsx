import { useState } from 'react';
import { CreditCard, Pencil, Plus, Star, Trash2, TrendingUp } from 'lucide-react';
import { formatBs, type PointsCard } from '../../data/catalog';
import { useCatalog } from '../../state/CatalogContext';
import { Confirm, Field, Modal, SectionHeader, btnGhost, btnIcon, btnPrimary, fieldCls, useToast } from './ui';

/** Cadenas literales a propósito: Tailwind las necesita ver en el código. */
const GRADIENTS: { id: string; label: string }[] = [
  { id: 'from-zinc-300 to-zinc-700', label: 'Plata' },
  { id: 'from-zinc-700 to-black', label: 'Grafito' },
  { id: 'from-zinc-500 via-black to-black', label: 'Negro' },
  { id: 'from-amber-500 via-orange-600 to-black', label: 'Ámbar' },
  { id: 'from-ember-500 via-red-700 to-black', label: 'Rojo' },
  { id: 'from-brand-electric via-brand-violet to-black', label: 'Eléctrico' },
  { id: 'from-brand-volt via-brand-teal to-black', label: 'Volt' },
  { id: 'from-brand-coral via-brand-pink to-black', label: 'Coral' },
];

const blankCard = (): PointsCard => ({
  id: '',
  name: '',
  price: 0,
  points: 0,
  bonus: 'Sin bonus',
  gradient: 'from-zinc-700 to-black',
  perks: [],
});

/** Tarjetas de puntos: monto, puntos que otorgan, bonus y beneficios. */
export default function CardsPanel() {
  const { cards, saveCard, removeCard, nextCardId } = useCatalog();
  const { notify, node } = useToast();

  const [draft, setDraft] = useState<PointsCard | null>(null);
  const [perksText, setPerksText] = useState('');
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState<PointsCard | null>(null);

  const openNew = () => {
    setDraft(blankCard());
    setPerksText('');
    setIsNew(true);
    setError('');
  };

  const openEdit = (card: PointsCard) => {
    setDraft({ ...card });
    setPerksText(card.perks.join('\n'));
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
    if (!name) return setError('Poné un nombre para la tarjeta.');
    if (!Number(draft.price) || Number(draft.price) <= 0) return setError('El precio debe ser mayor a 0.');
    if (!Number(draft.points) || Number(draft.points) <= 0) return setError('Definí cuántos puntos otorga.');

    saveCard({
      ...draft,
      id: isNew ? nextCardId() : draft.id,
      name,
      price: Number(draft.price),
      points: Number(draft.points),
      bonus: draft.bonus.trim() || 'Sin bonus',
      perks: perksText
        .split('\n')
        .map((perk) => perk.trim())
        .filter(Boolean),
    });

    notify(isNew ? `Tarjeta “${name}” creada` : `Tarjeta “${name}” actualizada`);
    close();
  };

  const set = <K extends keyof PointsCard>(key: K, value: PointsCard[K]) => {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  };

  return (
    <div>
      <SectionHeader title="TARJETAS" subtitle="Planes de puntos que compra el cliente: monto, puntos, bonus y beneficios.">
        <button onClick={openNew} className={btnPrimary}>
          <Plus className="h-4 w-4" /> Nueva tarjeta
        </button>
      </SectionHeader>

      {cards.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <article key={card.id} className="flex flex-col border border-black/10 bg-white">
              <div className={`relative h-40 overflow-hidden bg-gradient-to-br ${card.gradient} p-5 text-white`}>
                <div className="absolute -right-8 -top-16 h-44 w-44 rounded-full border border-white/20" />
                <div className="relative flex h-full flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs tracking-[0.25em]">LEOZMA</span>
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-display text-2xl">{card.name.toUpperCase() || 'SIN NOMBRE'}</p>
                    <div className="mt-1 flex items-center justify-between text-[10px] uppercase tracking-widest text-white/70">
                      <span>•••• {card.id.replace(/\D/g, '').padStart(4, '0')}</span>
                      <span>{card.bonus}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between">
                  <span className="font-display text-3xl text-black">
                    {(card.points || 0).toLocaleString('es-BO')}
                    <small className="ml-1.5 font-body text-[10px] font-bold uppercase tracking-widest text-black/50">pts</small>
                  </span>
                  <TrendingUp className="h-5 w-5 text-brand-volt" />
                </div>

                <p className="mt-2 text-xs text-black/50">
                  {formatBs(card.price)}
                  {card.points > 0 && ` · ${formatBs(Math.round((card.price / card.points) * 1000))} por 1.000 pts`}
                </p>

                <ul className="mt-3 flex-1 space-y-1.5 border-t border-black/10 pt-3">
                  {card.perks.map((perk) => (
                    <li key={perk} className="text-[11px] leading-relaxed text-black/60">— {perk}</li>
                  ))}
                  {card.perks.length === 0 && <li className="text-[11px] text-black/45">Sin beneficios cargados.</li>}
                </ul>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={() => openEdit(card)}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-2 bg-brand-volt px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink-950 transition hover:bg-black hover:text-brand-volt"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </button>
                  <button
                    onClick={() => setToDelete(card)}
                    aria-label={`Eliminar ${card.name}`}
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
          <p className="font-display text-xl text-black">NO HAY TARJETAS</p>
          <p className="mx-auto mt-3 max-w-sm text-sm text-black/45">Creá la primera tarjeta de puntos para mostrarla en la tienda.</p>
          <button onClick={openNew} className={`${btnPrimary} mt-6`}>
            <Plus className="h-4 w-4" /> Nueva tarjeta
          </button>
        </div>
      )}

      <Modal
        open={draft !== null}
        title={isNew ? 'NUEVA TARJETA' : 'EDITAR TARJETA'}
        subtitle="Los puntos se acreditan al comprar la tarjeta en la tienda."
        onClose={close}
        footer={
          <>
            <button onClick={close} className={btnGhost}>Cancelar</button>
            <button onClick={save} className={btnPrimary}>{isNew ? 'Crear tarjeta' : 'Guardar'}</button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Nombre">
                <input value={draft.name} onChange={(event) => set('name', event.target.value)} placeholder="Tarjeta Beast" className={fieldCls} />
              </Field>
            </div>

            <Field label="Precio (Bs)">
              <input type="number" min={0} value={draft.price || ''} onChange={(event) => set('price', Number(event.target.value))} className={fieldCls} />
            </Field>

            <Field label="Puntos que otorga">
              <input type="number" min={0} value={draft.points || ''} onChange={(event) => set('points', Number(event.target.value))} className={fieldCls} />
            </Field>

            <Field label="Bonus">
              <input value={draft.bonus} onChange={(event) => set('bonus', event.target.value)} placeholder="+20% bonus" className={fieldCls} />
            </Field>

            <Field label="Diseño">
              <select value={draft.gradient} onChange={(event) => set('gradient', event.target.value)} className={fieldCls}>
                {GRADIENTS.map((gradient) => (
                  <option key={gradient.id} value={gradient.id}>{gradient.label}</option>
                ))}
              </select>
            </Field>

            <div className="sm:col-span-2">
              <Field label="Beneficios" hint="Uno por línea.">
                <textarea
                  value={perksText}
                  onChange={(event) => setPerksText(event.target.value)}
                  rows={4}
                  placeholder={'6.600 puntos al activar\nVigencia 18 meses'}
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
              <span className="flex items-center gap-2 text-sm text-black/70">
                <Star className="h-3.5 w-3.5 text-brand-volt" /> Destacar esta tarjeta
              </span>
            </label>

            {error && <p className="border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-500 sm:col-span-2">{error}</p>}
          </div>
        )}
      </Modal>

      <Confirm
        open={toDelete !== null}
        title="Eliminar tarjeta"
        message={`Se quita “${toDelete?.name}” de la tienda. Podés restablecer la demo si te arrepentís.`}
        onConfirm={() => {
          if (toDelete) {
            removeCard(toDelete.id);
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
