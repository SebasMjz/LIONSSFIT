import { useEffect, useState } from 'react';

/** Rutas disponibles (la app es un SPA con history API). */
export const KNOWN_ROUTES = ['/', '/tienda', '/novedades', '/estudio', '/admin', '/panel'] as const;
export type KnownRoute = (typeof KNOWN_ROUTES)[number];

/** Vista de producto: /producto/p1, /producto/p22… */
const PRODUCT_ROUTE = /^\/producto\/p\d+$/;

export const productRoute = (id: string) => `/producto/${id}`;

const ROUTE_EVENT = 'leozma:navigate';

export function isKnownRoute(path: string): boolean {
  const clean = path.replace(/\/+$/, '') || '/';
  return (KNOWN_ROUTES as readonly string[]).includes(clean) || PRODUCT_ROUTE.test(clean);
}

export function normalizeRoute(path: string): string {
  const clean = path.replace(/\/+$/, '') || '/';
  return isKnownRoute(clean) ? clean : '/';
}

/** Extrae el id de prenda si la ruta es /producto/:id. */
export function productIdFromRoute(route: string): string | null {
  const match = route.match(PRODUCT_ROUTE);
  return match ? route.replace('/producto/', '') : null;
}

/** Navegación client-side: cambia la URL sin recargar la página completa. */
export function navigate(to: string) {
  const target = normalizeRoute(to);
  if (window.location.pathname === target) return;
  window.history.pushState({}, '', target);
  window.dispatchEvent(new Event(ROUTE_EVENT));
}

export function useRoutePath(): string {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const update = () => setPath(window.location.pathname);
    window.addEventListener('popstate', update);
    window.addEventListener(ROUTE_EVENT, update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener(ROUTE_EVENT, update);
    };
  }, []);

  return path;
}

/**
 * Intercepta los clics en enlaces internos para navegar sin recargar.
 * Se respeta target="_blank", ctrl/shift/alt y los enlaces con # (anclas).
 */
export function useLinkInterceptor() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as HTMLElement | null)?.closest?.('a');
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:')) return;

      // enlace a un ancla del home viniendo de otra vista: navega y después scrollea
      const anchorMatch = href.match(/^\/#(.+)$/);
      if (anchorMatch) {
        event.preventDefault();
        navigate('/');
        window.setTimeout(() => {
          document.getElementById(anchorMatch[1])?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 260);
        return;
      }

      if (!isKnownRoute(href)) return;

      event.preventDefault();
      navigate(href);
    };

    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
}
