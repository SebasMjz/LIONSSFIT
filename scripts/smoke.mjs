import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const OUT = 'C:/Users/Sebas/AppData/Local/Temp/opencode/leozma-smoke';
const BASE = 'http://localhost:5173';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

mkdirSync(OUT, { recursive: true });

const errors = [];
const logs = [];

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
  const type = msg.type();
  const text = msg.text();
  if (type === 'error') errors.push(`[console] ${text}`);
  if (type === 'warning' && /THREE|WebGL|GPU/i.test(text)) logs.push(`[warn] ${text}`);
});

const shot = async (name) => {
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log(`  -> ${name}.png`);
};

const waitText = (text, timeout = 15000) =>
  page.waitForFunction((t) => document.body.innerText.includes(t), { timeout }, text);

console.log('1) HOME');
await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO INICIO'), { timeout: 30000 });
await new Promise((r) => setTimeout(r, 4500));
await shot('01-home');

console.log('2) NOVEDADES (link del home)');
await page.evaluate(() => {
  const link = [...document.querySelectorAll('a')].find((a) => a.textContent.includes('Ver más novedades'));
  link?.click();
});
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO NOVEDADES'), { timeout: 30000 });
await waitText('DADES.');
await new Promise((r) => setTimeout(r, 4000));
await shot('02-novedades');

console.log('3) TIENDA');
await page.evaluate(() => {
  const link = [...document.querySelectorAll('header a')].find((a) => a.textContent.includes('Tienda'));
  link?.click();
});
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO LA TIENDA'), { timeout: 30000 });
await waitText('LA TIENDA');
await new Promise((r) => setTimeout(r, 4000));
await shot('03-tienda');

console.log('4) filtro por marca');
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'YoungLA');
  btn?.click();
});
await new Promise((r) => setTimeout(r, 2000));
await shot('04-tienda-filtro');

console.log('5) ESTUDIO 3D');
await page.evaluate(() => {
  const link = [...document.querySelectorAll('header a')].find((a) => a.textContent.includes('Estudio 3D'));
  link?.click();
});
await waitText('MÍRALA');
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO ESTUDIO'), { timeout: 30000 });
await new Promise((r) => setTimeout(r, 3000));
await page.evaluate(() => document.querySelector('canvas')?.scrollIntoView({ block: 'center' }));
await new Promise((r) => setTimeout(r, 7000));

const webgl = await page.evaluate(() => {
  const canvas = document.querySelector('canvas');
  if (!canvas) return 'SIN CANVAS';
  const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
  if (!gl) return 'SIN CONTEXTO WEBGL';
  return `OK ${canvas.width}x${canvas.height} renderer=${gl.getParameter(gl.RENDERER)}`;
});
console.log('  WebGL:', webgl);

const loaderVisible = await page.evaluate(() => document.body.innerText.includes('Compilando modelo 3D'));
console.log('  loader 3D visible:', loaderVisible);
await shot('05-estudio');

console.log('6) cambiar prenda + color en el visor');
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Camiseta Motion'));
  btn?.click();
});
await new Promise((r) => setTimeout(r, 4000));
await page.evaluate(() => {
  const swatch = document.querySelectorAll('[aria-label^="Color "]')[4];
  swatch?.click();
});
await new Promise((r) => setTimeout(r, 2500));
await shot('06-estudio-camiseta');

console.log('7) vista de perfil');
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Perfil');
  btn?.click();
});
await new Promise((r) => setTimeout(r, 2500));
await shot('07-estudio-perfil');

console.log('8) HOME otra vez (scroll a marcas + videos)');
await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO INICIO'), { timeout: 30000 });
await new Promise((r) => setTimeout(r, 4500));
await page.evaluate(() => document.getElementById('marcas')?.scrollIntoView());
await new Promise((r) => setTimeout(r, 3000));
await shot('08-marcas');
await page.evaluate(() => document.getElementById('reels')?.scrollIntoView());
await new Promise((r) => setTimeout(r, 6000));
await shot('09-videos');
await page.evaluate(() => document.getElementById('novedades')?.scrollIntoView());
await new Promise((r) => setTimeout(r, 3000));
await shot('12-novedades-home');

console.log('9) MOBILE (390x844)');
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/estudio`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO ESTUDIO'), { timeout: 30000 });
await new Promise((r) => setTimeout(r, 4000));
await page.evaluate(() => document.querySelector('canvas')?.scrollIntoView({ block: 'center' }));
await new Promise((r) => setTimeout(r, 6000));
await shot('10-mobile-estudio');
await page.goto(`${BASE}/tienda`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !document.body.innerText.includes('CARGANDO LA TIENDA'), { timeout: 30000 });
await new Promise((r) => setTimeout(r, 4000));
await page.evaluate(() => document.getElementById('catalogo')?.scrollIntoView());
await new Promise((r) => setTimeout(r, 4000));
await shot('11-mobile-tienda');

console.log('\n=== ERRORES (' + errors.length + ') ===');
errors.slice(0, 30).forEach((e) => console.log(e));
console.log('=== WARNINGS (' + logs.length + ') ===');
logs.slice(0, 15).forEach((l) => console.log(l));

await browser.close();
