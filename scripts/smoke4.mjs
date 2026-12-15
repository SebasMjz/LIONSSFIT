import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const OUT = 'C:/Users/Sebas/AppData/Local/Temp/opencode/leozma-smoke4';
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

console.log('1) TIENDA (tarjetas nuevas)');
await page.goto(`${BASE}/tienda`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO LA TIENDA'), { timeout: 30000 });
await wait(4500);
await page.evaluate(() => document.getElementById('catalogo')?.scrollIntoView());
await wait(2500);
await shot('01-tienda-tarjetas');

console.log('2) DRAWER DE FILTROS: debe quedar SOBRE la navbar');
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Filtros'));
  btn?.click();
});
await waitText('FILTRAR POR');
await wait(1200);
const topElement = await page.evaluate(() => {
  const el = document.elementFromPoint(720, 30);
  const drawer = document.querySelector('aside');
  return {
    tag: el?.tagName,
    inDrawer: Boolean(el && drawer?.contains(el)),
    drawerZ: drawer ? getComputedStyle(drawer.parentElement).zIndex : 'n/a',
  };
});
console.log('  elemento arriba del todo:', JSON.stringify(topElement));
await shot('02-drawer-sobre-navbar');

console.log('3) botón VER RESULTADOS visible sin recortes');
const btnBox = await page.evaluate(() => {
  const btns = [...document.querySelectorAll('button')];
  const b = btns.find((x) => x.textContent.includes('VER RESULTADOS'));
  if (!b) return null;
  const r = b.getBoundingClientRect();
  const aside = document.querySelector('aside')?.getBoundingClientRect();
  return { top: Math.round(r.top), bottom: Math.round(r.bottom), visible: r.bottom <= window.innerHeight && r.top >= 0, asideBottom: aside ? Math.round(aside.bottom) : null, vh: window.innerHeight };
});
console.log('  ', JSON.stringify(btnBox));
await shot('03-drawer-resultados');

console.log('4) filtrar y cerrar');
await page.evaluate(() => {
  const label = [...document.querySelectorAll('label')].find((l) => l.textContent.trim() === 'Hoodies');
  label?.querySelector('input')?.click();
});
await wait(1500);
await page.evaluate(() => {
  const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('VER RESULTADOS'));
  b?.click();
});
await wait(2500);
await shot('04-tienda-filtrada');

console.log('5) PAGINA DE PRODUCTO (foto)');
await page.evaluate(() => {
  const cards = [...document.querySelectorAll('button')].filter((b) => b.textContent.includes('Ver prenda'));
  cards[0]?.click();
});
await waitText('AGREGAR AL CARRITO');
await wait(3500);
await shot('05-producto');

console.log('6) NOVEDADES (tarjetas)');
await page.goto(`${BASE}/novedades`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO NOVEDADES'), { timeout: 30000 });
await wait(4000);
await shot('06-novedades');

console.log('7) HOME novedades section');
await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await wait(5000);
await page.evaluate(() => {
  const h2 = [...document.querySelectorAll('h2')].find((el) => el.textContent.toUpperCase().includes('NOVEDADES'));
  h2?.scrollIntoView({ block: 'start' });
});
await wait(3000);
await shot('07-home-novedades');

console.log('8) MOBILE filtros');
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/tienda`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO LA TIENDA'), { timeout: 30000 });
await wait(4000);
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Filtros'));
  btn?.click();
});
await waitText('FILTRAR POR');
await wait(1200);
await shot('08-mobile-drawer');

console.log('\n=== ERRORES (' + errors.length + ') ===');
errors.slice(0, 30).forEach((e) => console.log(e));

await browser.close();
