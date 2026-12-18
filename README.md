# LIONSSFIT

Tienda de **LIONSSFIT**, marca de ropa de alta calidad con drops y estudio 3D. La web combina fotografías, blanco, tonos piedra y bloques carbón; el panel usa superficies cálidas, una barra lateral oscura y acentos azul profundo.

## Stack

- [Vite](https://vitejs.dev/) + [React 18](https://react.dev/) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [three.js](https://threejs.org/) para el studio 3D de prendas
- Catálogo y drops de demostración guardados en `localStorage`

## Desarrollo

```bash
npm install
npm run dev        # servidor de desarrollo
npm run build      # build de producción en dist/
npm run preview    # previsualiza el build
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
```

## Identidad

El logo original está en `src/img/logo.png`. El wordmark transparente utilizado por la interfaz se genera con:

```bash
node scripts/make-wordmark.mjs
```

Genera `src/img/wordmark.png`. El favicon actual es `public/favicon.svg`.

## Panel de control (demo)

- **Direcciones** (el enlace discreto "Iniciar sesión" del footer apunta a `/admin`):

  | Entorno | Login | Dashboard |
  | --- | --- | --- |
  | Local | `http://localhost:5173/admin` | `http://localhost:5173/panel` |
  | Producción (Vercel) | `https://<proyecto>.vercel.app/admin` | `https://<proyecto>.vercel.app/panel` |

- Credenciales sugeridas: `admin@lionssfit.com` / `lionssfit2026`
  — en realidad **cualquier correo y contraseña funcionan**: no hay backend.
- El panel combina **carbón, gris cálido y azul profundo** y tiene menú lateral retráctil. Secciones:
  - **Resumen**: ingresos de hoy, ganancia, ticket promedio, margen,
    productos más vendidos y pedidos por despachar.
  - **Ventas**: historial permanente por fecha, importe y canal; botón
    **Nueva venta** para abrir el punto de venta dentro de la misma sección.
    Una venta se puede ajustar o anular (devuelve stock y sale de las
    estadísticas), **nunca borrar**.
  - **Nueva venta / POS**: elegir productos, ajustar precio, aplicar descuento
    (código o manual), elegir método de pago (efectivo con cálculo de cambio,
    QR o transferencia) y cobrar. El ticket se abre como hoja en móvil; el
    botón de cobro queda fijo y en escritorio entra en la vista. El catálogo
    tiene scroll propio, sin aplastar las tarjetas.
  - **Productos**: búsqueda, filtros, paginación, formulario de página
    completa (sin modal), precio de compra, stock y **subida de imágenes**
    (se comprimen en el navegador; sin URLs).
  - **Pedidos**: tablero Kanban de las compras web, con etapas Nuevo →
    Preparando → En camino → Entregado. Cada columna tiene scroll, botón para
    ver el detalle y los entregados se pueden archivar manualmente (o recuperar
    desde Archivados); archivar no borra la venta. En la tienda el cliente
    elige QR o tarjeta simulados; la confirmación crea un pedido y una venta.
  - **Drops**: buscador en la lista y selector con búsqueda al filtrar/editar
    productos para cuando haya muchas colecciones.
  - **Descuentos**: lista inicial de productos rebajados, búsqueda y selección
    múltiple de prendas al crear una nueva rebaja; códigos promocionales y rebajas manuales por producto
    (porcentaje o Bs). La etiqueta, el precio tachado y el precio cobrado
    se actualizan automáticamente en tienda y POS. Cada código puede permitir
    o impedir su uso con prendas ya rebajadas.
  - **Movimientos de stock**: entradas por lote con costo propio y nuevo precio
    público; salidas y muestras descuentan del disponible. Un mismo movimiento
    puede agrupar varias prendas, con cantidad (y costo/precio en entradas) por
    cada una. La elección de prendas se hace desde una lista buscable, no un
    desplegable. Las ventas consumen unidades por FIFO y registran el costo de
    cada lote, sin promediar costos de compra. El historial aparece primero;
    «Registrar movimiento» abre un modal, igual que «Nueva consignación». Todo
    queda en este navegador.
  - **Consignaciones**: entregas a una persona/negocio con varias prendas y
    precios pactados; se apartan del disponible. Se registran unidades vendidas
    como ventas confirmadas y abonos parciales por separado. El panel distingue
    facturación de cobros, lleva saldo y unidades pendientes, y permite devolver
    unidades sin vender a sus lotes originales (y registrar devoluciones de
    dinero si ya se habían cobrado anticipos). La creación y el detalle se
    abren en un modal para concentrarse en la operación.
  - **Ventas en móvil**: tocá una venta para ver el detalle; el menú de tres
    puntos ofrece Editar y Anular sin eliminar el historial.
   - **Drops**: administración de las colecciones de la marca.
- Todo se guarda en `localStorage` (`lionssfit:catalog:v1`) y se refleja en la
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

Para publicar este repositorio en [Vercel](https://vercel.com), importa
`SebasMjz/LIONSSFIT` y selecciona la rama `main`. Vercel detecta Vite:
el comando de build es `npm run build` y el directorio de salida es `dist`.
Una vez conectado, cada push a `main` publicará una nueva versión.
