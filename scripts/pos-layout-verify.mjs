// Comprobación del POS: cobrar siempre visible y sin scroll de página en desktop.
import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
try {
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/admin');
  await page.waitForFunction(() => document.body.innerText.includes('ENTRAR AL PANEL'));
  await page.type('input[type=email]', 'admin@leozma.com');
  await page.type('input[type=password]', 'demo');
  await page.click('button[type=submit]');
  await page.waitForFunction(() => location.pathname === '/panel');
  await page.evaluate(() => [...document.querySelectorAll('nav button')].find((button) => button.textContent.includes('Ventas'))?.click());
  await page.evaluate(() => [...document.querySelectorAll('button')].find((button) => button.textContent.includes('Nueva venta'))?.click());
  await page.waitForFunction(() => document.body.innerText.includes('PUNTO DE VENTA'));
  const logo = await page.$eval('aside img[alt="LEOZMA"]', (img) => ({ src: img.src, loaded: img.complete && img.naturalWidth > 0 }));
  if (!logo.loaded || !logo.src.includes('logonegativo')) throw new Error(`Logo del panel incorrecto: ${JSON.stringify(logo)}`);
  console.log('✓ Logo negativo cargado en el panel blanco');
  const inspect = () => page.evaluate(() => {
    const charge = [...document.querySelectorAll('button')].find((button) => button.textContent.trim().toLowerCase() === 'cobrar');
    const bar = [...document.querySelectorAll('button')].find((button) => button.textContent.includes('Ver ticket · Cobrar'));
    const rect = charge?.getBoundingClientRect();
    return { chargeVisible: Boolean(rect && rect.top >= 0 && rect.bottom <= innerHeight), barVisible: Boolean(bar && bar.getBoundingClientRect().width), pageOverflowX: document.documentElement.scrollWidth > innerWidth, pageOverflowY: document.documentElement.scrollHeight > innerHeight + 2, scrollHeight: document.documentElement.scrollHeight, viewport: innerHeight };
  });
  const desktop = await inspect();
  if (!desktop.chargeVisible || desktop.pageOverflowX || desktop.pageOverflowY) throw new Error(`POS desktop: ${JSON.stringify(desktop)}`);
  const cardDesktop = await page.evaluate(() => {
    const image = document.querySelector('img[alt="Hoodie Apex Oversized"]');
    const card = image?.closest('button');
    return { card: card?.getBoundingClientRect().height, image: image?.getBoundingClientRect().height };
  });
  if (!cardDesktop.card || cardDesktop.card < 198 || cardDesktop.image < 120) throw new Error(`Productos aplastados: ${JSON.stringify(cardDesktop)}`);
  console.log('✓ Desktop: cobrar visible, sin scroll horizontal');

  const mobilePage = await browser.newPage();
  await mobilePage.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await mobilePage.goto('http://localhost:5173/panel');
  await mobilePage.waitForFunction(() => document.body.innerText.includes('RESUMEN'));
  await mobilePage.evaluate(() => {
    document.querySelector('button[aria-label="Menú"]')?.click();
    [...document.querySelectorAll('nav button')].find((button) => button.textContent.includes('Ventas'))?.click();
  });
  await mobilePage.evaluate(() => [...document.querySelectorAll('button')].find((button) => button.textContent.includes('Nueva venta'))?.click());
  await mobilePage.waitForFunction(() => document.body.innerText.includes('PUNTO DE VENTA'));
  const mobile = await mobilePage.evaluate(() => {
    const bar = [...document.querySelectorAll('button')].find((button) => button.textContent.includes('Ver ticket · Cobrar'));
    const image = document.querySelector('img[alt="Hoodie Apex Oversized"]');
    return { barVisible: Boolean(bar && bar.getBoundingClientRect().width), pageOverflowX: document.documentElement.scrollWidth > innerWidth, imageHeight: image?.getBoundingClientRect().height };
  });
  if (!mobile.barVisible || mobile.pageOverflowX || (mobile.imageHeight ?? 0) < 120) throw new Error(`POS móvil: ${JSON.stringify(mobile)}`);
  await mobilePage.evaluate(() => [...document.querySelectorAll('button')].find((button) => button.textContent.includes('Ver ticket · Cobrar'))?.click());
  const ticket = await mobilePage.evaluate(() => {
    const charge = [...document.querySelectorAll('button')].find((button) => button.textContent.trim().toLowerCase() === 'cobrar');
    const rect = charge?.getBoundingClientRect();
    return { chargeVisible: Boolean(rect && rect.top >= 0 && rect.bottom <= innerHeight), top: rect?.top, bottom: rect?.bottom, height: innerHeight };
  });
  if (!ticket.chargeVisible) throw new Error(`POS móvil: botón Cobrar no visible al abrir ticket: ${JSON.stringify(ticket)}`);
  console.log('✓ Móvil: barra inferior y botón Cobrar visibles sin bajar al final');
  await mobilePage.evaluate(() => document.querySelector('button[aria-label="Cerrar ticket"]')?.click());
  await mobilePage.evaluate(() => document.querySelector('button[aria-label="Menú"]')?.click());
  await mobilePage.waitForFunction(() => [...document.querySelectorAll('nav button')].some((button) => button.textContent.includes('Productos')));
  await mobilePage.evaluate(() => [...document.querySelectorAll('nav button')].find((button) => button.textContent.includes('Productos'))?.click());
  await mobilePage.waitForFunction(() => document.body.innerText.includes('NUEVO PRODUCTO'));
  await mobilePage.evaluate(() => [...document.querySelectorAll('button')].find((button) => button.textContent.includes('Nuevo producto'))?.click());
  const form = await mobilePage.evaluate(() => ({
    visible: document.body.innerText.includes('PUBLICAR PRODUCTO') || document.body.innerText.includes('Publicar producto'),
    modal: Boolean(document.querySelector('.fixed.inset-0.z-\\[90\\]')),
    scrollWidth: document.documentElement.scrollWidth,
    width: innerWidth,
  }));
  if (!form.visible || form.modal || form.scrollWidth > form.width) throw new Error(`Formulario móvil: ${JSON.stringify(form)}`);
  console.log('✓ Móvil: formulario de producto en página completa sin modal');
  await mobilePage.close();
} finally {
  await browser.close();
}
