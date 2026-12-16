// Recorrido de la demo: login, subida de foto, código, POS, inventario y tienda.
import puppeteer from 'puppeteer-core';

const base = 'http://localhost:5173';
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => {
  if (message.type() === 'error' && !message.text().includes('images.pexels.com')) errors.push(message.text());
});
await page.setViewport({ width: 1440, height: 900 });

const waitText = (text) => page.waitForFunction((value) => document.body.innerText.includes(value), { timeout: 15000 }, text);
const click = async (text, selector = 'button') => {
  const found = await page.evaluate(
    ({ text, selector }) => {
      const el = [...document.querySelectorAll(selector)].find(
        (item) => item.getBoundingClientRect().width && (item.textContent.trim().includes(text) || item.getAttribute('aria-label')?.includes(text)),
      );
      el?.click();
      return Boolean(el);
    },
    { text, selector },
  );
  if (!found) throw new Error(`No encontré "${text}" (${selector})`);
};
const value = (selector) => page.$eval(selector, (el) => el.value);
const test = (ok, message) => {
  if (!ok) throw new Error(message);
  console.log('✓', message);
};

try {
  await page.goto(`${base}/admin`, { waitUntil: 'domcontentloaded' });
  await waitText('ENTRAR AL PANEL');
  await page.type('input[type=email]', 'admin@leozma.com');
  await page.type('input[type=password]', 'leozma2026');
  await click('Ingresar', 'button[type=submit]');
  await page.waitForFunction(() => location.pathname === '/panel');
  await waitText('RESUMEN');
  test(await page.$eval('aside', (el) => getComputedStyle(el).backgroundColor === 'rgb(255, 255, 255)'), 'panel blanco');

  await click('Contraer menú', 'button[aria-label]');
  await page.waitForFunction(() => document.querySelector('aside')?.getBoundingClientRect().width === 76);
  test(await page.$eval('aside', (el) => el.getBoundingClientRect().width === 76), 'menú retráctil');
  await click('Expandir menú', 'button[aria-label]');
  await page.waitForFunction(() => document.querySelector('aside')?.getBoundingClientRect().width === 256);

  await click('Productos', 'nav button');
  await waitText('PRODUCTOS');
  await click('Nuevo producto');
  await page.type('input[placeholder="Hoodie Apex Oversized"]', 'Prenda Prueba POS');
  const numbers = await page.$$('input[type=number]');
  await numbers[0].click({ clickCount: 3 });
  await numbers[0].type('120');
  await numbers[2].click({ clickCount: 3 });
  await numbers[2].type('60');
  const upload = await page.$('input[type=file]');
  await upload.uploadFile('public/icon-192.png');
  await page.waitForFunction(() => document.body.innerText.includes('1 de 6 fotos') && !document.body.innerText.includes('Procesando'));
  await click('Publicar producto');
  await waitText('Prenda Prueba POS');
  const product = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('leozma:catalog:v1'));
    return data.products.find((item) => item.name === 'Prenda Prueba POS');
  });
  test(product?.image.startsWith('data:image/') && product.stock === 1, 'foto subida y producto persistido');

  await click('Descuentos', 'nav button');
  await click('Nuevo código');
  await page.type('input[placeholder="LEOZMA-XXXXXX"]', 'PRUEBA10');
  const val = await page.$('input[placeholder="10"]');
  await val.type('10');
  await click('Crear código');
  await waitText('PRUEBA10');
  test((await page.evaluate(() => JSON.parse(localStorage.getItem('leozma:catalog:v1')).discountCodes.some((c) => c.code === 'PRUEBA10'))), 'código generado');

  await click('Punto de venta', 'nav button');
  await page.type('input[placeholder="Buscar por nombre o marca…"]', 'Prenda Prueba POS');
  await click('Prenda Prueba POS');
  await page.type('input[placeholder="LEOZMA10"]', 'PRUEBA10');
  await click('Aplicar');
  await waitText('Descuento 10%');
  await click('QR');
  await click('Cobrar');
  await waitText('VENTA REGISTRADA');
  const saved = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('leozma:catalog:v1'));
    return {
      sale: data.sales.at(-1),
      stock: data.products.find((p) => p.name === 'Prenda Prueba POS')?.stock,
      code: data.discountCodes.find((c) => c.code === 'PRUEBA10'),
    };
  });
  test(saved.sale?.discountCode === 'PRUEBA10' && saved.sale?.channel === 'pos' && saved.stock === 0 && saved.code?.uses === 1, 'POS descuenta stock y suma uso del código');

  await page.goto(`${base}/producto/${product.id}`, { waitUntil: 'domcontentloaded' });
  await waitText('SIN STOCK');
  test(await page.$eval('button', () => true) && await page.evaluate(() =>
    [...document.querySelectorAll('button')].some((button) => button.textContent.includes('SIN STOCK') && button.disabled),
  ), 'producto agotado no se puede agregar');

  await page.goto(`${base}/panel`, { waitUntil: 'domcontentloaded' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitText('RESUMEN');
  test(await page.evaluate(() => JSON.parse(localStorage.getItem('leozma:catalog:v1')).products.some((p) => p.name === 'Prenda Prueba POS' && p.stock === 0)), 'persiste al recargar');

  await page.goto(`${base}/producto/p1`, { waitUntil: 'domcontentloaded' });
  await waitText('AGREGAR AL CARRITO');
  await click('AGREGAR AL CARRITO');
  await waitText('TU CARRITO');
  await page.type('#lz-discount', 'PRUEBA10');
  await click('Aplicar');
  await waitText('Descuento (PRUEBA10)');
  await click('Tarjeta');
  await click('FINALIZAR COMPRA');
  await waitText('PEDIDO CONFIRMADO');
  const store = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('leozma:catalog:v1'));
    return {
      sale: data.sales.at(-1),
      stock: data.products.find((p) => p.id === 'p1').stock,
      uses: data.discountCodes.find((c) => c.code === 'PRUEBA10').uses,
    };
  });
  test(store.sale.channel === 'tienda' && store.sale.payment === 'tarjeta' && store.sale.discountCode === 'PRUEBA10' && store.stock === 11 && store.uses === 2, 'tienda registra pago simulado por tarjeta, descuento, venta y stock');
  await page.goto(`${base}/panel`, { waitUntil: 'domcontentloaded' });
  await waitText('RESUMEN');
  await click('Pedidos', 'nav button');
  await waitText(store.sale.id.toUpperCase());
  await click('Preparando');
  test(await page.evaluate((id) => JSON.parse(localStorage.getItem('leozma:catalog:v1')).sales.find((sale) => sale.id === id)?.orderStatus === 'preparando', store.sale.id), 'pedido web avanza en Kanban');
  await click(`Ver detalle de ${store.sale.id}`, 'button[aria-label]');
  await waitText(`PEDIDO ${store.sale.id.toUpperCase()}`);
  await click('Cerrar detalle');
  await click('En camino');
  await click('Entregado');
  await click('Archivar');
  test(await page.evaluate((id) => Boolean(JSON.parse(localStorage.getItem('leozma:catalog:v1')).sales.find((sale) => sale.id === id)?.archivedAt), store.sale.id), 'pedido entregado se archiva sin borrar la venta');
  await page.evaluate(() => document.querySelector('details summary')?.click());
  await click(`Recuperar ${store.sale.id}`, 'button[aria-label]');
  test(await page.evaluate((id) => !JSON.parse(localStorage.getItem('leozma:catalog:v1')).sales.find((sale) => sale.id === id)?.archivedAt, store.sale.id), 'pedido archivado se puede recuperar');
  await click('Ventas', 'nav button');
  await click(`Editar ${store.sale.id}`, 'button[aria-label]');
  const qtyInput = await page.$('input[type=number]');
  await qtyInput.click({ clickCount: 3 });
  await qtyInput.type('2');
  await click('Guardar ajuste');
  test(await page.evaluate((id) => {
    const data = JSON.parse(localStorage.getItem('leozma:catalog:v1'));
    return data.products.find((p) => p.id === 'p1').stock === 10 && data.sales.find((sale) => sale.id === id).items[0].qty === 2;
  }, store.sale.id), 'editar venta reconcilia inventario');
  await click(`Anular ${store.sale.id}`, 'button[aria-label]');
  await click('Anular venta', 'button');
  test(await page.evaluate((id) => {
    const data = JSON.parse(localStorage.getItem('leozma:catalog:v1'));
    return data.products.find((p) => p.id === 'p1').stock === 12
      && data.sales.find((sale) => sale.id === id).status === 'anulada'
      && data.sales.find((sale) => sale.id === id).history.length >= 2;
  }, store.sale.id), 'anular conserva historial y devuelve stock');
  console.log('Errores de consola:', errors.length);
  if (errors.length) console.log(errors.slice(0, 4));
} finally {
  await browser.close();
}
