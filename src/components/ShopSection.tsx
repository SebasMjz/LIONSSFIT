import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Ban, Check, ChevronDown, Filter, Grid2X2, List, Loader2, Plus, SlidersHorizontal, X } from 'lucide-react';
import { formatBs, type Category, type Gender, type Product } from '../data/catalog';
import { BRAND_STYLES, DROP_STYLES, brandStyle, dropStyle } from '../data/theme';
import { useCatalog } from '../state/CatalogContext';
import SmartImage from './SmartImage';

const GENDER_OPTIONS: { id: Gender | 'todos'; label: string }[] = [
  { id: 'todos', label: 'Todo' },
  { id: 'hombre', label: 'Hombre' },
  { id: 'mujer', label: 'Mujer' },
];

const CATEGORY_OPTIONS: { id: Category | 'todas'; label: string }[] = [
  { id: 'todas', label: 'Todas las prendas' },
  { id: 'hoodies', label: 'Hoodies' },
  { id: 'camisetas', label: 'Camisetas' },
  { id: 'leggings', label: 'Leggings' },
  { id: 'sudaderas', label: 'Sudaderas' },
  { id: 'tanques', label: 'Tanques' },
];

/**
 * Lanza un "+" desde el botón hasta el ícono del carrito (navbar) para que se
 * note que la prenda entró al carrito. Usa la Web Animations API y se
 * autoelimina: nada queda en el DOM al terminar.
 */
function flyToCart(from: DOMRect, source: HTMLElement) {
  const cartBtn = document.querySelector<HTMLElement>('button[aria-label="Abrir carrito"]');
  if (!cartBtn) return;
  const to = cartBtn.getBoundingClientRect();

  const dot = document.createElement('div');
  dot.setAttribute('aria-hidden', 'true');
  dot.textContent = '+';
  const size = 34;
  dot.style.cssText = `position:fixed;left:${from.left + from.width / 2 - size / 2}px;top:${
    from.top + from.height / 2 - size / 2
  }px;width:${size}px;height:${size}px;border-radius:9999px;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;font:700 20px/1 system-ui;z-index:130;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,0.35);`;
  document.body.appendChild(dot);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);

  // el botón de origen hace un "pop"
  source.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(0.82)' }, { transform: 'scale(1)' }],
    { duration: 320, easing: 'ease-out' },
  );

  const anim = dot.animate(
    [
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.35 - 70}px) scale(1.25)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.45)`, opacity: 0.6 },
    ],
    { duration: 720, easing: 'cubic-bezier(0.4,0,0.2,1)' },
  );
  anim.onfinish = () => {
    dot.remove();
    // el carrito "recibe" el + con un pequeño rebote
    cartBtn.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }],
      { duration: 340, easing: 'ease-out' },
    );
  };
}

interface FiltersProps {
  gender: Gender | 'todos';
  category: Category | 'todas';
  drop: string;
  setGender: (value: Gender | 'todos') => void;
  setCategory: (value: Category | 'todas') => void;
  setDrop: (value: string) => void;
  close?: () => void;
}

function FilterPanel({ gender, category, drop, setGender, setCategory, setDrop, close }: FiltersProps) {
  const { drops } = useCatalog();
  const reset = () => {
    setGender('todos');
    setCategory('todas');
    setDrop('todos');
  };

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex items-center justify-between border-b border-black/10 pb-5">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          <span className="font-display text-sm">FILTRAR POR</span>
        </div>
        <button onClick={reset} className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/45 transition hover:text-black">
          Limpiar
        </button>
      </div>

      <div className="divide-y divide-black/10 overflow-y-auto">
        <fieldset className="py-5">
          <legend className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-black/50">Para quién</legend>
          <div className="space-y-3">
            {GENDER_OPTIONS.map((option) => (
              <label key={option.id} className="flex cursor-pointer items-center justify-between text-sm">
                <span>{option.label}</span>
                <input
                  type="radio"
                  name="gender"
                  checked={gender === option.id}
                  onChange={() => setGender(option.id)}
                  className="h-4 w-4 accent-black"
                />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="py-5">
          <legend className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-black/50">Categoría</legend>
          <div className="space-y-3">
            {CATEGORY_OPTIONS.map((option) => (
              <label key={option.id} className="flex cursor-pointer items-center justify-between text-sm">
                <span>{option.label}</span>
                <input
                  type="radio"
                  name="category"
                  checked={category === option.id}
                  onChange={() => setCategory(option.id)}
                  className="h-4 w-4 accent-black"
                />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="py-5">
          <legend className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-black/50">Colección</legend>
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center justify-between text-sm">
              <span>Todos los drops</span>
              <input type="radio" name="drop" checked={drop === 'todos'} onChange={() => setDrop('todos')} className="h-4 w-4 accent-black" />
            </label>
            {drops.map((item) => (
              <label key={item} className="flex cursor-pointer items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-2 truncate">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: dropStyle(item).color }} />
                  <span className="truncate">{item.replace('Drop ', '')}</span>
                </span>
                <input type="radio" name="drop" checked={drop === item} onChange={() => setDrop(item)} className="h-4 w-4 accent-black" />
              </label>
            ))}
          </div>
        </fieldset>

        {/* marcas: sin filtro, pero con su color (cada marca se distingue) */}
        <div className="py-5">
          <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-black/50">Marcas que manejamos</p>
          <div className="flex flex-wrap gap-x-4 gap-y-2.5">
            {Object.values(BRAND_STYLES).map((item) => (
              <span key={item.name} className="flex items-center gap-2 text-xs font-semibold text-black/60">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color, outline: '1px solid rgba(0,0,0,0.14)' }} />
                {item.name}
              </span>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-black/40">
            Traemos ropa original de estas marcas. El color de cada prenda en la tienda indica de qué marca es.
          </p>
        </div>
      </div>

      {close && (
        <button
          onClick={close}
          className="sticky bottom-0 mt-4 flex w-full shrink-0 items-center justify-center gap-2 bg-black py-4 font-display text-xs text-white shadow-[0_-12px_20px_rgba(255,255,255,0.9)]"
        >
          VER RESULTADOS <Check className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="space-y-3">
      <div className="aspect-[0.78] w-full bg-black/5 lz-shimmer" />
      <div className="h-3 w-2/3 rounded-full bg-black/5 lz-shimmer" />
      <div className="h-3 w-1/3 rounded-full bg-black/5 lz-shimmer" />
    </div>
  );
}

export default function ShopSection({ onPreview, onQuickAdd }: { onPreview: (product: Product) => void; onQuickAdd: (product: Product) => void }) {
  const { products } = useCatalog();
  const [gender, setGender] = useState<Gender | 'todos'>('todos');
  const [category, setCategory] = useState<Category | 'todas'>('todas');
  const [drop, setDrop] = useState('todos');
  const [sort, setSort] = useState('featured');
  const [filterOpen, setFilterOpen] = useState(false);
  const [grid, setGrid] = useState<'grid' | 'list'>('grid');
  const [filtering, setFiltering] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const firstFilter = useRef(true);

  // el "+" vuelve a su estado normal después de un rato
  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(null), 1400);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const filtered = useMemo(() => {
    const result = products.filter(
      (product) =>
        (gender === 'todos' || product.gender === gender) &&
        (category === 'todas' || product.category === category) &&
        (drop === 'todos' || product.drop === drop),
    );
    if (sort === 'price-low') return [...result].sort((a, b) => a.price - b.price);
    if (sort === 'price-high') return [...result].sort((a, b) => b.price - a.price);
    if (sort === 'new') return [...result].sort((a, b) => Number(Boolean(b.tag)) - Number(Boolean(a.tag)));
    return result;
  }, [category, drop, gender, sort, products]);

  // se nota el "cargando" al aplicar cualquier filtro
  useEffect(() => {
    if (firstFilter.current) {
      firstFilter.current = false;
      return;
    }
    setFiltering(true);
    const timer = window.setTimeout(() => setFiltering(false), 420);
    return () => window.clearTimeout(timer);
  }, [gender, category, drop, sort]);

  const activeChips: { key: string; label: string; clear: () => void }[] = [];
  if (gender !== 'todos') {
    activeChips.push({ key: 'gender', label: gender, clear: () => setGender('todos') });
  }
  if (category !== 'todas') {
    activeChips.push({ key: 'category', label: CATEGORY_OPTIONS.find((o) => o.id === category)?.label ?? category, clear: () => setCategory('todas') });
  }
  if (drop !== 'todos') {
    activeChips.push({ key: 'drop', label: drop.replace('Drop ', ''), clear: () => setDrop('todos') });
  }

  const filterProps = { gender, category, drop, setGender, setCategory, setDrop };

  return (
    <section id="tienda" className="bg-[#f6f6f4] py-20 text-black sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="border-b border-black pb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.34em] text-black/50">Leozma / tienda online</p>
          <div className="mt-4 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="font-display text-5xl leading-[0.84] tracking-[-0.07em] sm:text-7xl">
              LA TIENDA<span className="text-black/25">.</span>
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-black/60">
              Elige tu marca, encuentra tu fit y mira cada prenda antes de decidir. Todo en Bs. y con envío a
              todo Bolivia.
            </p>
          </div>
        </div>

        {/* marcas (informativo: cada una con su color) */}
        <div className="lz-hide-scroll mt-6 flex gap-2 overflow-x-auto pb-1">
          <span className="flex shrink-0 items-center gap-2 bg-black px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
            Marcas
          </span>
          {Object.values(BRAND_STYLES).map((item) => (
            <span
              key={item.name}
              className="flex shrink-0 items-center gap-2 border border-black/10 bg-white px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-black/55"
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color, outline: '1px solid rgba(0,0,0,0.15)' }} />
              {item.name}
            </span>
          ))}
        </div>

        {/* barra de herramientas */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-5">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setFilterOpen(true)}
              className="relative flex items-center gap-2 border border-black bg-white px-4 py-3 text-xs font-bold uppercase tracking-[0.15em] transition hover:bg-black hover:text-white"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filtros
              {activeChips.length > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-volt px-1.5 text-[10px] font-bold text-black">
                  {activeChips.length}
                </span>
              )}
            </button>

            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-black/50">
              {filtering && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {filtering ? 'Aplicando filtros…' : `${filtered.length} prendas`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="h-10 appearance-none border border-black/15 bg-white pl-3 pr-9 text-xs font-bold outline-none"
              >
                <option value="featured">Destacados</option>
                <option value="new">Recién llegados</option>
                <option value="price-low">Precio: menor a mayor</option>
                <option value="price-high">Precio: mayor a menor</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4" />
            </div>
            <button
              onClick={() => setGrid('grid')}
              className={`hidden h-10 w-10 items-center justify-center border lg:flex ${grid === 'grid' ? 'border-black bg-black text-white' : 'border-black/15 bg-white'}`}
              aria-label="Vista cuadrícula"
            >
              <Grid2X2 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setGrid('list')}
              className={`hidden h-10 w-10 items-center justify-center border lg:flex ${grid === 'list' ? 'border-black bg-black text-white' : 'border-black/15 bg-white'}`}
              aria-label="Vista lista"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* filtros activos */}
        {activeChips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                onClick={chip.clear}
                className="group flex items-center gap-2 border border-black bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] transition hover:bg-black hover:text-white"
              >
                {chip.label}
                <X className="h-3 w-3 opacity-50 group-hover:opacity-100" />
              </button>
            ))}
            <button
              onClick={() => {
                setGender('todos');
                setCategory('todas');
                setDrop('todos');
              }}
              className="px-2 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-black/40 underline underline-offset-4 transition hover:text-black"
            >
              Limpiar todo
            </button>
          </div>
        )}

        {/* catálogo a ancho completo */}
        <div className={`mt-8 ${grid === 'grid' ? 'grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5' : 'grid gap-4'}`}>
          {filtering
            ? Array.from({ length: grid === 'grid' ? 10 : 5 }).map((_, index) => <CardSkeleton key={index} />)
            : filtered.map((product, index) => {
                const style = brandStyle(product.brand);
                const accent = DROP_STYLES[product.drop]?.color ?? style.color;
                const soldOut = product.stock <= 0;
                const lowStock = product.stock > 0 && product.stock <= 3;
                return (
                  <div key={product.id} className="relative" style={{ animation: `riseIn 0.55s cubic-bezier(0.22,1,0.36,1) ${Math.min(index * 45, 360)}ms both` }}>
                    <button
                      onClick={() => onPreview(product)}
                      className={`group w-full text-left ${grid === 'list' ? 'flex gap-4 border-b border-black/10 pb-4' : ''}`}
                    >
                      <div
                        className={`relative overflow-hidden bg-[#f1f1ef] ${grid === 'list' ? 'h-36 w-28 shrink-0' : 'aspect-[0.78]'}`}
                      >
                        <span className="absolute inset-x-0 top-0 z-10 h-1.5" style={{ backgroundColor: accent }} aria-hidden="true" />
                        <SmartImage
                          src={product.image}
                          alt={product.name}
                          placeholder={accent}
                          className="absolute inset-0 h-full w-full"
                          imgClassName="grayscale-[0.14] transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
                        />
                        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-black px-3 py-3 text-center text-[10px] font-bold uppercase tracking-[0.15em] text-white transition duration-300 group-hover:translate-y-0">
                          Ver prenda
                        </div>
                        {(product.tag || soldOut) && (
                          <div
                            className={`absolute z-10 flex flex-col items-start gap-2 ${
                              grid === 'list' ? 'bottom-3 left-3' : 'left-3 top-3'
                            }`}
                          >
                            {product.tag && (
                              <span className="bg-white px-2 py-1 text-[9px] font-bold uppercase tracking-widest">
                                {product.tag}
                              </span>
                            )}
                            {soldOut && (
                              <span className="bg-red-50 px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-red-500">
                                AGOTADO
                              </span>
                            )}
                          </div>
                        )}

                        {product.model3d && (
                          <span className="absolute bottom-3 right-3 flex items-center gap-1 bg-black px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-white">
                            3D
                          </span>
                        )}
                      </div>
                      <div className={grid === 'list' ? 'pt-2' : 'pt-3'}>
                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-black/45">
                          <span className="truncate">{product.brand}</span>
                          <span className="h-1 w-1 shrink-0 rounded-full bg-black/30" />
                          <span className="shrink-0">{product.gender}</span>
                        </div>
                        <h3 className="mt-2 truncate text-sm font-bold sm:text-base">{product.name}</h3>
                        <p className="mt-2 flex items-baseline gap-2 font-display text-base">
                          {formatBs(product.price)}
                          {product.oldPrice && (
                            <span className="font-body text-xs font-medium text-black/40 line-through">
                              {formatBs(product.oldPrice)}
                            </span>
                          )}
                        </p>
                        {lowStock && (
                          <p className="mt-1.5 inline-flex w-fit bg-amber-50 px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-amber-600">
                            Últimas {product.stock} unidades
                          </p>
                        )}
                      </div>
                    </button>

                    {/* compra rápida: agrega al carrito sin entrar a la ficha (deshabilitada si no hay stock) */}
                    <button
                      type="button"
                      disabled={soldOut}
                      onClick={(event) => {
                        onQuickAdd(product);
                        setJustAdded(product.id);
                        flyToCart(event.currentTarget.getBoundingClientRect(), event.currentTarget);
                      }}
                      aria-label={soldOut ? `${product.name} agotado` : `Agregar ${product.name} al carrito`}
                      className={`absolute z-20 flex h-10 w-10 items-center justify-center rounded-full border transition ${
                        soldOut
                          ? 'cursor-not-allowed border-black/10 bg-black/5 text-black/25'
                          : 'border-black/10 bg-white text-black shadow-[0_4px_14px_rgba(0,0,0,0.28)] hover:bg-black hover:text-white'
                      } ${grid === 'list' ? 'left-[60px] top-3' : 'right-3 top-3'}`}
                    >
                      {soldOut ? (
                        <Ban className="h-4 w-4" />
                      ) : justAdded === product.id ? (
                        <Check className="h-4 w-4" strokeWidth={3} />
                      ) : (
                        <Plus className="h-4 w-4" strokeWidth={2.5} />
                      )}
                    </button>
                  </div>
                );
              })}
        </div>

        {!filtering && filtered.length === 0 && (
          <div className="py-24 text-center">
            <p className="font-display text-3xl">NADA CON ESOS FILTROS</p>
            <p className="mt-3 text-sm text-black/50">Probá con otra categoría u otra colección.</p>
            <button
              onClick={() => {
                setGender('todos');
                setCategory('todas');
                setDrop('todos');
              }}
              className="mt-6 bg-black px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {/* menú lateral de filtros (web + móvil) — en portal para quedar sobre la navbar */}
      {filterOpen &&
        createPortal(
          <div className="fixed inset-0 z-[90]">
            <button onClick={() => setFilterOpen(false)} className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" aria-label="Cerrar filtros" />
            <aside className="absolute left-0 top-0 flex h-full w-[88%] max-w-sm animate-slideInLeft flex-col bg-white p-5 shadow-2xl lg:max-w-md lg:p-7">
              <div className="mb-5 flex shrink-0 justify-end">
                <button
                  onClick={() => setFilterOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-black/15 transition hover:bg-black hover:text-white"
                  aria-label="Cerrar panel"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="-mr-2 min-h-0 flex-1 overflow-y-auto pr-2">
                <FilterPanel {...filterProps} close={() => setFilterOpen(false)} />
              </div>
            </aside>
          </div>,
          document.body,
        )}
    </section>
  );
}
