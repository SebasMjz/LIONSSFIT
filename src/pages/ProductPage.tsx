import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Box, ChevronRight, Heart, Image as ImageIcon, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import { formatBs, type Product } from '../data/catalog';
import { brandStyle } from '../data/theme';
import { useCatalog } from '../state/CatalogContext';
import SmartImage from '../components/SmartImage';
import Reveal from '../components/Reveal';
import GarmentStudio from '../components/GarmentStudio';
import { navigate, productRoute } from '../lib/router';

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const DESCRIPTIONS: Record<string, string> = {
  hoodies: 'Hoodie de entrenamiento con caída oversized, tejido suave y capucha amplia. Sirve para el calentamiento, para la calle y para los días de descanso.',
  camisetas: 'Camiseta técnica de secado rápido con costuras planas. Ajuste que acompaña el movimiento sin apretar, del calentamiento a la última serie.',
  tanques: 'Tank de corte amplio para dejar libre la movilidad del hombro. Tejido transpirable que aguanta la sesión más larga.',
  leggings: 'Leggings de compresión con cintura alta que no se mueve durante la serie. Tejido opaco, elástico y suave al tacto.',
  sudaderas: 'Sudadera de peso medio con interior afelpado. Abriga sin sumar volumen: ideal para salir del gym o entrenar en frío.',
  shorts: 'Short de entrenamiento con interior de malla y cintura elástica. Libertad total para piernas, sentadillas y sprints.',
  accesorios: 'Pieza complementaria de la colección, terminaciones reforzadas y el mismo estándar de calidad que el resto de la línea.',
};

interface ProductPageProps {
  productId: string;
  onAdd: (product: Product) => void;
}

export default function ProductPage({ productId, onAdd }: ProductPageProps) {
  const { products } = useCatalog();
  const product = products.find((item) => item.id === productId);

  const [photo, setPhoto] = useState(0);
  const [media, setMedia] = useState<'foto' | '3d'>('foto');
  const [size, setSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [saved, setSaved] = useState(false);

  // la cantidad en pantalla nunca puede superar el stock actual
  useEffect(() => {
    const limit = product ? Math.max(product.stock, 1) : 1;
    setQuantity((current) => Math.min(current, limit));
  }, [product]);

  const related = useMemo(() => {
    if (!product) return [];
    const sameBrand = products.filter((item) => item.id !== product.id && item.brand === product.brand);
    const sameCategory = products.filter(
      (item) => item.id !== product.id && item.category === product.category && item.brand !== product.brand,
    );
    return [...sameBrand, ...sameCategory].slice(0, 4);
  }, [product, products]);

  if (!product) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 pt-20 text-center text-black">
        <p className="font-display text-5xl tracking-[-0.06em]">PRENDA NO ENCONTRADA</p>
        <p className="mt-4 text-sm text-black/55">Puede que se haya agotado o el enlace esté viejo.</p>
        <a href="/tienda" className="mt-8 bg-black px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-white">
          Volver a la tienda
        </a>
      </main>
    );
  }

  const style = brandStyle(product.brand);
  const gallery = product.images;
  const has3d = Boolean(product.model3d);
  const soldOut = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 3;

  const add = () => {
    const max = Math.min(quantity, product.stock);
    for (let index = 0; index < max; index += 1) onAdd(product);
  };

  const goPhoto = (delta: number) => setPhoto((i) => (i + delta + gallery.length) % gallery.length);

  return (
    <main className="bg-white pt-20 text-black">
      <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        {/* migas de pan */}
        <nav className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-black/45">
          <a href="/" className="transition hover:text-black">Inicio</a>
          <ChevronRight className="h-3 w-3" />
          <a href="/tienda" className="transition hover:text-black">Tienda</a>
          <ChevronRight className="h-3 w-3" />
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: style.color }} />
            {product.brand}
          </span>
          <ChevronRight className="h-3 w-3" />
          <span className="text-black">{product.name}</span>
        </nav>

        <div className="mt-7 grid gap-10 lg:grid-cols-[1.08fr_1fr] lg:gap-14">
          {/* ---------- media ---------- */}
          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex gap-1 bg-[#f3f3ef] p-1">
                <button
                  onClick={() => setMedia('foto')}
                  className={`flex items-center gap-2 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] transition ${
                    media === 'foto' ? 'bg-black text-white' : 'text-black/55 hover:text-black'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" /> Fotos
                </button>
                {has3d && (
                  <button
                    onClick={() => setMedia('3d')}
                    className={`flex items-center gap-2 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] transition ${
                      media === '3d' ? 'bg-black text-white' : 'text-black/55 hover:text-black'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" /> Ver en 3D
                  </button>
                )}
              </div>
              <p className="hidden text-[10px] font-bold uppercase tracking-[0.16em] text-black/40 sm:block">
                {media === 'foto' ? `${gallery.length} fotos · prenda real` : 'Arrastrá para girar · rueda para zoom'}
              </p>
            </div>

            {media === 'foto' ? (
              <>
                {/* contenedor fijo: cambiar de foto no mueve el layout */}
                <div className="relative h-[420px] overflow-hidden bg-[#f1f1ef] sm:h-[560px] lg:h-[660px]">
                  <img
                    key={photo}
                    src={gallery[photo]}
                    alt={`${product.name} — foto ${photo + 1}`}
                    className="lz-fade absolute inset-0 h-full w-full object-cover grayscale-[0.12]"
                  />
                  <span
                    className="absolute left-0 top-0 h-1.5 w-24"
                    style={{ backgroundColor: style.color }}
                    aria-hidden="true"
                  />
                  {gallery.length > 1 && (
                    <>
                      <button
                        onClick={() => goPhoto(-1)}
                        className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-md transition hover:bg-black hover:text-white"
                        aria-label="Foto anterior"
                      >
                        <ArrowLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => goPhoto(1)}
                        className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-md transition hover:bg-black hover:text-white"
                        aria-label="Foto siguiente"
                      >
                        <ArrowRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                  <span className="absolute bottom-4 right-4 bg-black px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em] tabular-nums text-white">
                    {photo + 1} / {gallery.length}
                  </span>
                  {product.tag && (
                    <span className="absolute left-4 top-5 bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-widest shadow-sm">
                      {product.tag}
                    </span>
                  )}
                </div>

                {/* miniaturas */}
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1 lz-hide-scroll">
                  {gallery.map((src, index) => (
                    <button
                      key={src}
                      onClick={() => setPhoto(index)}
                      className={`h-20 w-16 shrink-0 overflow-hidden border-2 transition sm:h-24 sm:w-20 ${
                        index === photo ? 'border-black' : 'border-black/10 opacity-65 hover:opacity-100'
                      }`}
                      aria-label={`Ver foto ${index + 1}`}
                    >
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <GarmentStudio initial={product.model3d} hidePicker className="border-black/10" />
            )}
          </section>

          {/* ---------- compra ---------- */}
          <section>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-black/50">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: style.color }} />
              {product.brand} · {product.drop}
            </div>

            <h1 className="mt-4 font-display text-4xl leading-[0.9] tracking-[-0.05em] sm:text-6xl">
              {product.name.toUpperCase()}
            </h1>

            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-3xl">{formatBs(product.price)}</span>
              {product.oldPrice && (
                <>
                  <span className="text-base text-black/40 line-through">{formatBs(product.oldPrice)}</span>
                  <span className="bg-brand-coral px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-black">
                    Ahorrás {formatBs(product.oldPrice - product.price)}
                  </span>
                </>
              )}
            </div>

            {/* estado del stock */}
            <div className="mt-4 flex flex-wrap gap-2">
              {soldOut ? (
                <span className="bg-red-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-red-500">
                  Agotado
                </span>
              ) : lowStock ? (
                <span className="bg-amber-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-600">
                  Últimas {product.stock} unidades
                </span>
              ) : (
                <span className="bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-600">
                  En stock · {product.stock} unidades
                </span>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="flex items-center gap-2 bg-[#f3f3ef] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-black/55">
                <ImageIcon className="h-3.5 w-3.5" /> {gallery.length} fotos
              </span>
              {has3d ? (
                <button
                  onClick={() => setMedia('3d')}
                  className="flex items-center gap-2 bg-black px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-black/75"
                >
                  <Box className="h-3.5 w-3.5" /> Mirar en 3D
                </button>
              ) : (
                <span className="border border-black/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-black/35">
                  Sin modelo 3D
                </span>
              )}
            </div>

            <p className="mt-6 max-w-lg text-sm leading-relaxed text-black/60">{DESCRIPTIONS[product.category]}</p>

            {/* tallas */}
            <div className="mt-8 border-t border-black/10 pt-6">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em]">Selecciona tu talla</span>
                <button className="flex items-center gap-1 text-xs underline underline-offset-4">Guía de tallas</button>
              </div>
              <div className="mt-4 grid grid-cols-5 gap-2">
                {SIZES.map((item) => (
                  <button
                    key={item}
                    onClick={() => setSize(item)}
                    className={`h-12 border text-sm font-bold transition ${
                      size === item ? 'border-black bg-black text-white' : 'border-black/15 hover:border-black'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* cantidad + carrito */}
            <div className="mt-7 flex gap-3">
              <div className={`flex h-14 items-center border ${soldOut ? 'border-black/10 text-black/30' : 'border-black/15'}`}>
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={soldOut || quantity <= 1}
                  className={`flex h-full w-12 items-center justify-center ${soldOut || quantity <= 1 ? 'cursor-not-allowed' : 'hover:bg-black/5'}`}
                  aria-label="Reducir cantidad"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-bold tabular-nums">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={soldOut || quantity >= product.stock}
                  className={`flex h-full w-12 items-center justify-center ${soldOut || quantity >= product.stock ? 'cursor-not-allowed' : 'hover:bg-black/5'}`}
                  aria-label="Aumentar cantidad"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={add}
                disabled={soldOut}
                className={`group relative flex h-14 flex-1 items-center justify-center gap-3 overflow-hidden px-5 font-display text-sm transition ${
                  soldOut ? 'cursor-not-allowed bg-black/30 text-white' : 'bg-black text-white hover:text-black'
                }`}
              >
                {!soldOut && (
                  <span
                    className="absolute inset-0 origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                    style={{ backgroundColor: style.color }}
                    aria-hidden="true"
                  />
                )}
                <span className="relative">{soldOut ? 'SIN STOCK' : 'AGREGAR AL CARRITO'}</span>
                {!soldOut && <ArrowRight className="relative h-4 w-4 transition group-hover:translate-x-1" />}
              </button>
              <button
                onClick={() => setSaved(!saved)}
                className={`flex h-14 w-14 items-center justify-center border transition ${saved ? 'border-black bg-black text-white' : 'border-black/15 hover:border-black'}`}
                aria-label="Guardar prenda"
              >
                <Heart className={`h-5 w-5 ${saved ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* beneficios */}
            <div className="mt-7 grid gap-px border border-black/10 bg-black/10 sm:grid-cols-2">
              <div className="flex items-center gap-3 bg-white p-4">
                <Truck className="h-5 w-5 shrink-0" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em]">Envíos a todo Bolivia</p>
                  <p className="mt-0.5 text-xs text-black/50">24 a 72 horas según ciudad</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white p-4">
                <ShieldCheck className="h-5 w-5 shrink-0" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em]">Original garantizado</p>
                  <p className="mt-0.5 text-xs text-black/50">Pedido directo con la marca</p>
                </div>
              </div>
            </div>

            {/* ficha */}
            <dl className="mt-7 grid grid-cols-2 gap-px border border-black/10 bg-black/10 text-sm">
              <div className="bg-white p-4">
                <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/45">Marca</dt>
                <dd className="mt-1.5 font-semibold">{product.brand}</dd>
              </div>
              <div className="bg-white p-4">
                <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/45">Colección</dt>
                <dd className="mt-1.5 font-semibold">{product.drop}</dd>
              </div>
              <div className="bg-white p-4">
                <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/45">Categoría</dt>
                <dd className="mt-1.5 font-semibold capitalize">{product.category}</dd>
              </div>
              <div className="bg-white p-4">
                <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/45">Para quién</dt>
                <dd className="mt-1.5 font-semibold capitalize">{product.gender}</dd>
              </div>
            </dl>

            <a
              href="https://wa.me/59176355469"
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-3 border-b-2 border-black pb-2 text-xs font-bold uppercase tracking-[0.16em] transition hover:gap-5"
            >
              ¿Preguntas? Escribinos por WhatsApp <ArrowRight className="h-4 w-4" />
            </a>
          </section>
        </div>
      </div>

      {/* ---------- recomendaciones ---------- */}
      <section className="border-t border-black/10 bg-[#f6f6f4] py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black pb-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-black/50">Para combinar con esta</p>
                <h2 className="mt-3 font-display text-4xl leading-[0.9] tracking-[-0.06em] sm:text-6xl">
                  TAMBIÉN TE PUEDE<span className="text-black/25"> INTERESAR.</span>
                </h2>
              </div>
              <a
                href="/tienda"
                className="group inline-flex items-center gap-3 border-b-2 border-black pb-2 text-xs font-bold uppercase tracking-[0.16em] transition hover:gap-5"
              >
                Ver toda la tienda <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </Reveal>

          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {related.map((item, index) => {
              const itemStyle = brandStyle(item.brand);
              const accent = itemStyle.color;
              return (
                <Reveal key={item.id} delay={index * 80}>
                  <button
                    onClick={() => navigate(productRoute(item.id))}
                    className="group block w-full text-left"
                  >
                    <div className="relative aspect-[0.78] overflow-hidden bg-[#f1f1ef]">
                      <span className="absolute inset-x-0 top-0 z-10 h-1.5" style={{ backgroundColor: accent }} aria-hidden="true" />
                      <SmartImage
                        src={item.image}
                        alt={item.name}
                        placeholder={accent}
                        className="absolute inset-0 h-full w-full"
                        imgClassName="grayscale-[0.14] transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
                      />
                      <span
                        className="absolute right-3 top-3 h-3 w-3 rounded-full"
                        style={{ backgroundColor: itemStyle.color, outline: '2px solid #fff' }}
                        title={itemStyle.name}
                      />
                      {item.model3d && (
                        <span className="absolute bottom-3 left-3 bg-black px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-white">
                          3D
                        </span>
                      )}
                      <div className="absolute inset-x-0 bottom-0 translate-y-full bg-black px-3 py-3 text-center text-[10px] font-bold uppercase tracking-[0.15em] text-white transition duration-300 group-hover:translate-y-0">
                        Ver prenda
                      </div>
                    </div>
                    <div className="pt-3">
                      <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-black/45">
                        <span className="truncate">{item.brand}</span>
                        <span className="h-1 w-1 shrink-0 rounded-full bg-black/30" />
                        <span className="shrink-0">{item.gender}</span>
                      </p>
                      <h3 className="mt-2 truncate text-sm font-bold sm:text-base">{item.name}</h3>
                      <p className="mt-1.5 font-display text-base">{formatBs(item.price)}</p>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>

          {/* salida a las otras vistas */}
          <div className="mt-12 grid gap-3 sm:grid-cols-2">
            <a href="/novedades" className="group relative flex items-center justify-between overflow-hidden bg-black p-6 text-white">
              <span
                className="absolute inset-y-0 left-0 w-0 transition-all duration-500 group-hover:w-full"
                style={{ backgroundColor: '#B9FF52' }}
                aria-hidden="true"
              />
              <span className="relative">
                <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/50 transition group-hover:text-black/60">
                  Vista aparte
                </span>
                <span className="mt-1 block font-display text-2xl transition group-hover:text-black">NOVEDADES</span>
              </span>
              <ArrowRight className="relative h-5 w-5 transition group-hover:translate-x-1 group-hover:text-black" />
            </a>
            <a href="/estudio" className="group relative flex items-center justify-between overflow-hidden border border-black/15 bg-white p-6">
              <span className="relative">
                <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-black/45">
                  <Box className="h-3.5 w-3.5" /> Cinco prendas para girar
                </span>
                <span className="mt-1 block font-display text-2xl">ESTUDIO 3D</span>
              </span>
              <span className="relative flex h-11 w-11 items-center justify-center rounded-full transition group-hover:rotate-45" style={{ backgroundColor: '#A855F7' }}>
                <ArrowRight className="h-5 w-5 text-white" />
              </span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
