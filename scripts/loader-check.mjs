// Comprueba: carga de entrada corta con logo, sin cinta infinita,
// y que el footer tenga el enlace discreto "Iniciar sesión" que abre /admin.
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
await page.setViewport({ width: 1440, height: 900 });

// 1) la pantalla de entrada desaparece rápido y solo muestra el logo
await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
const loader = await page.evaluate(() => {
  const el = document.querySelector('.fixed.z-\\[100\\]');
  return el ? { visible: getComputedStyle(el).opacity !== '0', html: el.innerHTML.slice(0, 200) } : null;
});
const t0 = Date.now();
await page.waitForFunction(() => {
  const el = document.querySelector('.fixed.z-\\[100\\]');
  return !el || getComputedStyle(el).opacity === '0';
}, { timeout: 6000 });
const loaderMs = Date.now() - t0;
console.log('loader inicial:', loader ? (loader.visible ? 'visible' : 'ya oculto') : 'no montado',
  '| se cerró en', loaderMs, 'ms');
console.log('  sin barra de % ni "NO EXCUSES":',
  loader && !loader.html.includes('%') && !loader.html.includes('EXCUSES'));

// 2) sin cinta infinita de marcas
await wait(1500);
const home = await page.evaluate(() => ({
  marquee: Boolean(document.querySelector('.animate-marquee')),
  logoBand: document.body.innerText.includes('ENTRENÁ SIN EXCUSAS') || Boolean(document.querySelector('img[alt="Leozma"]')),
}));
console.log('cinta infinita presente:', home.marquee, '| franja con logo:', home.logoBand);

// 3) footer: enlace discreto "Iniciar sesión"
const loginLink = await page.evaluate(() => {
  const a = [...document.querySelectorAll('footer a')].find((n) => n.textContent.includes('Iniciar sesión'));
  if (!a) return null;
  const s = getComputedStyle(a);
  return { href: a.getAttribute('href'), title: a.getAttribute('title'), color: s.color, fontSize: s.fontSize };
});
console.log('footer login:', JSON.stringify(loginLink));

// 4) el enlace lleva al login del panel
await page.evaluate(() => {
  const a = [...document.querySelectorAll('footer a')].find((n) => n.textContent.includes('Iniciar sesión'));
  a?.click();
});
await page.waitForFunction(() => window.location.pathname === '/admin', { timeout: 10000 });
await page.waitForFunction(() => document.body.innerText.includes('ENTRAR AL PANEL'), { timeout: 20000 });
console.log('clic en el footer -> ruta:', await page.evaluate(() => window.location.pathname), '-> login visible: true');
await page.screenshot({ path: 'C:/Users/Sebas/AppData/Local/Temp/opencode/leozma-panel/check-login-footer.png' });

console.log(`\n=== ERRORES (${errors.length}) ===`);
errors.slice(0, 10).forEach((e) => console.log(' -', e));
await browser.close();
