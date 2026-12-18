// Deriva un lockup transparente del logo entregado para usarlo sobre fondos oscuros.
import { decode, px } from './png-analyze.mjs';
import { encode } from './png-utils.mjs';

const source = decode('src/img/logo.png');
let left = source.w;
let right = 0;
let top = source.h;
let bottom = 0;
for (let y = 0; y < source.h; y++) {
  for (let x = 0; x < source.w; x++) {
    const [r, g, b, a] = px(source, x, y);
    if (a > 100 && Math.min(r, g, b) > 175) {
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
}

const pad = 8;
const width = right - left + 1 + pad * 2;
const height = bottom - top + 1 + pad * 2;
const out = Buffer.alloc(width * height * 4);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const sx = x + left - pad;
    const sy = y + top - pad;
    if (sx < 0 || sy < 0 || sx >= source.w || sy >= source.h) continue;
    const [r, g, b, a] = px(source, sx, sy);
    const index = (y * width + x) * 4;
    out[index] = 255;
    out[index + 1] = 255;
    out[index + 2] = 255;
    out[index + 3] = Math.round(a * Math.min(1, Math.max(0, (Math.max(r, g, b) - 30) / 210)));
  }
}

encode('src/img/wordmark.png', width, height, out);
