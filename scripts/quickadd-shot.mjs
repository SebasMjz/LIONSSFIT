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

await page.goto(`${BASE}/tienda`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await wait(5000);
await page.evaluate(() => document.querySelector('button[aria-label^="Agregar"]')?.scrollIntoView({ block: 'center' }));
await wait(800);
await page.screenshot({ path: `${OUT}/quickadd-grid.png` });

// estado tras click (check)
await page.evaluate(() => document.querySelector('button[aria-label^="Agregar"]').click());
await wait(400);
await page.screenshot({ path: `${OUT}/quickadd-grid-checked.png` });
console.log('ok');
await browser.close();
