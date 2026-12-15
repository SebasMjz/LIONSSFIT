import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { BRAND_NAMES } from '../../data/theme';
import { formatBs, type Brand, type Category, type Gender, type Product } from '../../data/catalog';
import type { GarmentId } from '../../data/garments';
import { useCatalog } from '../../state/CatalogContext';
import { Confirm, Field, Modal, SectionHeader, btnGhost, btnIcon, btnPrimary, fieldCls, useToast } from './ui';

const GENDERS: { id: Gender; label: string }[] = [
  { id: 'hombre', label: 'Hombre' },
  { id: 'mujer', label: 'Mujer' },
];

const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'hoodies', label: 'Hoodies' },
  { id: 'camisetas', label: 'Camisetas' },
  { id: 'leggings', label: 'Leggings' },
  { id: 'sudaderas', label: 'Sudaderas' },
  { id: 'tanques', label: 'Tanques' },
  { id: 'shorts', label: 'Shorts' },
  { id: 'accesorios', label: 'Accesorios' },
];

const TAGS = ['', 'Nuevo', 'Top ventas', '-25%', '-19%', '-18%'];

const MODELS: { id: string; label: string }[] = [
  { id: '', label: 'Sin vista 3D' },
  { id: 'hoodie', label: 'Hoodie 3D' },
  { id: 'camiseta', label: 'Camiseta 3D' },
  { id: 'tank', label: 'Tank 3D' },
  { id: 'leggings', label: 'Leggings 3D' },
  { id: 'shorts', label: 'Shorts 3D' },
];

const DEFAULT_IMAGE =
  'https://images.pexels.com/photos/16265819/pexels-photo-16265819.jpeg?auto=compress&cs=tinysrgb&h=900&w=700';

const blankProduct = (drop: string): Product => ({
  id: '',
  name: '',
  brand: 'Gymshark',
  drop,
  gender: 'hombre',
  category: 'hoodies',
  price: 0,
  image: DEFAULT_IMAGE,
  images: [DEFAULT_IMAGE],
});

/** Alta y edición de prendas del catálogo (los cambios se ven en la tienda). */
export default function ProductsPanel() {
  const { products, drops, saveProduct, removeProduct, nextProductId } = useCatalog();
  const { notify, node } = useToast();

  const [query, setQuery] = useState('');
  const [dropFilter, setDropFilter] = useState('todos');
  const [brandFilter, setBrandFilter] = useState('todas');

  const [draft, setDraft] = useState<Product | null>(null);
  const [extras, setExtras] = useState('');
  const [isNew, setIsNew] = useState(false);
  const [formError, setFormError] = useState('');
  const [toDelete, setToDelete] = useState<Product | null>(null);

  const list = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesQuery =
        !needle ||
        product.name.toLowerCase().includes(needle) ||
        product.brand.toLowerCase().includes(needle) ||
        product.id.toLowerCase().includes(needle);
      const matchesDrop = dropFilter === 'todos' || product.drop === dropFilter;
      const matchesBrand = brandFilter === 'todas' || product.brand === brandFilter;
      return matchesQuery && matchesDrop && matchesBrand;
    });
  }, [products, query, dropFilter, brandFilter]);

  const openNew = () => {
    setDraft(blankProduct(drops[0] ?? 'Legacy Sale'));
    setExtras('');
    setIsNew(true);
    setFormError('');
  };

  const openEdit = (product: Product) => {
    setDraft({ ...product });
    setExtras(product.images.slice(1).join(', '));
    setIsNew(false);
    setFormError('');
  };

  const close = () => {
    setDraft(null);
    setFormError('');
  };

  const save = () => {
    if (!draft) return;
    const name = draft.name.trim();
    if (!name) return setFormError('Poné un nombre para la prenda.');
    if (!Number(draft.price) || Number(draft.price) <= 0) return setFormError('El precio debe ser mayor a 0.');

    const image = draft.image.trim() || DEFAULT_IMAGE;
    const extraList = extras
      .split(',')
      .map((url) => url.trim())
      .filter((url) => url && url !== image);

    saveProduct({
      ...draft,
      id: isNew ? nextProductId() : draft.id,
      name,
      price: Number(draft.price),
      oldPrice: draft.oldPrice ? Number(draft.oldPrice) : undefined,
      drop: draft.drop || drops[0] || 'Legacy Sale',
      image,
      images: [image, ...extraList],
      tag: draft.tag || undefined,
      model3d: (draft.model3d as GarmentId | undefined) || undefined,
    });

    notify(isNew ? `“${name}” agregada al catálogo` : `“${name}” actualizada`);
    close();
  };

  const set = <K extends keyof Product>(key: K, value: Product[K]) => {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  };

  return (
    <div>
      <SectionHeader title="PRODUCTOS" subtitle="Prendas visibles en la tienda: precio, drop, fotos y etiquetas.">
        <button onClick={openNew} className={btnPrimary}>
          <Plus className="h-4 w-4" /> Nuevo producto
        </button>
      </SectionHeader>

      {/* filtros */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nombre, marca o id…"
            className={`${fieldCls} pl-10`}
          />
        </div>
        <select value={dropFilter} onChange={(event) => setDropFilter(event.target.value)} className={`${fieldCls} lg:w-56`}>
          <option value="todos">Todos los drops</option>
          {drops.map((drop) => (
            <option key={drop} value={drop}>{drop}</option>
          ))}
        </select>
        <select value={brandFilter} onChange={(event) => setBrandFilter(event.target.value)} className={`${fieldCls} lg:w-52`}>
          <option value="todas">Todas las marcas</option>
          {BRAND_NAMES.map((brand) => (
            <option key={brand} value={brand}>{brand}</option>
          ))}
        </select>
      </div>

      <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-white/40">
        {list.length} de {products.length} prendas
      </p>

      {/* tabla */}
      {list.length > 0 ? (
        <div className="overflow-x-auto border border-white/10">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.03] text-[10px] uppercase tracking-[0.16em] text-white/40">
                <th className="px-4 py-3 font-bold">Prenda</th>
                <th className="px-4 py-3 font-bold">Drop</th>
                <th className="px-4 py-3 font-bold">Categoría</th>
                <th className="px-4 py-3 font-bold">Precio</th>
                <th className="px-4 py-3 font-bold">Etiqueta</th>
                <th className="px-4 py-3 text-right font-bold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {list.map((product) => (
                <tr key={product.id} className="transition hover:bg-white/[0.03]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={product.image} alt="" className="h-12 w-10 shrink-0 bg-white/5 object-cover" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{product.name}</p>
                        <p className="truncate text-[11px] text-white/40">{product.brand} · {product.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-white/60">{product.drop}</td>
                  <td className="px-4 py-3 text-xs text-white/60">
                    {CATEGORIES.find((item) => item.id === product.category)?.label ?? product.category}
                    <span className="ml-1.5 text-white/30">· {product.gender}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-bold tabular-nums text-white">{formatBs(product.price)}</span>
                    {product.oldPrice && (
                      <span className="ml-2 text-[11px] text-white/30 line-through">{formatBs(product.oldPrice)}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {product.tag ? (
                      <span className="bg-brand-volt px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-ink-950">
                        {product.tag}
                      </span>
                    ) : (
                      <span className="text-[11px] text-white/25">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(product)} aria-label={`Editar ${product.name}`} className={btnIcon}>
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setToDelete(product)} aria-label={`Eliminar ${product.name}`} className={`${btnIcon} hover:border-red-500/50 hover:text-red-400`}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border border-dashed border-white/15 px-6 py-14 text-center">
          <p className="font-display text-xl">SIN RESULTADOS</p>
          <p className="mx-auto mt-3 max-w-sm text-sm text-white/45">
            {products.length === 0
              ? 'El catálogo está vacío. Cargá la primera prenda para que aparezca en la tienda.'
              : 'Ninguna prenda coincide con esos filtros.'}
          </p>
          <button onClick={openNew} className={`${btnPrimary} mt-6`}>
            <Plus className="h-4 w-4" /> Nuevo producto
          </button>
        </div>
      )}

      {/* formulario */}
      <Modal
        open={draft !== null}
        title={isNew ? 'NUEVO PRODUCTO' : 'EDITAR PRODUCTO'}
        subtitle={isNew ? 'Se publica en la tienda al guardar.' : `Editando ${draft?.id}`}
        onClose={close}
        footer={
          <>
            <button onClick={close} className={btnGhost}>Cancelar</button>
            <button onClick={save} className={btnPrimary}>{isNew ? 'Agregar' : 'Guardar cambios'}</button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Nombre">
                <input value={draft.name} onChange={(event) => set('name', event.target.value)} placeholder="Hoodie Apex Oversized" className={fieldCls} />
              </Field>
            </div>

            <Field label="Marca">
              <select value={draft.brand} onChange={(event) => set('brand', event.target.value as Brand)} className={fieldCls}>
                {BRAND_NAMES.map((brand) => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>
            </Field>

            <Field label="Drop">
              <select value={draft.drop} onChange={(event) => set('drop', event.target.value)} className={fieldCls}>
                {drops.map((drop) => (
                  <option key={drop} value={drop}>{drop}</option>
                ))}
              </select>
            </Field>

            <Field label="Para quién">
              <select value={draft.gender} onChange={(event) => set('gender', event.target.value as Gender)} className={fieldCls}>
                {GENDERS.map((item) => (
                  <option key={item.id} value={item.id}>{item.label}</option>
                ))}
              </select>
            </Field>

            <Field label="Categoría">
              <select value={draft.category} onChange={(event) => set('category', event.target.value as Category)} className={fieldCls}>
                {CATEGORIES.map((item) => (
                  <option key={item.id} value={item.id}>{item.label}</option>
                ))}
              </select>
            </Field>

            <Field label="Precio (Bs)">
              <input
                type="number"
                min={0}
                value={draft.price || ''}
                onChange={(event) => set('price', Number(event.target.value))}
                className={fieldCls}
              />
            </Field>

            <Field label="Precio anterior (opcional)" hint="Si tiene, se muestra tachado y habilita el descuento.">
              <input
                type="number"
                min={0}
                value={draft.oldPrice || ''}
                onChange={(event) => set('oldPrice', Number(event.target.value) || undefined)}
                className={fieldCls}
              />
            </Field>

            <Field label="Etiqueta">
              <select value={draft.tag ?? ''} onChange={(event) => set('tag', event.target.value || undefined)} className={fieldCls}>
                {TAGS.map((tag) => (
                  <option key={tag || 'none'} value={tag}>{tag || 'Sin etiqueta'}</option>
                ))}
              </select>
            </Field>

            <Field label="Vista 3D">
              <select value={draft.model3d ?? ''} onChange={(event) => set('model3d', (event.target.value || undefined) as GarmentId | undefined)} className={fieldCls}>
                {MODELS.map((model) => (
                  <option key={model.id || 'none'} value={model.id}>{model.label}</option>
                ))}
              </select>
            </Field>

            <div className="sm:col-span-2">
              <Field label="Foto principal (URL)">
                <input value={draft.image} onChange={(event) => set('image', event.target.value)} placeholder="https://…" className={fieldCls} />
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Field label="Fotos extra de la galería" hint="Separadas por coma. Se muestran en la ficha de la prenda.">
                <input value={extras} onChange={(event) => setExtras(event.target.value)} placeholder="https://…, https://…" className={fieldCls} />
              </Field>
            </div>

            {draft.image && (
              <div className="sm:col-span-2">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">Vista previa</p>
                <img src={draft.image} alt="" className="h-40 w-32 border border-white/10 bg-white/5 object-cover" />
              </div>
            )}

            {formError && (
              <p className="border border-red-500/40 bg-red-500/10 px-3 py-2.5 text-xs text-red-300 sm:col-span-2">{formError}</p>
            )}
          </div>
        )}
      </Modal>

      <Confirm
        open={toDelete !== null}
        title="Eliminar prenda"
        message={`Se quita “${toDelete?.name}” de la tienda. Esta acción no se puede deshacer (podés restablecer la demo).`}
        onConfirm={() => {
          if (toDelete) {
            removeProduct(toDelete.id);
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
