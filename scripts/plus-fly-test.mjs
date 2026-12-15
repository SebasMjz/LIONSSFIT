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
await page.evaluate(() => document.querySelector('button[aria-label^="Agregar"]')?.scrollIntoView({ block: 'center' }));
await wait(700);
await page.screenshot({ path: `${OUT}/plus-antes.png` });

// click y capturas durante el vuelo
await page.evaluate(() => document.querySelector('button[aria-label^="Agregar"]').click());
for (const t of [180, 380, 700]) {
  await wait(t === 180 ? 180 : 200);
  await page.screenshot({ path: `${OUT}/plus-vuelo-${t}.png` });
}

// ¿quedó algo del vuelo en el DOM?
await wait(900);
const restos = await page.evaluate(() => ({
  fixedDots: [...document.body.children].filter((el) => el.tagName === 'DIV' && el.textContent === '+' && el.getAttribute('aria-hidden')).length,
  badge: [...document.querySelectorAll('header *')].find((e) => /^\d+$/.test((e.textContent || '').trim()) && e.children.length === 0)?.textContent ?? null,
}));
console.log('restos:', JSON.stringify(restos));

// segundo producto (para ver check + vuelo otra vez)
await page.evaluate(() => document.querySelectorAll('button[aria-label^="Agregar"]')[1].click());
await wait(1500);
const restos2 = await page.evaluate(() => [...document.body.children].filter((el) => el.tagName === 'DIV' && el.textContent === '+' && el.getAttribute('aria-hidden')).length);
console.log('restos tras 2do vuelo:', restos2);

console.log('ERRORES (' + errors.length + ')');
errors.slice(0, 8).forEach((e) => console.log(' -', e));
await browser.close();
