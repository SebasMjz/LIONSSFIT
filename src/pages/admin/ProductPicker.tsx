import { useState } from 'react';
import { Search } from 'lucide-react';
import { formatBs, type Product } from '../../data/catalog';
import { fieldCls } from './ui';

interface Props {
  products: Product[];
  onSelect: (product: Product) => void;
  selectedId?: string;
  excludeIds?: string[];
  selectedIds?: string[];
  onToggle?: (product: Product) => void;
  label?: string;
}

export default function ProductPicker({ products, onSelect, selectedId, excludeIds = [], selectedIds, onToggle, label = 'Buscar prenda' }: Props) {
  const [query, setQuery] = useState('');
  const filtered = products.filter((product) => !excludeIds.includes(product.id)
    && `${product.name} ${product.brand} ${product.id}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return <div>
    <label className="relative block">
      <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-black/50">{label}</span>
      <Search className="absolute bottom-3 left-3 h-4 w-4 text-black/40" />
      <input aria-label={label} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre, marca o ID…" className={`${fieldCls} pl-9`} />
    </label>
    <div className="mt-1 text-xs text-black/55">{selectedIds ? `${selectedIds.length} seleccionadas · ` : ''}{filtered.length} resultados</div>
    <div className="mt-2 max-h-64 overflow-y-auto border border-black/10 bg-white">
      {filtered.map((product) => onToggle ? <label key={product.id} className="flex cursor-pointer items-center gap-3 border-b border-black/5 p-2 last:border-b-0 hover:bg-black/5">
        <input type="checkbox" aria-label={`Seleccionar ${product.name}`} checked={selectedIds?.includes(product.id) ?? false}
          onChange={() => onToggle(product)} className="h-4 w-4 shrink-0 accent-[#B9FF52]" />
        <img src={product.image} alt="" className="h-10 w-10 shrink-0 object-cover" />
        <span className="min-w-0 flex-1"><strong className="block truncate text-sm">{product.name}</strong><span className="text-[11px] text-black/50">{product.brand} · {product.id} · {product.stock} disp.</span></span>
        <span className="shrink-0 text-xs font-semibold">{formatBs(product.basePrice ?? product.price)}</span>
      </label> : <button type="button" key={product.id} onClick={() => { onSelect(product); setQuery(''); }}
        aria-pressed={selectedId === product.id}
        className={`flex w-full items-center gap-3 border-b border-black/5 p-2 text-left last:border-b-0 hover:bg-black/5 ${selectedId === product.id ? 'bg-brand-volt/20' : ''}`}>
        <img src={product.image} alt="" className="h-10 w-10 shrink-0 object-cover" />
        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{product.name}</span><span className="text-[11px] text-black/50">{product.id} · {product.brand} · {product.stock} disp.</span></span>
        <span className="shrink-0 text-xs font-semibold">{formatBs(product.price)}</span>
      </button>)}
      {!filtered.length && <p className="p-3 text-sm text-black/45">Sin resultados.</p>}
    </div>
  </div>;
}
