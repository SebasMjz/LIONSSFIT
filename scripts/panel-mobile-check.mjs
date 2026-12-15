// Verificación del panel en móvil (390px): sin scroll horizontal, sidebar oculta,
// menú hamburguesa operativo y el modal de producto contenido en pantalla.
import puppeteer from 'puppeteer-core';

const BASE = 'http://localhost:5173';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

for (let i = 0; i < 60; i += 1) {
  try {
    const res = await fetch(BASE);
    if (res.ok) break;
  } catch {
    // esperar al dev server
  }
  await wait(500);
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
page.on('console', (msg) => msg.type() === 'error' && errors.push(`console: ${msg.text()}`));
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

const metrics = () =>
  page.evaluate(() => {
    const doc = document.documentElement;
    const aside = document.querySelector('aside');
    const burger = document.querySelector('button[aria-label="Menú"]');
    const scroller = document.querySelector('.overflow-x-auto');
    return {
      path: window.location.pathname,
      scrollW: doc.scrollWidth,
      clientW: doc.clientWidth,
      overflowX: doc.scrollWidth > doc.clientWidth + 1,
      sidebarVisible: Boolean(aside && aside.offsetParent !== null),
      burgerVisible: Boolean(burger && burger.offsetParent !== null),
      tableScrolls: scroller ? scroller.scrollWidth > scroller.clientWidth : null,
    };
  });

const results = [];
const check = async (label) => {
  await wait(900);
  const m = await metrics();
  results.push({ label, ...m });
};

console.log('LOGIN MÓVIL');
await page.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => document.body.innerText.includes('ENTRAR AL PANEL'), { timeout: 30000 });
await page.type('input[type="email"]', 'admin@leozma.com');
await page.type('input[type="password"]', 'leozma2026');
await page.click('button[type="submit"]');
await page.waitForFunction(() => window.location.pathname === '/panel', { timeout: 20000 });
await check('resumen');

// menú hamburguesa -> Productos
await page.evaluate(() => document.querySelector('button[aria-label="Menú"]').click());
await wait(500);
const menuOpen = await page.evaluate(() =>
  [...document.querySelectorAll('nav button')].some((b) => b.offsetParent !== null && b.textContent.includes('Productos')),
);
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('nav button')].find((b) => b.offsetParent !== null && b.textContent.includes('Productos'));
  btn?.click();
});
await check('productos');
results.push({ label: 'menu-hamburguesa', ok: menuOpen });

// modal de producto en móvil
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.offsetParent !== null && b.textContent.includes('Nuevo producto'));
  btn?.click();
});
await wait(700);
const modal = await page.evaluate(() => {
  const box = document.querySelector('.fixed.inset-0 > div:last-child');
  if (!box) return null;
  const r = box.getBoundingClientRect();
  return { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), inViewport: r.left >= -1 && r.right <= window.innerWidth + 1 };
});
results.push({ label: 'modal-producto', ...modal });
await page.keyboard.press('Escape');

console.log(JSON.stringify(results, null, 2));

const fails = [];
for (const r of results) {
  if (r.label === 'menu-hamburguesa' && !r.ok) fails.push('el menú hamburguesa no abrió las secciones');
  if (r.label === 'modal-producto' && r.inViewport === false) fails.push('el modal se sale de la pantalla');
  if (r.overflowX) fails.push(`scroll horizontal en ${r.label} (${r.scrollW} > ${r.clientW})`);
  if (r.sidebarVisible) fails.push(`el sidebar se ve en móvil (${r.label})`);
}
console.log(`\n=== PROBLEMAS (${fails.length}) ===`);
fails.forEach((f) => console.log(' -', f));
console.log(`=== ERRORES DE CONSOLA (${errors.length}) ===`);
errors.slice(0, 10).forEach((e) => console.log(' -', e));
await browser.close();
