/**
 * Subida de imágenes del panel: como no hay servidor, la foto se redimensiona
 * y se comprime en el navegador y se guarda como data URL (acepta jpg, png,
 * webp, avif, gif… cualquier formato que el navegador pueda decodificar).
 */

/** Máximo de fotos por producto. */
export const MAX_IMAGES = 6;
/** Ancho máximo de la foto (se recorta manteniendo la proporción). */
const MAX_WIDTH = 1400;
/** Calidad de compresión (0-1). */
const QUALITY = 0.72;

const decode = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`No se pudo leer la imagen "${file.name}".`));
    };
    img.src = url;
  });

/**
 * Convierte un archivo de imagen en un data URL comprimido.
 * Usa WebP cuando el navegador lo soporta y si no cae a JPEG.
 */
export async function fileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error(`"${file.name}" no es una imagen.`);

  const img = await decode(file);
  const scale = Math.min(1, MAX_WIDTH / (img.naturalWidth || MAX_WIDTH));
  const width = Math.max(1, Math.round((img.naturalWidth || MAX_WIDTH) * scale));
  const height = Math.max(1, Math.round((img.naturalHeight || MAX_WIDTH) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Este navegador no permite comprimir imágenes.');
  // fondo blanco por si la imagen trae transparencia (evita fondos negros)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const webp = canvas.toDataURL('image/webp', QUALITY);
  if (webp.startsWith('data:image/webp')) return webp;
  return canvas.toDataURL('image/jpeg', QUALITY);
}

/** "1.2 MB" / "340 KB" — para mostrar el peso antes de guardar. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
