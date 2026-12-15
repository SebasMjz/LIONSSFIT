import puppeteer from 'puppeteer-core';

const BASE = 'http://localhost:5173';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = 'C:/Users/Sebas/AppData/Local/Temp/opencode/leozma-studio-mobile';

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

for (const vp of [
  { name: 'desktop', width: 1440, height: 900, isMobile: false },
  { name: 'mobile', width: 390, height: 844, isMobile: true },
]) {
  const page = await browser.newPage();
  await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1, isMobile: vp.isMobile, hasTouch: vp.isMobile });
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await wait(4500);
  await page.evaluate(() => document.querySelector('#reels')?.scrollIntoView());
  await wait(6000); // deja cargar los iframes de YouTube
  const geo = await page.evaluate(() => {
    const wrap = document.querySelector('#reels .grid > div');
    if (!wrap) return null;
    const iframe = wrap.querySelector('iframe');
    const w = wrap.getBoundingClientRect();
    const f = iframe?.getBoundingClientRect();
    return {
      card: { w: Math.round(w.width), h: Math.round(w.height) },
      iframe: f ? { w: Math.round(f.width), h: Math.round(f.height), left: Math.round(f.left - w.left), top: Math.round(f.top - w.top) } : null,
      transform: iframe ? getComputedStyle(iframe).transform : null,
    };
  });
  console.log(vp.name, JSON.stringify(geo));
  await page.screenshot({ path: `${OUT}/reels-${vp.name}.png` });
  await page.close();
}
await browser.close();
