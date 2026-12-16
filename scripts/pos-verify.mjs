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
  test(await page.evaluate(() => ![...document.querySelectorAll('nav button')].some((button) => button.textContent.includes('Punto de venta'))
    && [...document.querySelectorAll('nav button')].some((button) => button.textContent.includes('Ventas'))),
  'Ventas reúne historial y punto de venta en una sola sección');
  await click('Nueva venta');
  await waitText('PUNTO DE VENTA');
  await click('Volver a ventas');
  await waitText('VENTAS');
  test(await page.evaluate(() => Boolean([...document.querySelectorAll('button')].find((button) => button.textContent.includes('Nueva venta')))),
    'atajo del Resumen abre el POS dentro de Ventas');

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
  await click('Códigos promocionales');
  await click('Nuevo código');
  await page.type('input[placeholder="LEOZMA-XXXXXX"]', 'PRUEBA10');
  const val = await page.$('input[placeholder="10"]');
  await val.type('10');
  await click('Crear código');
  await waitText('PRUEBA10');
  test((await page.evaluate(() => JSON.parse(localStorage.getItem('leozma:catalog:v1')).discountCodes.some((c) => c.code === 'PRUEBA10'))), 'código generado');

  await click('Ventas', 'nav button');
  await click('Nueva venta');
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
  await click('Volver a ventas');
  await waitText('VENTAS');
  test(await page.evaluate((id) => Boolean(document.querySelector('article[aria-label="Ver venta ' + id + '"]')), saved.sale.id),
    'nueva venta vuelve al historial de Ventas');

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
  await click('Movimientos de stock', 'nav button');
  await waitText('MOVIMIENTOS DE STOCK');
  test(await page.evaluate(() => !document.querySelector('input[aria-label="Productos para el movimiento"]') && Boolean(document.querySelector('button'))),
    'movimientos muestran primero el historial, no el formulario');
  await click('Registrar movimiento');
  test(await page.evaluate(() => !document.querySelector('input[aria-label="Productos para el movimiento"]')
    && !document.querySelector('form input[type=number]')), 'movimiento paso 1 muestra solo el tipo');
  await click('Entrada', 'button[aria-pressed]');
  await click('Siguiente');
  // Entrada de varias prendas en un solo movimiento (producto + p8) y luego segundo lote del producto.
  await page.type('input[aria-label="Productos para el movimiento"]', product.name);
  await click(product.name, 'button[aria-pressed]');
  await page.type('input[aria-label="Productos para el movimiento"]', 'Camiseta Base Motion');
  await click('Camiseta Base Motion', 'button[aria-pressed]');
  test(await page.evaluate(() => document.body.innerText.includes('2 prendas seleccionadas')), 'movimiento agrupa varias prendas seleccionadas');
  await click('Siguiente');
  let fields = await page.$$(`input[aria-label^="Unidades "]`);
  await fields[0].click({ clickCount: 3 }); await fields[0].type('2');
  await fields[1].click({ clickCount: 3 }); await fields[1].type('1');
  await (await page.$(`input[aria-label="Costo ${product.name}"]`)).click({ clickCount: 3 });
  await (await page.$(`input[aria-label="Costo ${product.name}"]`)).type('50');
  await (await page.$(`input[aria-label="Precio público ${product.name}"]`)).click({ clickCount: 3 });
  await (await page.$(`input[aria-label="Precio público ${product.name}"]`)).type('180');
  await (await page.$(`input[aria-label="Costo Camiseta Base Motion"]`)).click({ clickCount: 3 });
  await (await page.$(`input[aria-label="Costo Camiseta Base Motion"]`)).type('100');
  await (await page.$(`input[aria-label="Precio público Camiseta Base Motion"]`)).click({ clickCount: 3 });
  await (await page.$(`input[aria-label="Precio público Camiseta Base Motion"]`)).type('250');
  await click('Guardar movimiento');
  await click('Registrar movimiento');
  await click('Entrada', 'button[aria-pressed]');
  await click('Siguiente');
  await page.type('input[aria-label="Productos para el movimiento"]', product.name);
  await click(product.name, 'button[aria-pressed]');
  await click('Siguiente');
  await (await page.$(`input[aria-label="Unidades ${product.name}"]`)).click({ clickCount: 3 });
  await (await page.$(`input[aria-label="Unidades ${product.name}"]`)).type('2');
  await (await page.$(`input[aria-label="Costo ${product.name}"]`)).click({ clickCount: 3 });
  await (await page.$(`input[aria-label="Costo ${product.name}"]`)).type('60');
  await (await page.$(`input[aria-label="Precio público ${product.name}"]`)).click({ clickCount: 3 });
  await (await page.$(`input[aria-label="Precio público ${product.name}"]`)).type('200');
  await click('Guardar movimiento');
  test(await page.evaluate((id) => {
    const data = JSON.parse(localStorage.getItem('leozma:catalog:v1'));
    return data.products.find((p) => p.id === id).price === 200
      && data.products.find((p) => p.id === 'p8').stock === 1
      && data.lots.filter((lot) => lot.productId === id && lot.remaining === 2).some((lot) => lot.cost === 50)
      && data.lots.filter((lot) => lot.productId === id && lot.remaining === 2).some((lot) => lot.cost === 60)
      && data.stockMovements.at(-2)?.lines?.length === 2;
  }, product.id), 'entrada múltiple conserva lotes por prenda y actualiza precio público');
  await click('Descuentos', 'nav button');
  await click('Nueva rebaja');
  await page.type('input[aria-label="Buscar prendas para rebaja"]', product.name);
  await click(`Seleccionar ${product.name}`, 'input[aria-label]');
  await page.click('input[aria-label="Buscar prendas para rebaja"]', { clickCount: 3 });
  await page.keyboard.press('Backspace');
  await page.type('input[aria-label="Buscar prendas para rebaja"]', 'Hoodie Shadow');
  await click('Seleccionar Hoodie Shadow Training', 'input[aria-label]');
  await page.type('input[type=number]', '10');
  await click('Aplicar a 2 prendas');
  test(await page.evaluate((id) => {
    const products = JSON.parse(localStorage.getItem('leozma:catalog:v1')).products;
    return products.find((p) => p.id === id)?.offer?.value === 10 && products.find((p) => p.id === 'p2')?.offer?.value === 10;
  }, product.id), 'rebaja de múltiples productos guardada');
  await page.goto(`${base}/producto/${product.id}`, { waitUntil: 'domcontentloaded' });
  await waitText('Bs 180');
  await waitText('-10%');
  await click('AGREGAR AL CARRITO');
  await page.type('#lz-discount', 'PRUEBA10');
  await click('Aplicar');
  await waitText('no se combina con productos en oferta');
  await page.goto(`${base}/panel`, { waitUntil: 'domcontentloaded' });
  await waitText('RESUMEN');
  await click('Descuentos', 'nav button');
  await click('Códigos promocionales');
  await click('Editar PRUEBA10', 'button[aria-label]');
  await page.evaluate(() => [...document.querySelectorAll('label')].find((el) => el.textContent.includes('Permitir este código'))?.querySelector('input')?.click());
  await click('Guardar');
  test(await page.evaluate(() => JSON.parse(localStorage.getItem('leozma:catalog:v1')).discountCodes.find((code) => code.code === 'PRUEBA10')?.allowOffers), 'código admite combinación si se habilita');
  await click('Ventas', 'nav button');
  await click('Nueva venta');
  await page.type('input[placeholder="Buscar por nombre o marca…"]', product.name);
  await click(product.name);
  await click('QR');
  await click('Cobrar');
  const fifoSale = await page.evaluate(() => JSON.parse(localStorage.getItem('leozma:catalog:v1')).sales.at(-1));
  test(fifoSale.items[0].cost === 50 && fifoSale.items[0].allocations[0].cost === 50, 'venta consume primero lote antiguo');
  await click('Nueva venta');
  await page.click('input[placeholder="Buscar por nombre o marca…"]', { clickCount: 3 });
  await page.keyboard.press('Backspace');
  await page.type('input[placeholder="Buscar por nombre o marca…"]', product.name);
  await click(product.name);
  await click(product.name);
  await click('QR');
  await click('Cobrar');
  const mixedSale = await page.evaluate(() => JSON.parse(localStorage.getItem('leozma:catalog:v1')).sales.at(-1));
  test(mixedSale.cost === 110 && mixedSale.items[0].allocations.length === 2
    && mixedSale.items[0].allocations[1].cost === 60, 'venta cruza lotes FIFO sin promediar costos');
  // Salida de varias prendas en un solo movimiento.
  await click('Volver a ventas');
  await click('Movimientos de stock', 'nav button');
  await click('Registrar movimiento');
  await click('Salida', 'button[aria-pressed]');
  await click('Siguiente');
  await page.type('input[aria-label="Productos para el movimiento"]', product.name);
  await click(product.name, 'button[aria-pressed]');
  await page.type('input[aria-label="Productos para el movimiento"]', 'Camiseta Base Motion');
  await click('Camiseta Base Motion', 'button[aria-pressed]');
  await click('Siguiente');
  await (await page.$(`input[aria-label="Unidades ${product.name}"]`)).click({ clickCount: 3 });
  await (await page.$(`input[aria-label="Unidades ${product.name}"]`)).type('1');
  await (await page.$(`input[aria-label="Unidades Camiseta Base Motion"]`)).click({ clickCount: 3 });
  await (await page.$(`input[aria-label="Unidades Camiseta Base Motion"]`)).type('1');
  await click('Guardar movimiento');
  test(await page.evaluate((id) => {
    const data = JSON.parse(localStorage.getItem('leozma:catalog:v1'));
    const move = data.stockMovements.at(-1);
    return data.products.find((p) => p.id === id).stock === 1
      && data.products.find((p) => p.id === 'p8').stock === 0
      && move.type === 'salida' && move.lines?.length === 2 && move.qty === 2;
  }, product.id), 'salida múltiple descuenta stock por prenda en un solo registro');
  await click('Volver a ventas');
  await click('Movimientos de stock', 'nav button');
  await click('Consignaciones');
  await click('Nueva consignación');
  await page.type('input[aria-label="Agregar prendas"]', 'Hoodie Apex');
  await click('Hoodie Apex Oversized', 'button[type=button]');
  await page.type('input[aria-label="Agregar prendas"]', 'Hoodie Shadow');
  await click('Hoodie Shadow Training', 'button[type=button]');
  test(await page.evaluate(() => !document.querySelector('input[aria-label^="Unidades Hoodie"]')), 'consignación paso 1 solo selecciona prendas');
  await click('Siguiente');
  await page.type('input[placeholder="¿A quién se entregan?"]', 'Tienda asociada');
  await page.click('input[aria-label="Unidades Hoodie Apex Oversized"]', { clickCount: 3 });
  await page.keyboard.type('2');
  await page.click('input[aria-label="Precio Hoodie Apex Oversized"]', { clickCount: 3 });
  await page.keyboard.type('80');
  await page.click('input[aria-label="Precio Hoodie Shadow Training"]', { clickCount: 3 });
  await page.keyboard.type('90');
  await click('Entregar 2 prendas');
  const reserved = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('leozma:catalog:v1'));
    return { entry: data.consignments.at(-1), stock: data.products.find((p) => p.id === 'p1').stock, sales: data.sales.length };
  });
  test(reserved.entry?.lines.length === 2 && reserved.stock === 10 && reserved.entry.lines[0].price === 80,
    'consignación de varias prendas y precios pactados aparta stock');
  await click('Ventas', 'nav button');
  await waitText('VENTAS EN ESPERA · CONSIGNACIONES');
  test(await page.evaluate(() => document.body.innerText.includes('Tienda asociada') && document.body.innerText.includes('3 unidades por confirmar')),
    'la consignación figura como venta en espera');
  await click('Movimientos de stock', 'nav button');
  await click('Consignaciones');
  await click('Tienda asociada');
  test(await page.evaluate(() => Boolean(document.querySelector('.fixed.inset-0.z-\\[90\\]'))),
    'detalle de consignación abre en modal');
  await page.type('input[aria-label="Monto (Bs)"]', '30');
  await click('Guardar abono');
  test(await page.evaluate((count) => {
    const data = JSON.parse(localStorage.getItem('leozma:catalog:v1'));
    return data.sales.length === count && data.consignments.at(-1).payments[0].amount === 30;
  }, reserved.sales), 'abono anticipado no genera una venta ficticia');
  await click('Marcar vendidas');
  const consignmentSale = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('leozma:catalog:v1'));
    return { sale: data.sales.at(-1), stock: data.products.find((p) => p.id === 'p1').stock };
  });
  test(consignmentSale.sale.consignmentId === reserved.entry.id && consignmentSale.sale.total === 80 && consignmentSale.stock === 10,
    'unidad vendida en consignación se factura sin descontar stock dos veces');
  await click('Devolver al stock');
  test(await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('leozma:catalog:v1'));
    return data.products.find((p) => p.id === 'p1').stock === 11
      && data.consignments.at(-1).lines.find((line) => line.productId === 'p1').returned === 1;
  }), 'devolución parcial repone stock y lote');
  await page.type('input[aria-label="Monto (Bs)"]', '50');
  await click('Guardar abono');
  await page.evaluate(() => {
    const button = [...document.querySelectorAll('button')].find((el) => el.textContent.includes('Marcar vendidas') && el.closest('div.border-t')?.textContent.includes('Hoodie Shadow Training'));
    button?.click();
  });
  test(await page.evaluate((id) => {
    const data = JSON.parse(localStorage.getItem('leozma:catalog:v1'));
    return data.consignments.find((entry) => entry.id === id).lines.find((line) => line.productId === 'p2').sold === 1
      && data.sales.filter((sale) => sale.consignmentId === id).length === 2;
  }, reserved.entry.id), 'segunda prenda consignada se confirma de forma independiente');
  await page.type('input[aria-label="Monto (Bs)"]', '90');
  await click('Guardar abono');
  test(await page.evaluate((id) => {
    const data = JSON.parse(localStorage.getItem('leozma:catalog:v1'));
    const entry = data.consignments.find((item) => item.id === id);
    return entry.payments.length === 3 && entry.payments.reduce((sum, pay) => sum + pay.amount, 0) === 170
      && data.sales.filter((sale) => sale.consignmentId === id).length === 2
      && entry.lines.every((line) => line.qty === line.sold + line.returned);
  }, reserved.entry.id), 'abonos de uno en uno cierran saldo sin duplicar ventas');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitText('RESUMEN');
  test(await page.evaluate(() => JSON.parse(localStorage.getItem('leozma:catalog:v1')).consignments.at(-1)?.payments.length === 3),
    'consignación y abonos persisten al recargar');
  await page.setViewport({ width: 390, height: 844 });
  await page.waitForFunction(() => (document.querySelector('.mx-auto.max-w-6xl')?.getBoundingClientRect().left ?? 999) < 10);
  await click('Menú', 'button[aria-label]');
  await click('Ventas', 'nav button');
  const mobileControls = await page.evaluate(() => ({
    menu: [...document.querySelectorAll('summary')].some((el) => el.getAttribute('aria-label')?.includes('Opciones')),
    eye: [...document.querySelectorAll('button[aria-label^="Detalle"]')].some((el) => el.getBoundingClientRect().width > 0),
  }));
  test(mobileControls.menu && !mobileControls.eye, 'móvil: tres puntos sin ojo');
  const mobileOverflow = await page.evaluate(() => ({
    width: innerWidth, scroll: document.documentElement.scrollWidth,
    elements: [...document.querySelectorAll('*')].filter((el) => el.getBoundingClientRect().right > innerWidth + 2)
      .slice(0, 10).map((el) => `${el.tagName}.${String(el.className).slice(0, 55)}: ${Math.round(el.getBoundingClientRect().right)}`),
    culprit: (() => {
      const el = [...document.querySelectorAll('*')].sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right)[0];
      const chain = [];
      for (let node = el; node && chain.length < 6; node = node.parentElement) chain.push(`${node.tagName}.${String(node.className).slice(0, 40)} ${Math.round(node.getBoundingClientRect().left)}..${Math.round(node.getBoundingClientRect().right)}`);
      return chain;
    })(),
  }));
  if (mobileOverflow.scroll > mobileOverflow.width) throw new Error(`ventas móvil desbordadas: ${JSON.stringify(mobileOverflow)}`);
  test(true, 'ventas móvil sin scroll horizontal');
  await page.evaluate(() => document.querySelector('article[aria-label^="Ver venta"]')?.click());
  await waitText('Costo histórico:');
  await click('Cerrar');
  await page.evaluate(() => document.querySelector('summary[aria-label^="Opciones"]')?.click());
  test(await page.evaluate(() => Boolean(document.querySelector('details[open] button'))), 'móvil: tocar venta abre detalle y tres puntos despliegan acciones');
  await click('Menú', 'button[aria-label]');
  await click('Movimientos de stock', 'nav button');
  test(await page.evaluate(() => !document.querySelector('input[aria-label="Productos para el movimiento"]')),
    'móvil: historial de movimientos por defecto');
  await click('Registrar movimiento');
  test(await page.evaluate(() => Boolean(document.querySelector('button[aria-pressed]'))
    && !document.querySelector('input[aria-label="Productos para el movimiento"]')
    && Boolean(document.querySelector('.fixed.inset-0.z-\\[90\\]'))
    && document.documentElement.scrollWidth <= innerWidth), 'móvil: registrar movimiento abre paso de tipo en modal');
  await click('Salida', 'button[aria-pressed]');
  await click('Siguiente');
  test(await page.evaluate(() => Boolean(document.querySelector('input[aria-label="Productos para el movimiento"]'))
    && !document.querySelector('form input[type=number]')), 'móvil: paso de prendas separado de cantidades');
  await click('Cerrar', 'button[aria-label]');
  await click('Consignaciones');
  await click('Nueva consignación');
  test(await page.evaluate(() => Boolean(document.querySelector('input[aria-label="Agregar prendas"]'))
    && !document.querySelector('input[placeholder="¿A quién se entregan?"]')
    && Boolean(document.querySelector('.fixed.inset-0.z-\\[90\\]'))
    && document.documentElement.scrollWidth <= innerWidth), 'móvil: consignación comienza en selección sin campos de precio');
  await page.type('input[aria-label="Agregar prendas"]', 'Hoodie Apex');
  await click('Hoodie Apex Oversized', 'button[type=button]');
  await click('Siguiente');
  test(await page.evaluate(() => Boolean(document.querySelector('input[placeholder="¿A quién se entregan?"]'))
    && Boolean(document.querySelector('input[aria-label="Unidades Hoodie Apex Oversized"]'))
    && !document.querySelector('input[aria-label="Agregar prendas"]')
    && document.documentElement.scrollWidth <= innerWidth), 'móvil: consignación separa elección de cantidades y precios');
  console.log('Errores de consola:', errors.length);
  if (errors.length) console.log(errors.slice(0, 4));
} finally {
  await browser.close();
}
