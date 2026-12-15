// Calcula la caja delimitadora (bounding box) de los pixeles visibles de un PNG.
import { decode, px } from './png-analyze.mjs';
import { pathToFileURL } from 'node:url';

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const file of process.argv.slice(2)) {
    const img = decode(file);
    let minX = img.w, minY = img.h, maxX = -1, maxY = -1;
    const rows = [];
    for (let y = 0; y < img.h; y++) {
      let count = 0;
      for (let x = 0; x < img.w; x++) {
        const p = px(img, x, y);
        const a = img.ch === 4 ? p[3] : 255;
        const lum = img.ch >= 3 ? (p[0] + p[1] + p[2]) / 3 : 255;
        const visible = img.ch === 4 ? a > 32 : lum < 200;
        if (visible) {
          count++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
      rows.push(count);
    }
    console.log(`${file}: ${img.w}x${img.h} -> bbox x[${minX}..${maxX}] y[${minY}..${maxY}] (${maxX - minX + 1}x${maxY - minY + 1})`);
    // Perfil de filas: se imprimen bloques consecutivos con contenido
    let start = -1;
    const bands = [];
    rows.forEach((c, i) => {
      if (c > 0 && start < 0) start = i;
      if ((c === 0 || i === rows.length - 1) && start >= 0) { bands.push([start, c === 0 ? i - 1 : i]); start = -1; }
    });
    console.log(`  bandas con contenido: ${bands.map(([a, b]) => `${a}-${b} (${b - a + 1}px)`).join(', ') || 'ninguna'}`);
  }
}
