import { useState } from 'react';
import { formatBs, type Product, type StockMovement, type StockMovementLine } from '../../data/catalog';
import { useCatalog } from '../../state/CatalogContext';
import { Field, Modal, SectionHeader, btnGhost, btnPrimary, cardCls, fieldCls, useToast } from './ui';
import ProductPicker from './ProductPicker';
import ConsignmentsPanel from './ConsignmentsPanel';
import WizardProgress from './WizardProgress';

const LABELS: Record<StockMovement['type'], string> = {
  entrada: 'Entrada', salida: 'Salida', muestra: 'Muestra',
};
const PAGE_SIZE = 20;

export default function StockMovementsPanel() {
  const { products, lots, stockMovements, registerMovement } = useCatalog();
  const { notify, node } = useToast();
  const [type, setType] = useState<StockMovement['type'] | null>(null);
  const [lines, setLines] = useState<{ productId: string; name: string; qty: string; cost: string; salePrice: string }[]>([]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'inventory' | 'consignments'>('inventory');
  const [creating, setCreating] = useState(false);
  const [step, setStep] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState('');
  const pageCount = Math.max(1, Math.ceil(stockMovements.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleMovements = [...stockMovements].reverse().slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const selected = stockMovements.find((movement) => movement.id === selectedId);
  const movementLines = (movement: StockMovement): StockMovementLine[] => movement.lines ?? [{
    productId: movement.productId, qty: movement.qty, cost: movement.cost,
    salePrice: movement.salePrice, allocations: movement.allocations,
  }];
  const openNew = () => {
    setType(null); setLines([]); setNote('');
    setError(''); setStep(0); setConfirmed(false); setCreating(true);
  };
  const changeLine = (id: string, key: 'qty' | 'cost' | 'salePrice', value: string) =>
    setLines((current) => current.map((line) => line.productId === id ? { ...line, [key]: value } : line));
  const toggleProduct = (product: Product) => setLines((current) => current.some((line) => line.productId === product.id)
    ? current.filter((line) => line.productId !== product.id)
    : [...current, { productId: product.id, name: product.name, qty: '1', cost: String(product.cost),
      salePrice: String(product.basePrice ?? product.price) }]);

  return <div>
    <div className="mb-5 flex flex-wrap gap-2">
      <button className={tab === 'inventory' ? btnPrimary : btnGhost} onClick={() => setTab('inventory')}>Entradas y salidas</button>
      <button className={tab === 'consignments' ? btnPrimary : btnGhost} onClick={() => setTab('consignments')}>Consignaciones</button>
    </div>
    {tab === 'consignments' ? <ConsignmentsPanel /> : <>
    <SectionHeader title="MOVIMIENTOS DE STOCK">
      <button className={btnPrimary} onClick={openNew}>
        Registrar movimiento
      </button>
    </SectionHeader>
    <Modal open={creating} onClose={() => { setCreating(false); setError(''); }} title="REGISTRAR MOVIMIENTO" width="max-w-4xl"
      footer={<>
         {step > 0 && <button type="button" onClick={() => { setStep((current) => current - 1); setConfirmed(false); setError(''); }} className={btnGhost}>Atrás</button>}
         {step < 2 ? <button key={`next-${step}`} type="button" disabled={step === 0 ? !type : !lines.length} onClick={() => { setStep((current) => current + 1); setConfirmed(false); setError(''); }} className={btnPrimary}>{step === 1 ? 'Ir a cantidades y precios' : 'Siguiente: elegir prendas'}</button>
           : <button key="save" type="submit" form="stock-movement-form" disabled={!confirmed} className={btnPrimary}>Guardar movimiento</button>}
      </>}>
    <WizardProgress labels={['Tipo de movimiento', 'Elegir prendas', 'Cantidades y precios']} step={step} />
    {step === 0 && <div><p className="mb-3 text-sm text-black/60">¿Qué movimiento querés registrar?</p><div className="grid gap-2 sm:grid-cols-3">{Object.entries(LABELS).map(([id, label]) =>
      <button type="button" key={id} aria-pressed={type === id} onClick={() => {
        if (type !== id) setLines([]);
        setType(id as StockMovement['type']);
      }}
        className={`min-h-20 border px-5 py-4 text-left font-semibold ${type === id ? 'border-black bg-brand-volt/25' : 'border-black/15 bg-white hover:border-black/40'}`}>{label}</button>)}</div></div>}
     {step === 1 && <div className="space-y-3">
       <ProductPicker products={type === 'entrada' ? products : products.filter((entry) => entry.stock > 0)}
         selectedIds={lines.map((line) => line.productId)} onToggle={toggleProduct} onSelect={toggleProduct} label="Productos para el movimiento" />
       <p className="text-xs font-semibold text-black/65">{lines.length} {lines.length === 1 ? 'prenda seleccionada' : 'prendas seleccionadas'} · El siguiente paso permite indicar unidades{type === 'entrada' ? ', costos y precios.' : '.'}</p>
    </div>}
    {step === 2 && <form id="stock-movement-form" className="grid gap-4" onSubmit={(event) => {
       event.preventDefault();
       try {
         if (!type || !confirmed) return;
        registerMovement({ type, note, lines: lines.map((line) => ({
          productId: line.productId, qty: Number(line.qty),
          cost: type === 'entrada' ? Number(line.cost) : undefined,
          salePrice: type === 'entrada' ? Number(line.salePrice) : undefined,
        })) });
        setError(''); setCreating(false); notify('Movimiento registrado');
      } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo registrar el movimiento.'); }
    }}>
       <p className="text-sm font-semibold">{type ? LABELS[type] : ''} · {lines.length} {lines.length === 1 ? 'prenda' : 'prendas'}</p>
      <p className="text-xs text-black/55">{type === 'entrada'
        ? 'Indicá la cantidad, el costo del nuevo lote y el precio público de cada prenda.'
        : 'Indicá cuántas unidades salen de cada prenda. El costo se toma de los lotes existentes (FIFO).'}</p>
      <div className="space-y-3">{lines.map((line) => {
        const product = products.find((item) => item.id === line.productId);
         return <div key={line.productId} className={`grid items-end gap-2 border-t border-black/10 pt-3 ${type === 'entrada' ? 'sm:grid-cols-3' : 'sm:grid-cols-[1fr_140px]'}`}>
           <div className="flex flex-wrap items-baseline justify-between gap-2 sm:col-span-full">
            <p className="text-sm font-semibold">{line.name}</p>
            <p className="text-xs text-black/50">Disponible: {product?.stock ?? 0}{type === 'entrada' ? '' : ` · Lotes: ${lots.filter((lot) => lot.productId === line.productId && lot.remaining > 0).map((lot) => `${lot.remaining} a ${formatBs(lot.cost)}`).join(' · ') || 'sin unidades'}`}</p>
          </div>
          <Field label="Unidades"><input aria-label={`Unidades ${line.name}`} required type="number" min="1" step="1" max={type === 'entrada' ? undefined : product?.stock} value={line.qty} onChange={(event) => changeLine(line.productId, 'qty', event.target.value)} className={fieldCls} /></Field>
          {type === 'entrada' && <>
            <Field label="Costo unitario del nuevo lote (Bs)"><input aria-label={`Costo ${line.name}`} required type="number" min="0" step="0.01" value={line.cost} onChange={(event) => changeLine(line.productId, 'cost', event.target.value)} className={fieldCls} /></Field>
            <Field label="Nuevo precio público (Bs)"><input aria-label={`Precio público ${line.name}`} required type="number" min="0.01" step="0.01" value={line.salePrice} onChange={(event) => changeLine(line.productId, 'salePrice', event.target.value)} className={fieldCls} /></Field>
          </>}
        </div>;
      })}</div>
       <p className="border-t border-black/10 pt-3 text-sm font-semibold">Total: {lines.reduce((sum, line) => sum + (Number(line.qty) || 0), 0)} unidades
         {type === 'entrada' && ` · Costo ${formatBs(lines.reduce((sum, line) => sum + (Number(line.qty) || 0) * (Number(line.cost) || 0), 0))}`}</p>
       <Field label="Nota / referencia"><input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Opcional" className={fieldCls} /></Field>
       <label className="flex cursor-pointer items-start gap-3 border border-black/15 bg-black/[0.03] p-3 text-sm">
         <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[#B9FF52]" />
         Confirmo que revisé las cantidades{type === 'entrada' ? ', costos y precios' : ''} de este movimiento.
       </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </form>}
    </Modal>
      <div className="space-y-2">{visibleMovements.map((movement) =>
       <button type="button" key={movement.id} onClick={() => setSelectedId(movement.id)}
         className={`${cardCls} flex w-full flex-wrap items-center justify-between gap-3 p-4 text-left text-sm hover:border-black/40`}>
         <span><strong>{LABELS[movement.type] ?? 'Consignación anterior'} · {movementLines(movement).length} {movementLines(movement).length === 1 ? 'prenda' : 'prendas'}</strong>
           <span className="block text-xs text-black/50">{new Date(movement.date).toLocaleString('es-BO')} {movement.note && `· ${movement.note}`}</span></span>
         <strong className="shrink-0 text-sm">{movement.type === 'entrada' ? '+' : '−'}{movement.qty} uds.</strong>
       </button>)}
       {!stockMovements.length && <p className="text-sm text-black/50">Todavía no hay movimientos registrados.</p>}
      </div>
      {pageCount > 1 && <nav aria-label="Paginación de movimientos de stock" className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <button type="button" className={btnGhost} disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Anterior</button>
        <span className="text-xs text-black/60">Página {currentPage} de {pageCount} · {stockMovements.length} movimientos</span>
        <button type="button" className={btnGhost} disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Siguiente</button>
      </nav>}
     <Modal open={Boolean(selected)} onClose={() => setSelectedId('')} title={`MOVIMIENTO · ${selected ? LABELS[selected.type] ?? 'Consignación anterior' : ''}`} width="max-w-4xl">
       {selected && <div className="space-y-5 text-sm">
         <div className="grid gap-2 sm:grid-cols-3">
           <p className="bg-black/5 p-3">Fecha <strong className="block">{new Date(selected.date).toLocaleString('es-BO')}</strong></p>
           <p className="bg-black/5 p-3">Prendas <strong className="block">{movementLines(selected).length}</strong></p>
           <p className="bg-black/5 p-3">Unidades <strong className="block">{selected.type === 'entrada' ? '+' : '−'}{selected.qty}</strong></p>
         </div>
         {selected.note && <p><strong>Nota / referencia:</strong> {selected.note}</p>}
         <div className="divide-y divide-black/10 border-t border-black/10">{movementLines(selected).map((line, index) => {
           const product = products.find((item) => item.id === line.productId);
           return <div key={`${line.productId}-${index}`} className="flex items-start gap-3 py-3">
             {product && <img src={product.image} alt="" className="h-12 w-12 shrink-0 object-cover" />}
             <div className="min-w-0 flex-1"><strong className="block">{product?.name ?? line.productId}</strong>
               <p className="text-xs text-black/50">{line.productId} · {line.qty} {line.qty === 1 ? 'unidad' : 'unidades'}</p>
               {selected.type === 'entrada'
                 ? <p className="mt-1 text-xs text-black/65">Costo unitario: {formatBs(line.cost ?? 0)} · Precio público: {formatBs(line.salePrice ?? 0)} · Costo total: {formatBs(line.qty * (line.cost ?? 0))}</p>
                 : <p className="mt-1 text-xs text-black/65">Lotes utilizados: {line.allocations?.length
                   ? line.allocations.map((lot) => `${lot.qty} × ${formatBs(lot.cost)}`).join(' · ') : 'Sin detalle de lotes'}</p>}
             </div>
           </div>;
         })}</div>
       </div>}
     </Modal>
    </>}
    {node}
  </div>;
}
