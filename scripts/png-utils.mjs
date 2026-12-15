// Compone un PNG RGBA sobre un fondo de color y guarda el resultado (para previsualizar logos blancos).
import fs from 'node:fs';
import zlib from 'node:zlib';
import { decode, px } from './png-analyze.mjs';

function paeth(a, b, c) {
  const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

export function encodePng(w, h, rgba) {
  const stride = w * 4;
  const raw = Buffer.alloc(h * (stride + 1));
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body) >>> 0, 0);
    return Buffer.concat([len, body, crc]);
  };
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

export function encode(file, w, h, rgba) {
  fs.writeFileSync(file, encodePng(w, h, rgba));
}

let tbl = null;
function crc32(buf) {
  if (!tbl) {
    tbl = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      tbl[n] = c;
    }
  }
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = tbl[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return c ^ -1;
}

/** Escala el origen a dstW x dstH con vecino mas cercano y lo compone sobre bg [r,g,b]. */
export function composite(srcFile, dstW, dstH, bg) {
  const img = decode(srcFile);
  const out = Buffer.alloc(dstW * dstH * 4);
  const sx = img.w / dstW, sy = img.h / dstH;
  for (let y = 0; y < dstH; y++) {
    for (let x = 0; x < dstW; x++) {
      const [r, g, b, a] = px(img, Math.min(img.w - 1, Math.floor(x * sx)), Math.min(img.h - 1, Math.floor(y * sy)));
      const t = a / 255;
      const o = (y * dstW + x) * 4;
      out[o] = Math.round(r * t + bg[0] * (1 - t));
      out[o + 1] = Math.round(g * t + bg[1] * (1 - t));
      out[o + 2] = Math.round(b * t + bg[2] * (1 - t));
      out[o + 3] = 255;
    }
  }
  return { out, img };
}

import { pathToFileURL } from 'node:url';

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [src, dst, w, h, ...rest] = process.argv.slice(2);
  const bg = (rest[0] ?? '255,255,255').split(',').map(Number);
  const { out } = composite(src, Number(w), Number(h), bg);
  encode(dst, Number(w), Number(h), out);
  console.log(`ok -> ${dst} (${w}x${h}, fondo ${bg.join(',')})`);
}
