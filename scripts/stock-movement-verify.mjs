import puppeteer from 'puppeteer-core';

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
});
const page = await browser.newPage();
page.on('pageerror', (error) => console.error('Page error:', error));
const click = async (text, selector = 'button') => {
  const clicked = await page.evaluate(({ text, selector }) => {
    const element = [...document.querySelectorAll(selector)].find((node) => node.textContent.trim() === text || (selector === 'nav button' && node.textContent.includes(text)));
    element?.click();
    return Boolean(element);
  }, { text, selector });
  if (!clicked) throw new Error(`No encontré ${text}`);
};
try {
  await page.goto(`${process.env.TEST_BASE ?? 'http://127.0.0.1:5173'}/admin`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('input[type=email]');
  await page.type('input[type=email]', 'admin@leozma.com');
  await page.type('input[type=password]', 'leozma2026');
  await click('Ingresar', 'button[type=submit]');
  await page.waitForFunction(() => location.pathname === '/panel');
  await click('Movimientos de stock', 'nav button');
  await click('Registrar movimiento');
  await click('Entrada');
  await click('Siguiente: elegir prendas');
  await page.waitForSelector('input[type=checkbox]');
  await page.click('input[type=checkbox]');
  await click('Ir a cantidades y precios');
  await page.waitForFunction(() => document.body.innerText.includes('Paso 3 de 3'));
  if (!(await page.$eval('button[form="stock-movement-form"]', (button) => button.disabled))) {
    throw new Error('El movimiento se puede guardar sin confirmar el tercer paso');
  }
  const inputs = await page.$$('[id=stock-movement-form] input[type=number]');
  if (inputs.length !== 3) throw new Error(`El paso 3 muestra ${inputs.length} campos numéricos en vez de 3`);
  console.log('Paso 3 visible:', await page.$eval('[id=stock-movement-form]', (form) => form.innerText));
  for (const [index, value] of ['3', '25', '80'].entries()) {
    await inputs[index].click({ clickCount: 3 });
    await inputs[index].type(value);
  }
  await page.click('#stock-movement-form input[type=checkbox]');
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('leozma:catalog:v1')).stockMovements.length);
  await click('Guardar movimiento');
  await page.waitForFunction((count) => JSON.parse(localStorage.getItem('leozma:catalog:v1')).stockMovements.length > count, {}, before);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('leozma:catalog:v1')).stockMovements.at(-1));
  if (saved.lines[0].qty !== 3 || saved.lines[0].cost !== 25 || saved.lines[0].salePrice !== 80) {
    throw new Error(`Se guardaron datos incorrectos: ${JSON.stringify(saved.lines)}`);
  }
  console.log('Entrada guardada correctamente:', saved.lines);
  await page.setViewport({ width: 375, height: 667 });
  await click('Registrar movimiento');
  await click('Entrada');
  await click('Siguiente: elegir prendas');
  await page.click('input[type=checkbox]');
  await click('Ir a cantidades y precios');
  await page.waitForSelector('[aria-label^="Precio público"]');
  const modalTop = await page.$eval('[role="dialog"]', (modal) => modal.getBoundingClientRect().top);
  if (modalTop > 90) throw new Error(`El modal comienza demasiado abajo en móvil: ${modalTop}px`);
  const visible = await page.$eval('[aria-label^="Precio público"]', (input) => {
    input.scrollIntoView();
    const rect = input.getBoundingClientRect();
    return rect.top >= 0 && rect.bottom <= window.innerHeight;
  });
  if (!visible) throw new Error('El campo de precio público no es accesible en móvil');
  console.log('Paso 3 accesible en móvil');
  await page.evaluate((movement) => {
    const key = 'leozma:catalog:v1';
    const catalog = JSON.parse(localStorage.getItem(key));
    catalog.stockMovements.push(...Array.from({ length: 20 }, (_, index) =>
      ({ ...movement, id: `prueba-pagina-${index}`, date: new Date(Date.now() + index * 1000).toISOString() })));
    localStorage.setItem(key, JSON.stringify(catalog));
  }, saved);
  await page.setViewport({ width: 1440, height: 900 });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => [...document.querySelectorAll('nav button')].some((button) => button.textContent.includes('Movimientos de stock')));
  await click('Movimientos de stock', 'nav button');
  await page.waitForFunction(() => document.body.innerText.includes('Página 1 de 2'));
  await click('Siguiente', 'nav[aria-label="Paginación de movimientos de stock"] button');
  await page.waitForFunction(() => document.body.innerText.includes('Página 2 de 2'));
  console.log('Paginación de movimientos verificada');
  await click('Drops', 'nav button');
  await page.setViewport({ width: 375, height: 667 });
  await page.waitForSelector('summary[aria-label^="Opciones de "]');
  await page.$eval('summary[aria-label^="Opciones de "]', (summary) => summary.click());
  await page.waitForSelector('details[open]');
  const menuVisible = await page.$eval('details[open]', (details) => details.innerText.includes('Editar') && details.innerText.includes('Eliminar'));
  if (!menuVisible) throw new Error('El menú de tres puntos no muestra las acciones del drop');
  console.log('Acciones de drops accesibles en móvil');
} finally {
  await browser.close();
}
