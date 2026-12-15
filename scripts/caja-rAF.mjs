import puppeteer from 'puppeteer-core';

const BASE = 'http://localhost:5173';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));

// contador de rAF global
await page.evaluateOnNewDocument(() => {
  window.__rafCount = 0;
  const orig = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => { window.__rafCount++; return orig(cb); };
  window.__rafCancel = 0;
  const origC = window.cancelAnimationFrame.bind(window);
  window.cancelAnimationFrame = (id) => { window.__rafCancel++; return origC(id); };
  window.__errors = [];
  window.addEventListener('error', (e) => window.__errors.push(String(e.message)));
});

await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await wait(4500);
await page.evaluate(() => document.querySelector('#cajas')?.scrollIntoView());
await wait(900);

const probe = () =>
  page.evaluate(() => {
    const c = document.querySelector('canvas#lz-confetti');
    if (!c) return { canvas: false, raf: window.__rafCount, cancels: window.__rafCancel, errs: window.__errors };
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const pts = [];
    for (let y = 0; y < c.height; y += 4) {
      for (let x = 0; x < c.width; x += 4) {
        if (d[(y * c.width + x) * 4 + 3] > 0) pts.push(x + ',' + y);
        if (pts.length > 400) break;
      }
      if (pts.length > 400) break;
    }
    return {
      canvas: true,
      count: pts.length,
      first: pts.slice(0, 5),
      last: pts.slice(-5),
      raf: window.__rafCount,
      cancels: window.__rafCancel,
      errs: window.__errors,
    };
  });

await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button[aria-label^="Abrir Caja"]')][0];
  btn?.click();
});

let prev = null;
for (const t of [3000, 4000, 5000, 6000, 7000, 9000]) {
  await wait(t === 3000 ? 3000 : 1000);
  const s = await probe();
  const same = prev && s.first && prev.first && s.first.join('|') === prev.first.join('|');
  console.log(`t=${t}ms`, JSON.stringify({ ...s, first5Iguales: same }));
  prev = s;
}
console.log('ERRORES:', errors.length, errors.slice(0, 5));
await browser.close();
