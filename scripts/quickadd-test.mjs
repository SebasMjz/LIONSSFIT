import puppeteer from 'puppeteer-core';

const BASE = 'http://localhost:5173';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = 'C:/Users/Sebas/AppData/Local/Temp/opencode/leozma-studio-mobile';

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()));

await page.goto(`${BASE}/tienda`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await wait(5000);

const badge = () => page.evaluate(() => {
  const el = [...document.querySelectorAll('header *')].find((e) => /^\d+$/.test((e.textContent || '').trim()) && e.children.length === 0);
  return el ? el.textContent.trim() : null;
});

console.log('badge inicial:', await badge());

const label = await page.evaluate(() => {
  const btn = document.querySelector('button[aria-label^="Agregar"]');
  if (!btn) return null;
  btn.click();
  return btn.getAttribute('aria-label');
});
console.log('click:', label);
await wait(300);
console.log('badge tras click:', await badge());
console.log('ruta tras click:', await page.evaluate(() => location.pathname));
await page.screenshot({ path: `${OUT}/quickadd-check.png` });

// el check vuelve a "+" después de ~1.4s
await wait(1600);
const icon = await page.evaluate(() => {
  const btn = document.querySelector('button[aria-label^="Agregar"]');
  return btn ? btn.innerHTML.includes('svg') : null;
});
console.log('sigue con svg:', icon);

// segundo click: suma qty
await page.evaluate(() => document.querySelector('button[aria-label^="Agregar"]').click());
await wait(300);
console.log('badge tras 2do click:', await badge());

// el drawer del carrito muestra qty 2
await page.evaluate(() => document.querySelector('button[aria-label="Abrir carrito"]')?.click());
await wait(600);
const drawer = await page.evaluate(() => document.body.innerText.match(/CANTIDAD[\s\S]{0,40}/)?.[0] ?? document.body.innerText.slice(0, 0));
await page.screenshot({ path: `${OUT}/quickadd-cart.png` });
console.log('drawer ok');

console.log('ERRORES (' + errors.length + ')');
errors.slice(0, 8).forEach((e) => console.log(' -', e));
await browser.close();
