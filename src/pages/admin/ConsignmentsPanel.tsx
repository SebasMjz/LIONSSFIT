import { useState } from 'react';
import { formatBs, type Consignment, type Product } from '../../data/catalog';
import { useCatalog } from '../../state/CatalogContext';
import { roundMoney } from '../../lib/inventory';
import { Field, Modal, SectionHeader, btnGhost, btnPrimary, cardCls, fieldCls, useToast } from './ui';
import ProductPicker from './ProductPicker';
import WizardProgress from './WizardProgress';

const totals = (entry: Consignment) => {
  const sold = roundMoney(entry.lines.reduce((sum, line) => sum + line.sold * line.price, 0));
  const paid = roundMoney(entry.payments.reduce((sum, payment) => sum + payment.amount, 0));
  const pending = entry.lines.reduce((sum, line) => sum + line.qty - line.sold - line.returned, 0);
  return { sold, paid, pending, balance: roundMoney(sold - paid) };
};

export default function ConsignmentsPanel() {
  const { products, consignments, createConsignment, sellConsigned, payConsignment, refundConsignment, returnConsigned } = useCatalog();
  const { notify, node } = useToast();
  const [creating, setCreating] = useState(false);
  const [step, setStep] = useState(0);
  const [customer, setCustomer] = useState('');
  const [note, setNote] = useState('');
  const [lines, setLines] = useState<{ productId: string; name: string; qty: string; price: string }[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [qtyByProduct, setQtyByProduct] = useState<Record<string, string>>({});
  const [payment, setPayment] = useState('');
  const [paymentNote, setPaymentNote] = useState('');
  const [refund, setRefund] = useState(false);
  const [error, setError] = useState('');
  const selected = consignments.find((entry) => entry.id === selectedId);

  const toggle = (product: Product) => setLines((previous) => previous.some((line) => line.productId === product.id)
    ? previous.filter((line) => line.productId !== product.id)
    : [...previous, { productId: product.id, name: product.name, qty: '1', price: String(product.price) }]);
  const change = (id: string, key: 'qty' | 'price', value: string) =>
    setLines((previous) => previous.map((line) => line.productId === id ? { ...line, [key]: value } : line));
  const action = (run: () => void, success: string) => {
    try { run(); setError(''); notify(success); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo registrar la operación.'); }
  };

  return <div>
    <SectionHeader title="CONSIGNACIONES">
      <button onClick={() => { setStep(0); setLines([]); setCustomer(''); setNote(''); setError(''); setCreating(true); }} className={btnPrimary}>Nueva consignación</button>
    </SectionHeader>
    <Modal open={creating} onClose={() => setCreating(false)} title="NUEVA CONSIGNACIÓN" width="max-w-4xl"
      footer={<>
        {step === 1 && <button type="button" onClick={() => { setStep(0); setError(''); }} className={btnGhost}>Atrás</button>}
        {step === 0 ? <button type="button" disabled={!lines.length} onClick={() => setStep(1)} className={btnPrimary}>Siguiente</button>
          : <button type="submit" form="consignment-form" className={btnPrimary}>Entregar {lines.length} {lines.length === 1 ? 'prenda' : 'prendas'}</button>}
      </>}>
    <WizardProgress labels={['Elegir prendas', 'Cantidades y precios']} step={step} />
    {step === 0 && <div className="space-y-3">
       <ProductPicker products={products.filter((product) => product.stock > 0)} selectedIds={lines.map((line) => line.productId)} onToggle={toggle} onSelect={toggle} label="Elegir prendas" />
      <p className="text-xs font-semibold text-black/65">{lines.length} {lines.length === 1 ? 'prenda seleccionada' : 'prendas seleccionadas'}</p>
      <div className="max-h-24 divide-y divide-black/10 overflow-y-auto">{lines.map((line) => <div key={line.productId} className="flex items-center justify-between gap-2 py-1 text-sm">
        <span className="truncate">{line.name}</span>
        <button type="button" onClick={() => setLines((previous) => previous.filter((item) => item.productId !== line.productId))} className="shrink-0 text-xs font-semibold text-red-600">Quitar</button>
      </div>)}</div>
    </div>}
    {step === 1 && <form id="consignment-form" className="space-y-4" onSubmit={(event) => {
      event.preventDefault();
      action(() => {
        createConsignment({ customer, note, lines: lines.map((line) =>
          ({ productId: line.productId, qty: Number(line.qty), price: Number(line.price) })) });
        setCreating(false); setCustomer(''); setNote(''); setLines([]);
      }, 'Consignación registrada');
    }}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Persona o negocio"><input required value={customer} onChange={(event) => setCustomer(event.target.value)} placeholder="¿A quién se entregan?" className={fieldCls} /></Field>
        <Field label="Referencia / acuerdo"><input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Opcional" className={fieldCls} /></Field>
      </div>
      <div className="max-h-[36vh] space-y-2 overflow-y-auto pr-1">{lines.map((line) => <div key={line.productId} className="grid items-end gap-2 border-t border-black/10 pt-3 sm:grid-cols-[1fr_90px_120px]">
        <div><p className="text-sm font-semibold">{line.name}</p><p className="text-xs text-black/45">{products.find((product) => product.id === line.productId)?.stock} disponibles</p></div>
        <Field label="Unidades"><input aria-label={`Unidades ${line.name}`} required type="number" min="1" step="1" max={products.find((product) => product.id === line.productId)?.stock} value={line.qty} onChange={(event) => change(line.productId, 'qty', event.target.value)} className={fieldCls} /></Field>
        <Field label="Precio pactado"><input aria-label={`Precio ${line.name}`} required type="number" min="0.01" step="0.01" value={line.price} onChange={(event) => change(line.productId, 'price', event.target.value)} className={fieldCls} /></Field>
      </div>)}</div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </form>}
    </Modal>
    <div className="space-y-2">{[...consignments].reverse().map((entry) => {
      const { sold, paid, pending, balance } = totals(entry);
      return <button key={entry.id} onClick={() => { setSelectedId(entry.id); setError(''); }}
        className={`${cardCls} flex w-full flex-wrap items-center justify-between gap-3 p-4 text-left text-sm hover:border-black/40`}>
        <span><strong>{entry.customer}</strong><span className="ml-2 text-xs text-black/40">{new Date(entry.date).toLocaleDateString('es-BO')}</span><span className="block text-xs text-black/50">{entry.lines.map((line) => `${line.qty}× ${line.name}`).join(' · ')}</span></span>
        <span className="text-right text-xs">Pendientes: {pending}<span className="block">Vendido {formatBs(sold)} · Cobrado {formatBs(paid)}</span><strong className={balance > 0 ? 'text-amber-600' : ''}>{balance > 0 ? `Por cobrar ${formatBs(balance)}` : balance < 0 ? `A favor ${formatBs(-balance)}` : 'Sin deuda vencida'}</strong></span>
      </button>;
    })}{!consignments.length && <p className="text-sm text-black/50">Todavía no hay consignaciones.</p>}</div>
    <Modal open={Boolean(selected)} onClose={() => setSelectedId('')} title={`CONSIGNACIÓN · ${selected?.customer.toUpperCase() ?? ''}`} width="max-w-5xl">
    {selected && <div className="space-y-5">
      <div className="grid gap-2 text-sm sm:grid-cols-3">
        <p className="bg-black/5 p-3">Vendido <strong className="block">{formatBs(totals(selected).sold)}</strong></p>
        <p className="bg-black/5 p-3">Cobrado <strong className="block">{formatBs(totals(selected).paid)}</strong></p>
        <p className="bg-black/5 p-3">Saldo <strong className="block">{formatBs(Math.max(0, totals(selected).balance))}</strong>{totals(selected).balance < 0 && <span>A favor: {formatBs(-totals(selected).balance)}</span>}</p>
      </div>
      <div className="space-y-3">{selected.lines.map((line) => {
        const pending = line.qty - line.sold - line.returned;
        return <div key={line.productId} className="border-t border-black/10 pt-3 text-sm">
          <p className="font-semibold">{line.name} · {formatBs(line.price)} / unidad</p>
          <p className="text-xs text-black/55">Entregadas {line.qty} · Vendidas {line.sold} · Devueltas {line.returned} · Pendientes {pending}</p>
          {pending > 0 && <div className="mt-2 flex flex-wrap items-end gap-2">
            <Field label="Unidades"><input aria-label={`Unidades pendientes de ${line.name}`} type="number" min="1" max={pending} step="1" value={qtyByProduct[line.productId] ?? '1'} onChange={(event) => setQtyByProduct((previous) => ({ ...previous, [line.productId]: event.target.value }))} className={`${fieldCls} w-20`} /></Field>
            <button className={btnPrimary} onClick={() => action(() => sellConsigned(selected.id, line.productId, Number(qtyByProduct[line.productId] ?? '1')), 'Unidades vendidas registradas')}>Marcar vendidas</button>
            <button className={btnGhost} onClick={() => action(() => returnConsigned(selected.id, line.productId, Number(qtyByProduct[line.productId] ?? '1')), 'Prendas devueltas al stock')}>Devolver al stock</button>
          </div>}
        </div>;
      })}</div>
      <form className="border-t border-black/10 pt-4" onSubmit={(event) => { event.preventDefault(); action(() => {
        if (refund) refundConsignment(selected.id, Number(payment), paymentNote);
        else payConsignment(selected.id, Number(payment), paymentNote);
        setPayment(''); setPaymentNote('');
      }, refund ? 'Dinero devuelto' : 'Abono registrado'); }}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h4 className="font-display text-base">{refund ? 'DEVOLVER DINERO' : 'REGISTRAR ABONO'}</h4><button type="button" onClick={() => setRefund((value) => !value)} className={btnGhost}>{refund ? 'Registrar abono' : 'Registrar devolución de dinero'}</button></div>
        <div className="grid gap-3 sm:grid-cols-[150px_1fr_auto] sm:items-end">
          <Field label="Monto (Bs)"><input aria-label="Monto (Bs)" required type="number" min="0.01" step="0.01" value={payment} onChange={(event) => setPayment(event.target.value)} className={fieldCls} /></Field>
          <Field label="Referencia"><input value={paymentNote} onChange={(event) => setPaymentNote(event.target.value)} placeholder="Efectivo, transferencia…" className={fieldCls} /></Field>
          <button className={btnPrimary}>{refund ? 'Registrar devolución' : 'Guardar abono'}</button>
        </div>
      </form>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="border-t border-black/10 pt-3"><h4 className="font-display text-base">HISTORIAL</h4>{[...selected.history].reverse().map((item, index) => <p key={index} className="mt-2 text-xs text-black/60">{new Date(item.date).toLocaleString('es-BO')} · {item.action}</p>)}</div>
    </div>}
    </Modal>
    {node}
  </div>;
}
