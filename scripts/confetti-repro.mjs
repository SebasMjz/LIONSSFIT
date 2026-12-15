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
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

const sample = () =>
  page.evaluate(() => {
    const canvases = [...document.querySelectorAll('canvas#lz-confetti')];
    return canvases.map((c) => {
      const ctx = c.getContext('2d');
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4 * 20) if (d[i] > 0) n++;
      const r = c.getBoundingClientRect();
      return {
        w: c.width,
        h: c.height,
        cssW: Math.round(r.width),
        cssH: Math.round(r.height),
        left: Math.round(r.left),
        top: Math.round(r.top),
        z: getComputedStyle(c).zIndex,
        visibleSamples: n,
      };
    });
  });

const timeline = async (label, ms) => {
  const out = [];
  for (let t = 0; t < ms; t += 400) {
    out.push({ t, ...(await sample())[0] ?? null });
    await wait(400);
  }
  console.log(label);
  out.forEach((s) => console.log('  ', JSON.stringify(s)));
};

console.log('== esperar loading screen ==');
await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(
  () => {
    const el = [...document.querySelectorAll('div')].find((d) => (d.className || '').includes('fixed inset-0 z-[100]'));
    return !el || getComputedStyle(el).opacity === '0';
  },
  { timeout: 15000 },
).catch(() => console.log('  (loading no detectado)'));

console.log('== A: abrir caja sorpresa ==');
await page.evaluate(() => document.querySelector('#cajas')?.scrollIntoView());
await wait(800);
await page.click('button[aria-label^="Abrir"]');
await timeline('A) caja: timeline (reveal a ~2.2s)', 7000);
await page.screenshot({ path: 'C:/Users/Sebas/AppData/Local/Temp/opencode/leozma-studio-mobile/confeti-caja.png' });

// cerrar modal
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('GENIAL'));
  btn?.click();
});
await timeline('A2) tras cerrar caja: sigue el confeti?', 3000);

console.log('== B: comprar tarjeta de puntos (checkout) ==');
const bought = await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Comprar por'));
  if (btn) { btn.click(); return btn.textContent.trim().slice(0, 60); }
  return null;
});
console.log('  botón:', bought);
if (bought) {
  await timeline('B) checkout: timeline', 7000);
  await page.screenshot({ path: 'C:/Users/Sebas/AppData/Local/Temp/opencode/leozma-studio-mobile/confeti-checkout.png' });
}

console.log('ERRORES (' + errors.length + ')');
errors.slice(0, 8).forEach((e) => console.log(' -', e));
await browser.close();
