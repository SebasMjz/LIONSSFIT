import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import Checkout from './components/Checkout';
import BoxModal from './components/BoxModal';
import LoadingScreen from './components/LoadingScreen';
import PageSkeleton from './components/PageSkeleton';
import { animate } from './lib/animate';
import { useCart } from './hooks/useCart';
import { navigate, normalizeRoute, productRoute, productIdFromRoute, useLinkInterceptor, useRoutePath } from './lib/router';
import { type Product } from './data/catalog';
import { useCatalog } from './state/CatalogContext';

// Cada vista se descarga bajo demanda: se nota que "carga" al cambiar de sección.
const Home = lazy(() => import('./pages/Home'));
const StorePage = lazy(() => import('./components/StorePage'));
const NovedadesPage = lazy(() => import('./pages/NovedadesPage'));
const StudioPage = lazy(() => import('./pages/StudioPage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
// el panel vive en su propio árbol (sin navbar ni footer de la tienda)
const AdminApp = lazy(() => import('./pages/admin/AdminApp'));

const ROUTE_LABEL: Record<string, string> = {
  '/': 'Cargando inicio',
  '/tienda': 'Cargando la tienda',
  '/novedades': 'Cargando novedades',
  '/estudio': 'Cargando estudio 3D',
  '/admin': 'Cargando el panel',
  '/panel': 'Cargando el panel',
};

/** Fallback de Suspense que además avisa a la App que hay una carga en curso. */
function RouteFallback({ label, onBusy }: { label: string; onBusy: (busy: boolean) => void }) {
  useEffect(() => {
    onBusy(true);
    return () => onBusy(false);
  }, [label, onBusy]);
  return <PageSkeleton label={label} />;
}

export default function App() {
  const cart = useCart();
  const { cards } = useCatalog();
  const pathname = useRoutePath();
  const route = normalizeRoute(pathname);

  const [loading, setLoading] = useState(true);
  const [transitioning, setTransitioning] = useState(false);
  const [routeBusy, setRouteBusy] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkout, setCheckout] = useState<{ total: number; points: number } | null>(null);
  const [box, setBox] = useState<{ price: number; name: string } | null>(null);

  const firstRoute = useRef(true);
  const busy = transitioning || routeBusy;
  const productId = productIdFromRoute(route);
  // el panel (/admin y /panel) tiene su propio layout: sin navbar, footer ni carrito
  const isAdminRoute = route === '/admin' || route === '/panel';

  useLinkInterceptor();

  // pantalla de entrada (se ve completa y después hace fade, no corta de golpe)
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2800);
    return () => clearTimeout(timer);
  }, []);

  // al cambiar de vista: barra de progreso + scroll arriba
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }
    setTransitioning(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
    const timer = setTimeout(() => setTransitioning(false), 620);
    return () => clearTimeout(timer);
  }, [route]);

  useEffect(() => {
    document.body.style.overflow = cartOpen || checkout || box ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [cartOpen, checkout, box]);

  const handleAdd = (product: Product) => {
    cart.add(product);
    setCartOpen(true);
  };

  // compra rápida desde la tarjeta: solo agrega, sin abrir la ficha ni el carrito
  const handleQuickAdd = (product: Product) => cart.add(product);

  // cualquier tarjeta de prenda abre su propia vista /producto/:id
  const handlePreview = (product: Product) => navigate(productRoute(product.id));

  const handleCheckout = () => {
    if (cart.total === 0) return;
    setCheckout({ total: cart.total, points: Math.round(cart.total) });
    cart.clear();
    setCartOpen(false);
    animate('lz-confetti', { burst: true, zIndex: 95 });
  };

  const handleBuyCard = (cardId: string) => {
    const card = cards.find((item) => item.id === cardId);
    if (!card) return;
    setCheckout({ total: card.price, points: card.points });
    animate('lz-confetti', { burst: true, zIndex: 95 });
  };

  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-ink-950 font-body text-white antialiased">
        <Suspense fallback={<PageSkeleton label="Cargando el panel" />}>
          <AdminApp route={route} />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-body text-black antialiased">
      {/* barra de progreso entre vistas */}
      {busy && (
        <div
          key={`progress-${route}`}
          className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-gradient-to-r from-brand-volt via-brand-electric to-brand-coral"
          style={{ animation: 'lz-progress 0.62s cubic-bezier(0.22,1,0.36,1) forwards' }}
          aria-hidden="true"
        />
      )}

      <Navbar
        route={route}
        cartCount={cart.count}
        onCart={() => setCartOpen(true)}
        solid={busy}
      />

      <div key={route} className="animate-pageIn">
        <Suspense
          fallback={
            <RouteFallback
              label={ROUTE_LABEL[route] ?? (productId ? 'Cargando la prenda' : 'Cargando')}
              onBusy={setRouteBusy}
            />
          }
        >
          {route === '/tienda' && <StorePage onPreview={handlePreview} onQuickAdd={handleQuickAdd} />}
          {route === '/novedades' && <NovedadesPage onPreview={handlePreview} />}
          {route === '/estudio' && <StudioPage />}
          {productId && <ProductPage productId={productId} onAdd={handleAdd} />}
          {route === '/' && (
            <Home onPreview={handlePreview} onOpenBox={(price, name) => setBox({ price, name })} onBuyCard={handleBuyCard} />
          )}
        </Suspense>
      </div>

      <Footer />

      <CartDrawer
        open={cartOpen}
        items={cart.items}
        onClose={() => setCartOpen(false)}
        onUpdateQty={cart.updateQty}
        onRemove={cart.remove}
        onCheckout={handleCheckout}
      />
      {checkout && <Checkout total={checkout.total} pointsEarned={checkout.points} onDone={() => setCheckout(null)} />}
      {box && <BoxModal boxPrice={box.price} boxName={box.name} onClose={() => setBox(null)} />}
      <LoadingScreen open={loading} />
    </div>
  );
}
