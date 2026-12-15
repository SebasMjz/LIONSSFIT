// Analiza un PNG sin dependencias: IHDR, alfa y muestreo de pixeles.
import fs from 'node:fs';
import zlib from 'node:zlib';

function paeth(a, b, c) {
  const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

export function decode(file) {
  const buf = fs.readFileSync(file);
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('no es PNG');
  let off = 8, w, h, bitDepth, colorType, interlace;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0); h = data.readUInt32BE(4);
      bitDepth = data[8]; colorType = data[9]; interlace = data[12];
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  if (bitDepth !== 8 || interlace !== 0) throw new Error(`bitDepth=${bitDepth} interlace=${interlace}`);
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType];
  if (colorType === 3) throw new Error('paleta no soportada');
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * ch;
  const out = Buffer.alloc(h * stride);
  let pos = 0;
  for (let y = 0; y < h; y++) {
    const filter = raw[pos++];
    const line = raw.subarray(pos, pos + stride); pos += stride;
    const cur = out.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? cur[x - ch] : 0;
      const b = prev ? prev[x] : 0;
      const c = prev && x >= ch ? prev[x - ch] : 0;
      let v = line[x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) v += paeth(a, b, c);
      cur[x] = v & 0xff;
    }
  }
  return { w, h, colorType, ch, data: out };
}

export function px(img, x, y) {
  const i = (y * img.w + x) * img.ch;
  return Array.from(img.data.subarray(i, i + img.ch));
}

import { pathToFileURL } from 'node:url';

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const file of process.argv.slice(2)) {
    const img = decode(file);
    const corners = [[0, 0], [img.w - 1, 0], [0, img.h - 1], [img.w - 1, img.h - 1], [img.w >> 1, img.h >> 1]]
      .map(([x, y]) => `${x},${y}=${px(img, x, y).join(',')}`).join('  ');
    let transparent = 0, opaque = 0;
    if (img.ch === 4) {
      for (let i = 3; i < img.data.length; i += 4) {
        if (img.data[i] < 16) transparent++; else if (img.data[i] > 240) opaque++;
      }
    }
    console.log(`${file}: ${img.w}x${img.h} colorType=${img.colorType} canales=${img.ch}`);
    console.log(`  esquinas/centro -> ${corners}`);
    if (img.ch === 4) {
      const total = img.w * img.h;
      console.log(`  alfa: ${(transparent / total * 100).toFixed(1)}% transparente, ${(opaque / total * 100).toFixed(1)}% opaco`);
    }
  }
}
