# LEOZMA

Landing y catálogo de **LEOZMA** — ropa de entrenamiento (Gymshark, Dfyne) para Bolivia.

## Stack

- [Vite](https://vitejs.dev/) + [React 18](https://react.dev/) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [three.js](https://threejs.org/) para el studio 3D de prendas
- Supabase (catálogo / drops)

## Desarrollo

```bash
npm install
npm run dev        # servidor de desarrollo
npm run build      # build de producción en dist/
npm run preview    # previsualiza el build
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
```

## Iconos

Los favicons e iconos de la app se generan a partir del logo oficial
(`src/img/logo.png`) con:

```bash
node scripts/make-icons.mjs
```

Genera `public/favicon.ico`, `public/favicon-16x16.png`,
`public/favicon-32x32.png`, `public/favicon-48x48.png`,
`public/apple-touch-icon.png` y `public/icon-{192,512}.png`.

## Panel de control (demo)

- **Direcciones** (el enlace discreto "Iniciar sesión" del footer apunta a `/admin`):

  | Entorno | Login | Dashboard |
  | --- | --- | --- |
  | Local | `http://localhost:5173/admin` | `http://localhost:5173/panel` |
  | Producción (Vercel) | `https://<proyecto>.vercel.app/admin` | `https://<proyecto>.vercel.app/panel` |

- Credenciales sugeridas: `admin@leozma.com` / `leozma2026`
  — en realidad **cualquier correo y contraseña funcionan**: no hay backend.
- El dashboard administra productos, drops, cajas sorpresa y tarjetas de puntos.
  Los cambios se guardan en `localStorage` (`leozma:catalog:v1`) y se reflejan
  en la tienda pública al instante. Hay un botón **Restablecer** para volver al
  catálogo original.

Archivos: `src/state/CatalogContext.tsx` (estado compartido),
`src/state/auth.ts` (sesión de demo) y `src/pages/admin/*`.

## Deploy

El repo está conectado a [Vercel](https://vercel.com); cada push a `main`
genera y publica una nueva versión.
