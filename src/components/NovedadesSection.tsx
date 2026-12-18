import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { formatBs, type Product } from '../data/catalog';
import { useCatalog } from '../state/CatalogContext';
import SmartImage from './SmartImage';
import Reveal from './Reveal';
import AnimatedText from './AnimatedText';

export default function NovedadesSection({ onPreview }: { onPreview: (product: Product) => void }) {
  const { products } = useCatalog();
  const tagged = products.filter((product) => product.tag === 'Nuevo' || product.tag === 'Top ventas');
  const fresh = tagged.slice(0, 5);
  const featured = fresh[0];

  return (
    <section id="novedades" className="scroll-mt-16 bg-[#f8f7f3] py-20 text-[#20282c] sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-7 border-b border-[#d8d5ce] pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#9b6752]">La selección / LIONSSFIT</p>
              <h2 className="mt-4 font-display text-4xl leading-[0.94] tracking-[-0.06em] sm:text-6xl">
                <AnimatedText text="RECIÉN LLEGADAS" /><AnimatedText text="." className="text-[#b8755a]" delay={250} />
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-[#58615e]">
              Nuevas piezas, misma esencia. Encontrá la que se mueve con vos.
            </p>
          </div>
        </Reveal>

        {featured && (
          <div className="mt-8 grid gap-5 lg:grid-cols-[1.05fr_1fr] lg:gap-7">
            <Reveal>
              <button onClick={() => onPreview(featured)} className="group relative block h-full min-h-[480px] w-full overflow-hidden bg-[#c5bfb3] text-left text-white sm:min-h-[590px]">
                <SmartImage
                  src={featured.image}
                  alt={featured.name}
                  placeholder="#c5bfb3"
                  className="absolute inset-0 h-full w-full"
                  imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" aria-hidden="true" />
                <span className="absolute left-5 top-5 bg-[#f8f7f3] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#20282c] sm:left-7 sm:top-7">
                  {featured.tag ?? 'Destacada'}
                </span>
                <span className="absolute inset-x-6 bottom-7 sm:inset-x-8 sm:bottom-9">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.28em] text-white/80">{featured.drop} / LIONSSFIT</span>
                  <span className="mt-3 flex items-end justify-between gap-4">
                    <span>
                      <span className="block font-display text-3xl leading-none sm:text-4xl">{featured.name.toUpperCase()}</span>
                      <span className="mt-3 block text-sm font-semibold">{formatBs(featured.price)}</span>
                    </span>
                    <ArrowUpRight className="h-7 w-7 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </span>
                </span>
              </button>
            </Reveal>

            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 lg:gap-y-5">
              {fresh.slice(1).map((product, index) => (
                <Reveal key={product.id} delay={index * 70}>
                  <button onClick={() => onPreview(product)} className="group block w-full text-left">
                    <div className="relative aspect-[0.89] overflow-hidden bg-[#e6e3dc]">
                      <SmartImage
                        src={product.image}
                        alt={product.name}
                        placeholder="#e6e3dc"
                        className="absolute inset-0 h-full w-full"
                        imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                      {product.tag && (
                        <span className="absolute left-2 top-2 bg-[#f8f7f3] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.13em] text-[#20282c] sm:left-3 sm:top-3">
                          {product.tag}
                        </span>
                      )}
                      <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center bg-[#f8f7f3] text-[#20282c] transition-colors group-hover:bg-[#20364a] group-hover:text-white">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="mt-3 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#66706d]">{product.category}</p>
                        <h3 className="mt-1 truncate text-sm font-semibold">{product.name}</h3>
                      </div>
                      <span className="shrink-0 text-xs font-bold sm:text-sm">{formatBs(product.price)}</span>
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        )}

        <Reveal>
          <div className="mt-10 flex flex-col items-start justify-between gap-5 border-t border-[#d8d5ce] pt-7 sm:flex-row sm:items-center">
            <p className="text-xs text-[#59625f]">{tagged.length} prendas destacadas de la colección</p>
            <a href="/novedades" className="group inline-flex items-center gap-3 border-b border-[#20282c] pb-2 text-xs font-bold uppercase tracking-[0.17em] transition hover:gap-5">
              Ver todas las novedades <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
