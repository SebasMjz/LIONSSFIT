import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, Loader2, Pencil, Plus, Search, Star, Trash2, UploadCloud, X } from 'lucide-react';
import { BRAND_NAMES } from '../../data/theme';
import { formatBs, type Brand, type Category, type Gender, type Product } from '../../data/catalog';
import type { GarmentId } from '../../data/garments';
import { MAX_IMAGES, fileToDataUrl } from '../../lib/images';
import { useCatalog } from '../../state/CatalogContext';
import { Confirm, Field, SectionHeader, btnGhost, btnIcon, btnPrimary, fieldCls, useToast } from './ui';
import DropPicker from './DropPicker';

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

/** Filas por página de la tabla. */
const PAGE_SIZE = 10;

const blankProduct = (drop: string): Product => ({
  id: '',
  name: '',
  brand: 'LIONSSFIT',
  drop,
  gender: 'hombre',
  category: 'hoodies',
  price: 0,
  cost: 0,
  stock: 1,
  image: '',
  images: [],
});

/** Mini-título de cada bloque del formulario + línea separadora. */
function BlockTitle({ children }: { children: ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/45">{children}</p>
      <span className="h-px flex-1 bg-black/10" />
    </div>
  );
}

/** Chip de etiqueta: acento de marca con opacidad, texto negro sobre blanco. */
const tagChip = (tag: string) =>
  tag.startsWith('-')
    ? 'bg-[#B8755A]/20 text-[#7A4A38]'
    : tag === 'Top ventas'
      ? 'bg-[#20364A]/10 text-[#20364A]'
      : 'bg-[#8E9A81]/25 text-[#55624A]';

/** Estilos de los botones numerados de paginación. */
const pageBtnCls =
  'inline-flex h-9 min-w-[2.25rem] items-center justify-center border border-black/10 bg-white px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-black/55 transition hover:border-black/25 hover:text-black disabled:cursor-not-allowed disabled:opacity-40';
const pageActiveCls =
  'inline-flex h-9 min-w-[2.25rem] items-center justify-center border border-black bg-black/5 px-3 text-[11px] font-bold tracking-[0.14em] text-black';

/** 1, 2, … 5, 6, 7 … 12 — salta el medio cuando hay muchas páginas. */
function pageNumbers(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = [...new Set([1, total, current - 1, current, current + 1])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  pages.forEach((page, index) => {
    if (index > 0 && page - pages[index - 1] > 1) out.push('…');
    out.push(page);
  });
  return out;
}

/** Alta y edición de prendas del catálogo (los cambios se ven en la tienda). */
export default function ProductsPanel() {
  const { products, drops, consignments, saveProduct, removeProduct, nextProductId } = useCatalog();
  const { notify, node } = useToast();

  const [query, setQuery] = useState('');
  const [dropFilter, setDropFilter] = useState('todos');
  const [brandFilter, setBrandFilter] = useState('todas');
  const [page, setPage] = useState(1);

  const [draft, setDraft] = useState<Product | null>(null);
  const [gallery, setGallery] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [formError, setFormError] = useState('');
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const uploadVersion = useRef(0);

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

  // cualquier cambio de filtro o búsqueda vuelve a la primera página
  useEffect(() => {
    setPage(1);
  }, [query, dropFilter, brandFilter]);

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const openNew = () => {
    uploadVersion.current += 1;
    const fresh = blankProduct(drops[0] ?? 'Legacy Sale');
    setDraft(fresh);
    setGallery(fresh.images);
    setIsNew(true);
    setFormError('');
  };

  const openEdit = (product: Product) => {
    uploadVersion.current += 1;
    setDraft({ ...product, price: product.basePrice ?? product.price, oldPrice: product.offer ? undefined : product.oldPrice, tag: product.offer ? undefined : product.tag });
    setGallery(product.images.length ? product.images : [product.image]);
    setIsNew(false);
    setFormError('');
  };

  const close = () => {
    uploadVersion.current += 1;
    setDraft(null);
    setFormError('');
    setDragging(false);
    setProcessing(false);
  };

  /** Archivos → data URLs comprimidos (se procesan en paralelo). */
  const addFiles = async (files: File[]) => {
    if (processing) return;
    const version = uploadVersion.current;
    const incoming = files.filter((file) => file.type.startsWith('image/'));
    if (incoming.length === 0) {
      notify('Ese archivo no es una imagen.');
      return;
    }
    const free = MAX_IMAGES - gallery.length;
    if (free <= 0) {
      notify(`Máximo ${MAX_IMAGES} fotos por prenda.`);
      return;
    }
    const accepted = incoming.slice(0, free);
    if (accepted.length < incoming.length) {
      notify(`Máximo ${MAX_IMAGES} fotos por prenda: se agregaron ${accepted.length}.`);
    }

    setProcessing(true);
    const results = await Promise.allSettled(accepted.map((file) => fileToDataUrl(file)));
    if (version !== uploadVersion.current) return;
    const ready: string[] = [];
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') ready.push(result.value);
      else notify(`No se pudo leer “${accepted[index].name}”.`);
    });
    setGallery((current) => [...current, ...ready].slice(0, MAX_IMAGES));
    setProcessing(false);
  };

  const removeImage = (index: number) => {
    if (gallery.length <= 1) {
      notify('La prenda necesita al menos una foto.');
      return;
    }
    setGallery((current) => current.filter((_, position) => position !== index));
  };

  const makeMain = (index: number) => {
    setGallery((current) => [current[index], ...current.filter((_, position) => position !== index)]);
  };

  const save = () => {
    if (!draft || processing) return;
    const name = draft.name.trim();
    if (!name) return setFormError('Poné un nombre para la prenda.');

    const price = Number(draft.price);
    if (!Number.isFinite(price) || price <= 0) return setFormError('El precio de venta debe ser mayor a 0.');

    const cost = Number(draft.cost);
    if (!Number.isFinite(cost) || cost < 0) return setFormError('El precio de compra no puede ser negativo.');

    const stock = Number(draft.stock);
    if (!Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock)) {
      return setFormError('El stock debe ser un número entero mayor o igual a 0.');
    }

    const images = gallery.map((url) => url.trim()).filter(Boolean);
    if (images.length === 0) return setFormError('Subí al menos una foto de la prenda.');

    try { saveProduct({
      ...draft,
      id: isNew ? nextProductId() : draft.id,
      name,
      price,
      cost,
      stock,
      oldPrice: draft.oldPrice ? Number(draft.oldPrice) : undefined,
      drop: draft.drop || drops[0] || 'Legacy Sale',
      image: images[0],
      images,
      tag: draft.tag || undefined,
      model3d: (draft.model3d as GarmentId | undefined) || undefined,
    }); } catch (cause) { return setFormError(cause instanceof Error ? cause.message : 'No se pudo guardar el producto.'); }

    notify(isNew ? `“${name}” agregada al catálogo` : `“${name}” actualizada`);
    close();
  };

  const set = <K extends keyof Product>(key: K, value: Product[K]) => {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  };

  return (
    <div>
      <div className={draft ? 'hidden' : ''}>
      <SectionHeader title="PRODUCTOS">
        <button onClick={openNew} className={btnPrimary}>
          <Plus className="h-4 w-4" /> Nuevo producto
        </button>
      </SectionHeader>

      {/* filtros */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/35" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nombre, marca o id…"
            className={`${fieldCls} pl-10`}
          />
        </div>
        <div className="lg:w-56"><DropPicker drops={drops} value={dropFilter} onChange={setDropFilter} allLabel="Todos los drops" /></div>
        <select value={brandFilter} onChange={(event) => setBrandFilter(event.target.value)} className={`${fieldCls} lg:w-52`}>
           <option value="todas">Toda la marca</option>
          {BRAND_NAMES.map((brand) => (
            <option key={brand} value={brand}>{brand}</option>
          ))}
        </select>
      </div>

      <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-black/40">
        {list.length} de {products.length} prendas
      </p>

      {/* tabla */}
      {list.length > 0 ? (
        <div className="overflow-x-auto border border-black/10 bg-white">
          <table className="w-full min-w-[940px] text-left">
            <thead>
              <tr className="border-b border-black/10 bg-black/[0.03] text-[10px] uppercase tracking-[0.16em] text-black/40">
                <th className="px-4 py-3 font-bold">Prenda</th>
                <th className="px-4 py-3 font-bold">Drop</th>
                <th className="px-4 py-3 font-bold">Venta</th>
                <th className="px-4 py-3 font-bold">Costo</th>
                <th className="px-4 py-3 font-bold">Stock</th>
                <th className="px-4 py-3 font-bold">Etiqueta</th>
                <th className="px-4 py-3 text-right font-bold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {visible.map((product) => {
                const margin = product.price > 0 ? Math.round(((product.price - product.cost) / product.price) * 100) : 0;
                return (
                  <tr key={product.id} className="transition hover:bg-black/[0.03]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={product.image} alt="" className="h-12 w-10 shrink-0 border border-black/10 bg-black/5 object-cover" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-black">{product.name}</p>
                          <p className="truncate text-[11px] text-black/40">{product.brand} · {product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-black/60">{product.drop}</td>
                    <td className="px-4 py-3">
                      <span className="block text-sm font-bold tabular-nums text-black">{formatBs(product.price)}</span>
                      {product.oldPrice ? (
                        <span className="text-[11px] tabular-nums text-black/35 line-through">{formatBs(product.oldPrice)}</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <span className="block text-sm tabular-nums text-black/70">{formatBs(product.cost)}</span>
                      <span className={`text-[11px] tabular-nums ${margin < 0 ? 'text-red-500' : 'text-black/45'}`}>
                        margen {margin}%
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {product.stock === 0 ? (
                        <span className="inline-flex items-center bg-red-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-red-500">
                          Agotado
                        </span>
                      ) : product.stock <= 3 ? (
                        <span
                          title={`${product.stock} unidades`}
                          className="inline-flex items-center bg-[#B8755A]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A4F3B]"
                        >
                          {product.stock} uds
                        </span>
                      ) : (
                        <span
                          title={`${product.stock} unidades`}
                          className="inline-flex items-center bg-[#8E9A81]/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#55624A]"
                        >
                          {product.stock} uds
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {product.tag ? (
                        <span className={`inline-flex px-2 py-1 text-[9px] font-bold uppercase tracking-widest ${tagChip(product.tag)}`}>
                          {product.tag}
                        </span>
                      ) : (
                        <span className="text-[11px] text-black/30">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(product)} aria-label={`Editar ${product.name}`} className={btnIcon}>
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (consignments.some((entry) => entry.lines.some((line) => line.productId === product.id && line.qty > line.sold + line.returned))) notify('No se puede quitar una prenda con unidades pendientes en consignación.');
                            else setToDelete(product);
                          }}
                          aria-label={`Eliminar ${product.name}`}
                          className={`${btnIcon} hover:border-red-300 hover:text-red-500`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border border-dashed border-black/15 px-6 py-14 text-center">
          <p className="font-display text-xl text-black">SIN RESULTADOS</p>
          <p className="mx-auto mt-3 max-w-sm text-sm text-black/45">
            {products.length === 0
              ? 'El catálogo está vacío. Cargá la primera prenda para que aparezca en la tienda.'
              : 'Ninguna prenda coincide con esos filtros.'}
          </p>
          <button onClick={openNew} className={`${btnPrimary} mt-6`}>
            <Plus className="h-4 w-4" /> Nuevo producto
          </button>
        </div>
      )}

      {/* paginación (una sola página = sin controles) */}
      {list.length > 0 && totalPages > 1 && (
        <div className="mt-4 flex flex-col items-center justify-between gap-3 border border-black/10 bg-white px-4 py-3 sm:flex-row">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-black/45">
            Página <span className="text-black">{current}</span> de {totalPages} · {list.length} de {products.length} prendas
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button onClick={() => setPage(current - 1)} disabled={current <= 1} className={pageBtnCls}>
              Anterior
            </button>
            {pageNumbers(current, totalPages).map((entry, index) =>
              entry === '…' ? (
                <span key={`gap-${index}`} className="px-1 text-black/35">…</span>
              ) : (
                <button
                  key={entry}
                  onClick={() => setPage(entry)}
                  aria-current={entry === current ? 'page' : undefined}
                  className={entry === current ? pageActiveCls : pageBtnCls}
                >
                  {entry}
                </button>
              ),
            )}
            <button onClick={() => setPage(current + 1)} disabled={current >= totalPages} className={pageBtnCls}>
              Siguiente
            </button>
          </div>
        </div>
      )}
      </div>

      {/* formulario en página completa, sin modal ni scroll interior */}
      {draft && (
        <section className="min-h-[70vh]">
          <button type="button" onClick={close} className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-black/55 hover:text-black">
            <ArrowLeft className="h-4 w-4" /> Volver a productos
          </button>
          <SectionHeader title={isNew ? 'NUEVO PRODUCTO' : 'EDITAR PRODUCTO'} />
          <div className="border border-black/10 bg-white p-5 pb-24 sm:p-8 sm:pb-24">
            {/* 1. información */}
            <BlockTitle>Información</BlockTitle>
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
                <DropPicker drops={drops} value={draft.drop} onChange={(value) => set('drop', value)} />
              </Field>

              <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-black/45">Para quién</p><div className="flex gap-2">{GENDERS.map((item) =>
                <button type="button" key={item.id} onClick={() => set('gender', item.id)} aria-pressed={draft.gender === item.id}
                   className={`h-11 flex-1 border text-xs font-semibold ${draft.gender === item.id ? 'border-black bg-[#20364A] text-white' : 'border-black/15 bg-white hover:border-black/40'}`}>{item.label}</button>,
              )}</div></div>

              <div className="sm:col-span-2"><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-black/45">Categoría</p><div className="flex flex-wrap gap-2">{CATEGORIES.map((item) =>
                <button type="button" key={item.id} onClick={() => set('category', item.id)} aria-pressed={draft.category === item.id}
                   className={`h-9 border px-3 text-xs font-semibold ${draft.category === item.id ? 'border-black bg-[#20364A] text-white' : 'border-black/15 bg-white hover:border-black/40'}`}>{item.label}</button>,
              )}</div></div>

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
            </div>

            {/* 2. precios e inventario */}
            <div className="mt-7">
              <BlockTitle>Precios e inventario</BlockTitle>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Precio de venta (Bs)" hint="Obligatorio: es lo que paga el cliente.">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={draft.price || ''}
                    onChange={(event) => set('price', Number(event.target.value))}
                    className={fieldCls}
                  />
                </Field>

                <Field label="Precio anterior (opcional)" hint="Si tiene, se muestra tachado y habilita el descuento.">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={draft.oldPrice || ''}
                    onChange={(event) => set('oldPrice', Number(event.target.value) || undefined)}
                    className={fieldCls}
                  />
                </Field>

                <Field label="Precio de compra (Bs)" hint="Costo de la prenda: con esto el panel calcula la ganancia.">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={draft.cost || ''}
                    onChange={(event) => set('cost', Number(event.target.value))}
                    className={fieldCls}
                  />
                </Field>

                <Field label="Stock (unidades)" hint="0 = agotado en la tienda.">
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={draft.stock || ''}
                    onChange={(event) => set('stock', Number(event.target.value))}
                    className={fieldCls}
                  />
                </Field>
              </div>
            </div>

            {/* 3. imágenes */}
            <div className="mt-7">
              <BlockTitle>Imágenes</BlockTitle>

              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragging(false);
                  const files = Array.from(event.dataTransfer.files ?? []);
                  if (files.length) void addFiles(files);
                }}
                className={`border border-dashed px-4 py-7 text-center transition ${
                  dragging ? 'border-black bg-black/[0.04]' : 'border-black/20 bg-black/[0.02] hover:border-black/40'
                }`}
              >
                <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(event) => {
                      const files = Array.from(event.target.files ?? []);
                      event.target.value = '';
                      if (files.length) void addFiles(files);
                    }}
                  />
                  <UploadCloud className="h-6 w-6 text-black/45" />
                  <span className="text-xs font-semibold text-black/70">Arrastrá fotos o hacé clic</span>
                  <span className="text-[11px] text-black/45">JPG, PNG, WebP… · se comprimen solas</span>
                </label>
                {processing && (
                  <span className="mt-3 inline-flex items-center gap-2 text-[11px] font-medium text-black/55">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Procesando…
                  </span>
                )}
              </div>

              {gallery.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {gallery.map((src, index) => (
                    <div key={`${src.slice(-40)}-${index}`} className="group relative aspect-[3/4] overflow-hidden border border-black/10 bg-black/5">
                      <img src={src} alt="" className="h-full w-full object-cover" />
                      {index === 0 && (
                         <span className="absolute left-1 top-1 bg-[#20364A] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-widest text-white">
                          Principal
                        </span>
                      )}
                      <div className="absolute right-1 top-1 flex gap-1">
                        {index !== 0 && (
                          <button
                            type="button"
                            onClick={() => makeMain(index)}
                            title="Hacer foto principal"
                            className="flex h-6 w-6 items-center justify-center border border-black/10 bg-white/90 text-black/60 transition hover:text-black"
                          >
                            <Star className="h-3 w-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          title="Quitar foto"
                          className="flex h-6 w-6 items-center justify-center border border-black/10 bg-white/90 text-black/60 transition hover:border-red-300 hover:text-red-500"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="mt-2 text-[11px] text-black/45">
                {gallery.length} de {MAX_IMAGES} fotos · la primera es la principal de la tarjeta.
              </p>
            </div>

            {formError && (
              <p className="mt-5 border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-500">{formError}</p>
            )}
          </div>
          <div className="sticky bottom-0 z-20 -mx-5 flex flex-wrap items-center justify-end gap-3 border-t border-black/10 bg-white/95 px-5 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.06)] backdrop-blur sm:mx-0 sm:px-8">
            <button onClick={close} className={btnGhost}>Cancelar</button>
            <button onClick={save} disabled={processing} className={btnPrimary}>{processing ? 'Procesando fotos…' : isNew ? 'Publicar producto' : 'Guardar cambios'}</button>
          </div>
        </section>
      )}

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
