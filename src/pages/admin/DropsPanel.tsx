import { useState } from 'react';
import { CalendarDays, Layers, MoreHorizontal, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { formatBs } from '../../data/catalog';
import { dropStyle } from '../../data/theme';
import { useCatalog, type DropStatus } from '../../state/CatalogContext';
import { Confirm, Field, Modal, SectionHeader, btnGhost, btnIcon, btnPrimary, fieldCls, useToast } from './ui';

const STATUSES: { id: DropStatus; label: string; className: string }[] = [
  { id: 'activo', label: 'Activo', className: 'bg-brand-volt/20 text-black' },
  { id: 'proximo', label: 'Próximo', className: 'bg-brand-electric/15 text-brand-electric' },
  { id: 'finalizado', label: 'Finalizado', className: 'bg-black/5 text-black/50' },
];

interface Draft {
  name: string;
  status: DropStatus;
  date: string;
}

/** Gestión de drops (colecciones): alta, edición, renombrado y borrado. */
export default function DropsPanel() {
  const { drops, dropMeta, products, addDrop, renameDrop, setDropMeta, removeDrop } = useCatalog();
  const { notify, node } = useToast();

  const [draft, setDraft] = useState<Draft | null>(null);
  // '' = creando, string = editando ese drop, null = modal cerrado
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const filteredDrops = drops.filter((name) => name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));

  const openNew = () => {
    setDraft({ name: '', status: 'proximo', date: '' });
    setEditing('');
    setError('');
  };

  const openEdit = (name: string) => {
    const meta = dropMeta[name];
    setDraft({ name, status: meta?.status ?? 'activo', date: meta?.date ?? '' });
    setEditing(name);
    setError('');
  };

  const close = () => {
    setDraft(null);
    setEditing(null);
    setError('');
  };

  const save = () => {
    if (!draft) return;
    const name = draft.name.trim();
    if (!name) return setError('Poné un nombre para el drop.');
    if (drops.some((drop) => drop === name && drop !== editing)) return setError('Ya existe un drop con ese nombre.');

    if (editing === '') {
      addDrop(name);
      setDropMeta(name, { status: draft.status, date: draft.date });
      notify(`Drop “${name}” creado`);
    } else {
      const original = editing ?? '';
      if (name !== original) renameDrop(original, name);
      setDropMeta(name, { status: draft.status, date: draft.date });
      notify(name !== original ? `Drop renombrado a “${name}”` : 'Drop actualizado');
    }
    close();
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    if (drops.length <= 1) {
      notify('No se puede eliminar el único drop');
      setToDelete(null);
      return;
    }
    const moved = removeDrop(toDelete);
    notify(moved > 0 ? `Drop eliminado · ${moved} prenda(s) reasignadas` : 'Drop eliminado');
    setToDelete(null);
  };

  const affected = toDelete ? products.filter((product) => product.drop === toDelete).length : 0;
  const nextDrop = drops.find((drop) => drop !== toDelete);

  return (
    <div>
      <SectionHeader title="DROPS">
        <button onClick={openNew} className={btnPrimary}>
          <Plus className="h-4 w-4" /> Nuevo drop
        </button>
      </SectionHeader>
      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-3.5 h-4 w-4 text-black/35" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar drop por nombre…" aria-label="Buscar drop por nombre" className={`${fieldCls} pl-10`} />
      </div>

      {filteredDrops.length > 0 ? (
        <div className="divide-y divide-black/5 border border-black/10 bg-white">
          {filteredDrops.map((name) => {
            const meta = dropMeta[name];
            const status = meta?.status ?? 'activo';
            const statusInfo = STATUSES.find((item) => item.id === status) ?? STATUSES[0];
            const inDrop = products.filter((product) => product.drop === name);
            const prices = inDrop.map((product) => product.price);
            const style = dropStyle(name);

            return (
              <div key={name} className="relative flex items-start gap-3 p-4 transition hover:bg-black/[0.03] sm:items-center">
                <span className="h-9 w-9 shrink-0" style={{ backgroundColor: style.color }} aria-hidden="true" />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-black">{name}</p>
                    <span className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] ${statusInfo.className}`}>
                      {statusInfo.label}
                    </span>
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-black/50">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="h-3 w-3" /> {inDrop.length} prendas
                    </span>
                    {prices.length > 0 && (
                      <span className="tabular-nums">
                        {formatBs(Math.min(...prices))} – {formatBs(Math.max(...prices))}
                      </span>
                    )}
                    {meta?.date && (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3 w-3" /> {meta.date}
                      </span>
                    )}
                  </p>
                </div>

                <div className="hidden items-center gap-2 sm:flex">
                  <button onClick={() => openEdit(name)} aria-label={`Editar ${name}`} className={btnIcon}>
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setToDelete(name)}
                    aria-label={`Eliminar ${name}`}
                    className={`${btnIcon} hover:border-red-500/50 hover:text-red-500`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <details className="shrink-0 sm:hidden">
                  <summary aria-label={`Opciones de ${name}`} className={`${btnIcon} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}><MoreHorizontal className="h-5 w-5" /></summary>
                  <div className="absolute right-4 z-20 mt-1 flex min-w-36 flex-col border border-black/10 bg-white p-1 shadow-lg">
                    <button type="button" onClick={(event) => { event.currentTarget.closest('details')?.removeAttribute('open'); openEdit(name); }} className="flex items-center gap-2 px-3 py-2 text-left text-sm"><Pencil className="h-4 w-4" /> Editar</button>
                    <button type="button" onClick={(event) => { event.currentTarget.closest('details')?.removeAttribute('open'); setToDelete(name); }} className="flex items-center gap-2 px-3 py-2 text-left text-sm text-red-600"><Trash2 className="h-4 w-4" /> Eliminar</button>
                  </div>
                </details>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="border border-dashed border-black/15 px-6 py-14 text-center">
          <p className="font-display text-xl text-black">{drops.length ? 'SIN RESULTADOS' : 'NO HAY DROPS'}</p>
          <p className="mx-auto mt-3 max-w-sm text-sm text-black/45">Creá el primer drop para poder agrupar prendas.</p>
          <button onClick={openNew} className={`${btnPrimary} mt-6`}>
            <Plus className="h-4 w-4" /> Nuevo drop
          </button>
        </div>
      )}

      <Modal
        open={draft !== null}
        title={editing === '' ? 'NUEVO DROP' : 'EDITAR DROP'}
        onClose={close}
        width="max-w-lg"
        footer={
          <>
            <button onClick={close} className={btnGhost}>Cancelar</button>
            <button onClick={save} className={btnPrimary}>{editing === '' ? 'Crear drop' : 'Guardar'}</button>
          </>
        }
      >
        {draft && (
          <div className="space-y-4">
            <Field label="Nombre del drop">
              <input
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                placeholder="Drop 05: New Season"
                className={fieldCls}
              />
            </Field>

            <Field label="Estado">
              <select
                value={draft.status}
                onChange={(event) => setDraft({ ...draft, status: event.target.value as DropStatus })}
                className={fieldCls}
              >
                {STATUSES.map((item) => (
                  <option key={item.id} value={item.id}>{item.label}</option>
                ))}
              </select>
            </Field>

            <Field label="Fecha de lanzamiento" hint="Opcional. Se muestra en el resumen del panel.">
              <input
                type="date"
                value={draft.date}
                onChange={(event) => setDraft({ ...draft, date: event.target.value })}
                className={fieldCls}
              />
            </Field>

            {error && <p className="border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-500">{error}</p>}
          </div>
        )}
      </Modal>

      <Confirm
        open={toDelete !== null}
        title="Eliminar drop"
        message={
          affected > 0
            ? `“${toDelete}” tiene ${affected} prenda(s): se reasignarán a “${nextDrop}”.`
            : `Se eliminará “${toDelete}” del catálogo.`
        }
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />

      {node}
    </div>
  );
}
