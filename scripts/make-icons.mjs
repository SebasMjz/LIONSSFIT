// Genera los iconos del sitio (favicon + touch icons) a partir del logo oficial.
// Uso: node scripts/make-icons.mjs
//   - public/favicon-{16,32,48}x{...}.png  -> empaquetados en public/favicon.ico
//   - public/apple-touch-icon.png (180x180)
//   - public/icon-{192,512}.png             -> manifest (full-bleed, zona segura maskable)
import fs from 'node:fs';
import { decode, px } from './png-analyze.mjs';
import { encodePng } from './png-utils.mjs';

const SRC = 'src/img/logo.png';
const OUT = 'public';
const BLACK = [0, 0, 0];
const WHITE = [255, 255, 255];

const img = decode(SRC);

/** Alfa bilineal del logo en coordenadas continuas. */
function alphaAt(x, y) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = x - x0, fy = y - y0;
  const at = (xx, yy) => px(img, Math.min(img.w - 1, Math.max(0, xx)), Math.min(img.h - 1, Math.max(0, yy)))[3] / 255;
  return at(x0, y0) * (1 - fx) * (1 - fy)
    + at(x0 + 1, y0) * fx * (1 - fy)
    + at(x0, y0 + 1) * (1 - fx) * fy
    + at(x0 + 1, y0 + 1) * fx * fy;
}

// 1) Caja del emblema (parte de arriba del lockup: cabeza, sin el texto LEOZMA)
function emblemBox() {
  let gapStart = img.h;
  const rows = [];
  for (let y = 0; y < img.h; y++) {
    let n = 0;
    for (let x = 0; x < img.w; x++) if (px(img, x, y)[3] > 32) n++;
    rows.push(n);
  }
  for (let y = 0; y < img.h; y++) {
    if (rows[y] === 0) { gapStart = y; break; }
  }
  let minX = img.w, maxX = -1, minY = gapStart, maxY = -1;
  for (let y = 0; y < gapStart; y++) {
    for (let x = 0; x < img.w; x++) {
      if (px(img, x, y)[3] > 32) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

const crop = emblemBox();

/**
 * Renderiza un icono de `size` px.
 * @param {number} size      lado del icono
 * @param {number} pad       margen alrededor del emblema (0..0.5)
 * @param {number} radius    radio de esquina en fraccion del lado (0 = cuadrado)
 * @param {number} ss        factor de super-muestreo (antialiasing)
 */
function render(size, pad, radius, ss) {
  const R = size * ss;
  const out = Buffer.alloc(R * R * 4);
  const boxW = R * (1 - 2 * pad);
  const boxH = R * (1 - 2 * pad);
  const scale = Math.min(boxW / crop.w, boxH / crop.h);
  const dw = crop.w * scale, dh = crop.h * scale;
  const ox = (R - dw) / 2, oy = (R - dh) / 2;
  const rr = radius * R;
  const half = R / 2;

  for (let y = 0; y < R; y++) {
    for (let x = 0; x < R; x++) {
      // cobertura de la esquina redondeada (antialias de 1px en espacio de render)
      let tile = 1;
      if (rr > 0) {
        const px2 = Math.abs(x + 0.5 - half) - (half - rr);
        const py = Math.abs(y + 0.5 - half) - (half - rr);
        const d = Math.hypot(Math.max(px2, 0), Math.max(py, 0)) + Math.min(Math.max(px2, py), 0) - rr;
        tile = Math.min(1, Math.max(0, 0.5 - d));
      }
      // emblema
      let a = 0;
      if (x >= ox && x < ox + dw && y >= oy && y < oy + dh) {
        const sx = crop.x + ((x - ox) / dw) * crop.w;
        const sy = crop.y + ((y - oy) / dh) * crop.h;
        a = alphaAt(Math.min(img.w - 1, Math.max(0, sx - 0.5)), Math.min(img.h - 1, Math.max(0, sy - 0.5)));
      }
      const alpha = a * tile;
      const o = (y * R + x) * 4;
      out[o] = Math.round(WHITE[0] * alpha + BLACK[0] * (1 - alpha));
      out[o + 1] = Math.round(WHITE[1] * alpha + BLACK[1] * (1 - alpha));
      out[o + 2] = Math.round(WHITE[2] * alpha + BLACK[2] * (1 - alpha));
      out[o + 3] = Math.round(255 * tile);
    }
  }

  // reduccion por promedio (box filter)
  const final = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, al = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const i = (((y * ss + sy) * R) + x * ss + sx) * 4;
          const w = out[i + 3] / 255;
          r += out[i] * w; g += out[i + 1] * w; b += out[i + 2] * w; al += out[i + 3];
        }
      }
      const n = ss * ss, aw = al / n / 255 || 1;
      const o = (y * size + x) * 4;
      final[o] = Math.min(255, Math.round(r / n / aw));
      final[o + 1] = Math.min(255, Math.round(g / n / aw));
      final[o + 2] = Math.min(255, Math.round(b / n / aw));
      final[o + 3] = Math.round(al / n);
    }
  }
  return final;
}

/** Empaqueta varios PNG en un unico .ico (entradas PNG, soportado por todos los navegadores). */
function writeIco(file, pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + pngs.length * 16;
  for (const { size, data } of pngs) {
    const e = Buffer.alloc(16);
    e[0] = size >= 256 ? 0 : size;
    e[1] = size >= 256 ? 0 : size;
    e[2] = 0; e[3] = 0;
    e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    entries.push(e);
    offset += data.length;
  }
  fs.writeFileSync(file, Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]));
}

fs.mkdirSync(OUT, { recursive: true });

const faviconSizes = [16, 32, 48];
const faviconPngs = faviconSizes.map((size) => {
  const data = encodePng(size, size, render(size, 0.16, 0.22, Math.max(4, Math.round(512 / size))));
  fs.writeFileSync(`${OUT}/favicon-${size}x${size}.png`, data);
  return { size, data };
});
writeIco(`${OUT}/favicon.ico`, faviconPngs);

const apple = render(180, 0.16, 0, 4);
fs.writeFileSync(`${OUT}/apple-touch-icon.png`, encodePng(180, 180, apple));

for (const size of [192, 512]) {
  const ss = size <= 192 ? 4 : 2;
  fs.writeFileSync(`${OUT}/icon-${size}.png`, encodePng(size, size, render(size, 0.17, 0, ss)));
}

console.log(`emblema recortado: x=${crop.x} y=${crop.y} ${crop.w}x${crop.h} (logo ${img.w}x${img.h})`);
console.log(`iconos escritos en ${OUT}/: favicon.ico, favicon-{16,32,48}.png, apple-touch-icon.png, icon-{192,512}.png`);
