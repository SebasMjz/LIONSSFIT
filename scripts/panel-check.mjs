// Recorre el panel de la demo con Chrome: login, secciones, alta de producto
// y verifica que el producto aparezca en la tienda pública.
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const OUT = 'C:/Users/Sebas/AppData/Local/Temp/opencode/leozma-panel';
const BASE = 'http://localhost:5173';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
mkdirSync(OUT, { recursive: true });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];

for (let i = 0; i < 60; i += 1) {
  try {
    const res = await fetch(BASE);
    if (res.ok) break;
  } catch {
    // el dev server todavía no arrancó
  }
  await wait(500);
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox'],
});

const hook = (page, label) => {
  page.on('pageerror', (err) => errors.push(`[${label}] pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`[${label}] console: ${msg.text()}`);
  });
};

const page = await browser.newPage();
hook(page, 'panel');
await page.setViewport({ width: 1440, height: 900 });
const shot = async (name) => {
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log(`  shot ${name}`);
};
const clickVisible = (p, text) =>
  p.evaluate((t) => {
    const el = [...document.querySelectorAll('button, a')].find((node) => {
      if (node.offsetParent === null) return false;
      const label = node.getAttribute('aria-label') || '';
      return (node.textContent || '').trim().includes(t) || label.includes(t);
    });
    el?.click();
    return Boolean(el);
  }, text);

console.log('LOGIN');
await page.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => document.body.innerText.includes('ENTRAR AL PANEL'), { timeout: 30000 });
await wait(700);
await shot('01-login');

await page.type('input[type="email"]', 'admin@leozma.com');
await page.type('input[type="password"]', 'leozma2026');
await page.click('button[type="submit"]');
await page.waitForFunction(() => window.location.pathname === '/panel', { timeout: 20000 });
await wait(1000);
await shot('02-resumen');
console.log('  resumen ok, ruta =', await page.evaluate(() => window.location.pathname));

const SECTIONS = [
  ['Productos', '03-productos'],
  ['Drops', '04-drops'],
  ['Cajas sorpresa', '05-cajas'],
  ['Tarjetas', '06-tarjetas'],
];
for (const [label, file] of SECTIONS) {
  const ok = await clickVisible(page, label);
  if (!ok) errors.push(`no encontré el botón "${label}"`);
  await wait(750);
  await shot(file);
}

console.log('ALTA DE PRODUCTO');
await clickVisible(page, 'Productos');
await wait(600);
await clickVisible(page, 'Nuevo producto');
await wait(600);
await shot('07-form-producto');
await page.type('input[placeholder="Hoodie Apex Oversized"]', 'Hoodie Demo Panel');
const numbers = await page.$$('input[type="number"]');
if (numbers[0]) {
  await numbers[0].click({ clickCount: 3 });
  await numbers[0].type('777');
}
await clickVisible(page, 'Agregar');
await wait(1200);
const created = await page.evaluate(() => document.body.innerText.includes('Hoodie Demo Panel'));
console.log('  producto en la tabla:', created);
if (!created) errors.push('el producto no aparece en la tabla del panel');
await shot('08-producto-creado');

console.log('TIENDA PÚBLICA');
const shop = await browser.newPage();
hook(shop, 'tienda');
await shop.setViewport({ width: 1440, height: 900 });
await shop.goto(`${BASE}/tienda`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await wait(6000);
const inStore = await shop.evaluate(() => document.body.innerText.includes('Hoodie Demo Panel'));
console.log('  el producto se ve en la tienda:', inStore);
if (!inStore) errors.push('el producto NO se reflejó en la tienda');
await shop.screenshot({ path: `${OUT}/09-tienda.png` });
await shop.close();

console.log('MÓVIL');
const mobile = await browser.newPage();
hook(mobile, 'movil');
await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await mobile.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await mobile.evaluate(() => window.localStorage.clear());
await mobile.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await mobile.waitForFunction(() => document.body.innerText.includes('ENTRAR AL PANEL'), { timeout: 30000 });
await wait(700);
await mobile.screenshot({ path: `${OUT}/10-login-movil.png` });
await mobile.type('input[type="email"]', 'admin@leozma.com');
await mobile.type('input[type="password"]', 'leozma2026');
await mobile.click('button[type="submit"]');
await mobile.waitForFunction(() => window.location.pathname === '/panel', { timeout: 20000 });
await wait(1200);
await mobile.screenshot({ path: `${OUT}/11-panel-movil.png` });
// menú de secciones en móvil
await clickVisible(mobile, 'Menú');
await wait(500);
await clickVisible(mobile, 'Productos');
await wait(600);
await mobile.evaluate(() => window.scrollTo(0, 0));
await wait(400);
await mobile.screenshot({ path: `${OUT}/12-productos-movil.png` });
await mobile.close();

console.log(`\n=== ERRORES (${errors.length}) ===`);
errors.slice(0, 25).forEach((e) => console.log(' -', e));
await browser.close();
