import { useEffect, useState } from 'react';
import { Gift } from 'lucide-react';
import { animate } from '../lib/animate';
import type { Product } from '../data/catalog';
import { useCatalog } from '../state/CatalogContext';

interface Prize { name: string; product: Product }

function pickPrize(boxPrice: number, products: Product[]): Prize | null {
  const pool = products.filter((product) => (boxPrice >= 1000 ? product.price >= 550 : product.price >= 250));
  const source = pool.length > 0 ? pool : products;
  if (source.length === 0) return null;
  const product = source[Math.floor(Math.random() * source.length)];
  const names = ['FICHAZO', 'JACKPOT', 'BRUTAL', 'LEVEL UP'];
  return { name: names[Math.floor(Math.random() * names.length)], product };
}

export default function BoxModal({ boxPrice, boxName, onClose }: { boxPrice: number; boxName: string; onClose: () => void }) {
  const { products } = useCatalog();
  const [stage, setStage] = useState<'shaking' | 'reveal'>('shaking');
  const [prize, setPrize] = useState<Prize | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => { setPrize(pickPrize(boxPrice, products)); setStage('reveal'); }, 2200);
    return () => clearTimeout(timer);
  }, [boxPrice, products]);

  useEffect(() => { if (stage === 'reveal') animate('lz-confetti', { burst: true, colors: ['#000000', '#666666', '#ffffff'], zIndex: 90 }); }, [stage]);

  return <div className="fixed inset-0 z-[80] flex items-center justify-center p-4"><button className="absolute inset-0 bg-black/80" onClick={onClose} aria-label="Cerrar caja" /><div className="relative w-full max-w-md bg-white p-8 text-center text-black shadow-2xl sm:p-10">{stage === 'shaking' ? <><div className="mx-auto flex h-24 w-24 items-center justify-center bg-black text-white animate-shakeBox"><Gift className="h-10 w-10" /></div><h3 className="mt-7 font-display text-2xl">{boxName}</h3><p className="mt-2 text-black/50 animate-pulse">Abriendo tu caja sorpresa...</p></> : prize ? <div className="animate-riseIn"><span className="font-display text-2xl tracking-[0.2em]">{prize.name}</span><img src={prize.product.image} alt={prize.product.name} className="mt-5 h-64 w-full object-cover grayscale" /><h3 className="mt-5 font-display text-2xl">{prize.product.name}</h3><p className="mt-1 text-black/55">Valor estimado <span className="font-bold text-black">Bs {prize.product.price}</span></p><p className="mt-3 text-xs text-black/40">Simulación de diseño. El contenido real se confirma al recibir tu pedido.</p><button onClick={onClose} className="mt-6 w-full bg-black py-3.5 font-display text-white transition hover:bg-black/75">GENIAL, LA QUIERO</button></div> : <div className="animate-riseIn"><span className="font-display text-2xl tracking-[0.2em]">SIN STOCK</span><p className="mt-5 text-sm text-black/55">Todavía no hay prendas en el catálogo. Agregá una desde el panel para ver premios.</p><button onClick={onClose} className="mt-6 w-full bg-black py-3.5 font-display text-white transition hover:bg-black/75">ENTENDIDO</button></div>}</div></div>;
}
