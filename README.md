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
- El panel es **tema claro** y tiene menú lateral retráctil. Secciones:
  - **Resumen**: ingresos de hoy, ganancia, ticket promedio, margen,
    productos más vendidos y pedidos por despachar.
  - **Punto de venta**: elegir productos, ajustar precio, aplicar descuento
    (código o manual), elegir método de pago (efectivo con cálculo de cambio,
    QR o transferencia) y cobrar. El ticket se abre como hoja en móvil; el
    botón de cobro queda fijo y en escritorio entra en la vista. El catálogo
    tiene scroll propio, sin aplastar las tarjetas.
  - **Productos**: búsqueda, filtros, paginación, formulario de página
    completa (sin modal), precio de compra, stock y **subida de imágenes**
    (se comprimen en el navegador; sin URLs).
  - **Descuentos**: generar códigos (% o monto fijo), usos, vencimiento y
    activación. Se aplican en el POS **y** en el carrito de la tienda.
  - **Ventas**: historial permanente por fecha, importe y canal. Una venta se
    puede ajustar (prendas, cantidades, precios, descuento y método de pago) o
    anular (devuelve stock y sale de las estadísticas), **nunca borrar**.
  - **Pedidos**: tablero Kanban de las compras web, con etapas Nuevo →
    Preparando → En camino → Entregado. Cada columna tiene scroll, botón para
    ver el detalle y los entregados se pueden archivar manualmente (o recuperar
    desde Archivados); archivar no borra la venta. En la tienda el cliente
    elige QR o tarjeta simulados; la confirmación crea un pedido y una venta.
  - **Drops**: buscador en la lista y selector con búsqueda al filtrar/editar
    productos para cuando haya muchas colecciones.
  - **Drops / Cajas sorpresa / Tarjetas de puntos**: como antes.
- Todo se guarda en `localStorage` (`leozma:catalog:v1`) y se refleja en la
  tienda pública al instante. **Restablecer** recupera el catálogo inicial;
  las ventas, pedidos y códigos no se borran.
- **Datos de demostración:** precios de compra y stock iniciales son estimados;
  las ventas y códigos precargados son ejemplos. Las imágenes subidas se
  comprimen y quedan en este navegador (hasta agotar la cuota de `localStorage`).
  **No se sincronizan entre dispositivos ni navegadores:** los pedidos de
  otros clientes no llegan al tablero. El login acepta
  cualquier correo y contraseña y **no protege datos reales**; el POS no procesa
  pagos. Para operar un negocio real hace falta autenticación, almacenamiento
  de imágenes y base de datos en un servidor.

Archivos: `src/state/CatalogContext.tsx` (estado compartido),
`src/state/auth.ts` (sesión de demo), `src/lib/discounts.ts` (reglas de
descuento), `src/lib/images.ts` (compresión de fotos) y `src/pages/admin/*`.

## Deploy

El repo está conectado a [Vercel](https://vercel.com); cada push a `main`
genera y publica una nueva versión.
