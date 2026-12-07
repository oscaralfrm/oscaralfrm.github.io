/**
 * Genera los favicons a partir del logo (src/assets/brand/logo.png).
 * Uso: node scripts/generate-favicons.mjs
 * Recorta el margen transparente para que el ícono ocupe todo el cuadro.
 */
import sharp from 'sharp';

const src = new URL('../src/assets/brand/logo.png', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const out = (name) => new URL(`../public/${name}`, import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');

const trimmed = await sharp(src).trim().toBuffer();
const transparent = { r: 0, g: 0, b: 0, alpha: 0 };

const icon = (size, pad = 0, background = transparent) =>
  sharp(trimmed)
    .resize(size - pad * 2, size - pad * 2, { fit: 'contain', background: transparent })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background })
    .png({ compressionLevel: 9 });

await icon(32, 1).toFile(out('favicon-32.png'));
// iOS no respeta la transparencia: fondo crema y más margen.
await icon(180, 18, { r: 246, g: 248, b: 241, alpha: 1 }).toFile(out('apple-touch-icon.png'));
console.log('favicons generados');
