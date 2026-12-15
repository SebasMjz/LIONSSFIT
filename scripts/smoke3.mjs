import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const OUT = 'C:/Users/Sebas/AppData/Local/Temp/opencode/leozma-smoke3';
const BASE = 'http://localhost:5173';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

mkdirSync(OUT, { recursive: true });

const errors = [];
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--enable-unsafe-swiftshader',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--window-size=1440,900',
    '--autoplay-policy=no-user-gesture-required',
  ],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
page.on('pageerror', (err) => errors.push(`[pageerror] ${err.message}`));
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`[console] ${msg.text()}`);
});

const shot = async (name) => {
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log(`  -> ${name}.png`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const waitText = (text, timeout = 25000) =>
  page.waitForFunction((t) => document.body.innerText.includes(t), { timeout }, text);

console.log('1) TIENDA');
await page.goto(`${BASE}/tienda`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO LA TIENDA'), { timeout: 30000 });
await wait(4500);
await page.evaluate(() => document.getElementById('catalogo')?.scrollIntoView());
await wait(2500);
await shot('01-tienda-catalogo');

console.log('2) ABRIR UNA PRENDA (vista /producto)');
await page.evaluate(() => {
  const cards = [...document.querySelectorAll('button')].filter((b) => b.textContent.includes('Ver prenda'));
  cards[0]?.click();
});
await waitText('AGREGAR AL CARRITO');
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO LA PRENDA'), { timeout: 30000 });
console.log('  url:', page.url());
await wait(3500);
await shot('02-producto-fotos');

console.log('3) CAMBIAR FOTO (no debe aparecer scroll raro)');
const before = await page.evaluate(() => ({ scrollY: window.scrollY, docH: document.documentElement.scrollHeight }));
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Foto siguiente');
  btn?.click();
});
await wait(1500);
const after = await page.evaluate(() => ({ scrollY: window.scrollY, docH: document.documentElement.scrollHeight }));
console.log('  scrollY antes/después:', before.scrollY, '->', after.scrollY, '| docH:', before.docH, '->', after.docH);
await shot('03-producto-foto2');

console.log('4) PESTAÑA 3D EN LA VISTA DE PRODUCTO');
const has3d = await page.evaluate(() => document.body.innerText.includes('Ver en 3D'));
console.log('  tiene 3D:', has3d);
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Ver en 3D'));
  btn?.click();
});
await wait(7000);
const canvasOk = await page.evaluate(() => {
  const c = document.querySelector('canvas');
  if (!c) return 'SIN CANVAS';
  const gl = c.getContext('webgl2') || c.getContext('webgl');
  return gl ? `OK ${c.width}x${c.height}` : 'SIN WEBGL';
});
console.log('  canvas:', canvasOk);
await wait(3000);
await shot('04-producto-3d');

console.log('5) RECOMENDACIONES (scroll abajo)');
await page.evaluate(() => {
  const h2 = [...document.querySelectorAll('h2')].find((el) => el.textContent.includes('INTERESAR'));
  h2?.scrollIntoView({ block: 'start' });
});
await wait(3000);
await shot('05-producto-recomendaciones');

console.log('6) ABRIR RECOMENDADO (navegación entre productos)');
await page.evaluate(() => {
  const btns = [...document.querySelectorAll('button')].filter((b) => b.textContent.includes('Ver prenda'));
  btns[btns.length - 1]?.click();
});
await waitText('AGREGAR AL CARRITO');
await wait(3000);
console.log('  url:', page.url());
await shot('06-otro-producto');

console.log('7) PRODUCTO SIN 3D');
await page.goto(`${BASE}/producto/p12`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await waitText('AGREGAR AL CARRITO');
await wait(3000);
const no3d = await page.evaluate(() => document.body.innerText.includes('Sin modelo 3D'));
console.log('  muestra "Sin modelo 3D":', no3d);
await shot('07-producto-sin-3d');

console.log('8) RUTA INEXISTENTE');
await page.goto(`${BASE}/producto/p999`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await waitText('PRENDA NO ENCONTRADA');
await wait(1500);
await shot('08-producto-404');

console.log('9) FILTROS LATERALES (desktop)');
await page.goto(`${BASE}/tienda`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO LA TIENDA'), { timeout: 30000 });
await wait(4000);
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Filtros'));
  btn?.click();
});
await waitText('FILTRAR POR');
await wait(1200);
await shot('09-filtros-lateral');

console.log('10) MOBILE: producto y filtros');
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/producto/p1`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await waitText('AGREGAR AL CARRITO');
await wait(3500);
await shot('10-mobile-producto');
await page.goto(`${BASE}/tienda`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO LA TIENDA'), { timeout: 30000 });
await wait(3500);
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Filtros'));
  btn?.click();
});
await waitText('FILTRAR POR');
await wait(1200);
await shot('11-mobile-filtros');

console.log('\n=== ERRORES (' + errors.length + ') ===');
errors.slice(0, 30).forEach((e) => console.log(e));

await browser.close();
