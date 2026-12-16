import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

/** Selector de drops con búsqueda; útil cuando el catálogo tenga muchos. */
export default function DropPicker({ drops, value, onChange, allLabel }: {
  drops: string[];
  value: string;
  onChange: (value: string) => void;
  allLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapper = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  const options = drops.filter((drop) => drop.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return (
    <div ref={wrapper} className="relative w-full" onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}>
      <button type="button" aria-expanded={open} aria-haspopup="listbox" onClick={() => { setOpen((prev) => !prev); setQuery(''); }}
        className="flex h-11 w-full items-center justify-between gap-2 border border-black/15 bg-white px-3 text-left text-sm text-black hover:border-black/40">
        <span className="truncate">{value === 'todos' ? allLabel ?? 'Todos los drops' : value || 'Elegí un drop'}</span><ChevronDown className="h-4 w-4 shrink-0 text-black/45" />
      </button>
      {open && <div className="absolute inset-x-0 top-full z-30 mt-1 border border-black/15 bg-white p-2 shadow-xl">
        <div className="relative"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-black/40" />
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar drop…" aria-label="Buscar drop"
            className="h-9 w-full border border-black/10 bg-black/[0.02] pl-9 pr-2 text-sm outline-none focus:border-black" /></div>
        <div role="listbox" aria-label="Drops" className="mt-2 max-h-44 overflow-y-auto">
          {allLabel && <button type="button" role="option" aria-selected={value === 'todos'} onClick={() => { onChange('todos'); setOpen(false); }}
            className="flex w-full items-center justify-between p-2 text-left text-sm hover:bg-black/5">{allLabel}{value === 'todos' && <Check className="h-4 w-4" />}</button>}
          {options.map((drop) => <button type="button" role="option" aria-selected={value === drop} key={drop} onClick={() => { onChange(drop); setOpen(false); }}
            className="flex w-full items-center justify-between gap-2 p-2 text-left text-sm hover:bg-black/5"><span className="truncate">{drop}</span>{value === drop && <Check className="h-4 w-4 shrink-0" />}</button>)}
          {!options.length && <p className="p-3 text-xs text-black/45">Ningún drop coincide.</p>}
        </div>
      </div>}
    </div>
  );
}
