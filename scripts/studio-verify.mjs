import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const OUT = 'C:/Users/Sebas/AppData/Local/Temp/opencode/leozma-studio-mobile';
const BASE = 'http://localhost:5173';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];

const check = async (label, url, { width, height, clickText, scrollCanvas }) => {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  page.on('pageerror', (err) => errors.push(`[${label}] ${err.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`[${label}] ${m.text()}`));
  await page.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction((t) => !document.body.innerText.includes(t), { timeout: 30000 }, label.loader);
  await wait(6500);
  if (clickText) {
    await page.evaluate((t) => [...document.querySelectorAll('button')].find((b) => b.textContent.includes(t))?.click(), clickText);
    await wait(6000);
  }
  if (scrollCanvas) {
    await page.evaluate(() => document.querySelector('canvas')?.scrollIntoView({ block: 'center' }));
    await wait(2500);
  }
  const info = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    const r = canvas?.getBoundingClientRect();
    const doc = document.documentElement;
    const colors = [...document.querySelectorAll('div')].find((d) => (d.className || '').includes('flex flex-wrap items-center gap-x-1.5'));
    const chips = [...document.querySelectorAll('div')].find((d) => (d.className || '').includes('overflow-x-auto'));
    const cs = colors ? getComputedStyle(colors) : null;
    return {
      inner: window.innerWidth,
      clientW: doc.clientWidth,
      scrollW: doc.scrollWidth,
      overflowX: doc.scrollWidth > doc.clientWidth + 1,
      canvas: r ? { w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right) } : null,
      colorsW: colors ? Math.round(colors.getBoundingClientRect().width) : null,
      colorsScrollW: colors ? colors.scrollWidth : null,
      colorsLines: cs ? cs.flexWrap : null,
      chipsW: chips ? Math.round(chips.getBoundingClientRect().width) : null,
      chipsScrollW: chips ? chips.scrollWidth : null,
    };
  });
  console.log(`  ${label} @${width}px ->`, JSON.stringify(info));
  await page.screenshot({ path: `${OUT}/${label}-${width}.png` });
  await page.close();
};

console.log('ESTUDIO (3D)');
for (const w of [320, 360, 390, 430]) {
  await check('estudio', '/estudio', { width: w, height: 844, scrollCanvas: true, loader: 'CARGANDO ESTUDIO' });
}
console.log('PRODUCTO (3D)');
for (const w of [360, 390]) {
  await check('producto', '/producto/p1', { width: w, height: 844, clickText: 'Ver en 3D', scrollCanvas: true, loader: 'CARGANDO LA PRENDA' });
}
console.log('ESTUDIO escritorio 1440');
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/estudio`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO ESTUDIO'), { timeout: 30000 });
  await wait(7000);
  const info = await page.evaluate(() => {
    const c = document.querySelector('canvas')?.getBoundingClientRect();
    return { scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth, canvas: c ? { w: Math.round(c.width), h: Math.round(c.height) } : null };
  });
  console.log('  desktop ->', JSON.stringify(info));
  await page.screenshot({ path: `${OUT}/estudio-desktop.png` });
  await page.close();
}

console.log('\n=== ERRORES (' + errors.length + ') ===');
errors.slice(0, 20).forEach((e) => console.log(e));
await browser.close();
