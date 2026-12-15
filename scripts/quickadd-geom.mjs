import puppeteer from 'puppeteer-core';

const BASE = 'http://localhost:5173';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto(`${BASE}/tienda`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await new Promise((r) => setTimeout(r, 5000));

const info = await page.evaluate(() => {
  const cards = [...document.querySelectorAll('button[aria-label^="Agregar"]')].slice(0, 3);
  return cards.map((btn) => {
    const wrap = btn.parentElement;
    const cardBtn = wrap.querySelector('button:not([aria-label])');
    const h3 = cardBtn.querySelector('h3');
    const price = cardBtn.querySelector('p');
    const wr = wrap.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    const hr = h3.getBoundingClientRect();
    const pr = price.getBoundingClientRect();
    return {
      wrapW: Math.round(wr.width),
      cardBtnW: Math.round(cardBtn.getBoundingClientRect().width),
      h3: { client: h3.clientWidth, scroll: h3.scrollWidth, right: Math.round(hr.right) },
      priceRight: Math.round(pr.right),
      btnLeft: Math.round(br.left),
      nameOverlapsBtn: hr.right > br.left && hr.bottom > br.top && hr.top < br.bottom,
      priceOverlapsBtn: pr.right > br.left && pr.bottom > br.top && pr.top < br.bottom,
      btnInsideWrap: br.left >= wr.left && br.right <= wr.right && br.bottom <= wr.bottom,
    };
  });
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
