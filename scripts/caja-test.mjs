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
await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()));

await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await wait(4500); // loading screen 2.8s + fade

const botones = await page.evaluate(() =>
  [...document.querySelectorAll('button[aria-label]')].map((b) => b.getAttribute('aria-label')).slice(0, 20),
);
console.log('aria-labels:', JSON.stringify(botones));

await page.evaluate(() => document.querySelector('#cajas')?.scrollIntoView());
await wait(900);

const antes = await page.evaluate(() => ({
  modal: !!document.querySelector('.animate-shakeBox'),
  modalTexto: document.body.innerText.includes('Abriendo tu caja'),
}));
console.log('antes del click:', JSON.stringify(antes));

// click directo por JS para evitar problemas de cobertura
const clicked = await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button[aria-label^="Abrir Caja"]')][0];
  if (!btn) return null;
  const label = btn.getAttribute('aria-label');
  btn.click();
  return label;
});
console.log('click en:', clicked);

for (const t of [500, 2000, 3500, 5000, 6500, 8000, 9500, 11000, 12500]) {
  await wait(t === 500 ? 500 : 1500);
  const state = await page.evaluate(() => {
    const c = document.querySelector('canvas#lz-confetti');
    let px = -1;
    if (c) {
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      px = 0;
      for (let i = 3; i < d.length; i += 80) if (d[i] > 0) px++;
    }
    return {
      modalAbierto: document.body.innerText.includes('Abriendo tu caja') || document.body.innerText.includes('FICHAZO') || document.body.innerText.includes('JACKPOT') || document.body.innerText.includes('BRUTAL') || document.body.innerText.includes('LEVEL UP'),
      canvas: c ? { w: c.width, z: getComputedStyle(c).zIndex, px } : null,
      checkout: document.body.innerText.includes('PEDIDO CONFIRMADO'),
    };
  });
  console.log(`t=${t}ms`, JSON.stringify(state));
}

await page.screenshot({ path: `${OUT}/caja-test.png` });
console.log('ERRORES (' + errors.length + ')');
errors.slice(0, 8).forEach((e) => console.log(' -', e));
await browser.close();
