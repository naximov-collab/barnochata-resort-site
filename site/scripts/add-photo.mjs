/**
 * Add one new photo to src/generated/images.json without touching existing
 * entries (images.mjs refuses to regenerate once the manifest exists).
 * Same crops, caps and encoder settings as scripts/images.mjs.
 *   node scripts/add-photo.mjs <id> <master path>
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/i');
const manifestPath = path.join(root, 'src/generated/images.json');
const [id, master] = process.argv.slice(2);
if (!id || !master) throw new Error('usage: add-photo.mjs <id> <master>');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
if (manifest[id]) { console.log(id, 'already in images.json, left untouched'); process.exit(0); }
const file = path.resolve(root, master);

function hashed(base, ext, buffer) {
  const h = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 8);
  const filename = `${base}.${h}.${ext}`;
  const abs = path.join(outDir, filename);
  if (fs.existsSync(abs)) throw new Error(`Refusing to overwrite ${filename}`);
  fs.writeFileSync(abs, buffer);
  return { src: `/i/${filename}`, bytes: buffer.length };
}
async function crop(width, height) {
  const meta = await sharp(file).metadata();
  if (meta.width < width) throw new Error('master narrower than ' + width);
  return sharp(file).rotate().resize(width, height, { fit: 'cover', position: 'attention' });
}
async function encode(pipeline, base, cap) {
  let avif; let quality = 38;
  do { avif = await pipeline.clone().avif({ quality, effort: 6 }).toBuffer(); quality -= 4; } while (avif.length > cap && quality >= 18);
  const webp = await pipeline.clone().webp({ quality: Math.max(48, quality + 20) }).toBuffer();
  const m = await sharp(avif).metadata();
  const w = hashed(base, 'webp', webp); const a = hashed(base, 'avif', avif);
  return { avif: a.src, webp: w.src, w: m.width, h: m.height, avifBytes: a.bytes, webpBytes: w.bytes };
}
async function webpUnder(pipeline, base, cap, start = 58) {
  let quality = start; let buffer;
  do { buffer = await pipeline.clone().webp({ quality }).toBuffer(); quality -= 6; } while (buffer.length > cap && quality >= 30);
  const m = await sharp(buffer).metadata();
  const s = hashed(base, 'webp', buffer);
  return { src: s.src, w: m.width, h: m.height, bytes: s.bytes };
}
const thumb = await webpUnder(await crop(200, 150), `${id}-t`, 12000);
const card = await webpUnder(await crop(480, 360), `${id}-c`, 28000, 54);
const small = await encode(await crop(800, 500), `${id}-s`, 52000);
const large = await encode(await crop(1100, 688), `${id}-d`, 72000);
manifest[id] = {
  thumb: { src: thumb.src, w: thumb.w, h: thumb.h },
  card: { src: card.src, w: card.w, h: card.h },
  hero: { avif: small.avif, webp: small.webp, avifLarge: large.avif, webpLarge: large.webp, w: small.w, h: small.h, largeW: large.w, largeH: large.h },
};
fs.writeFileSync(manifestPath, JSON.stringify(manifest));
console.log(id, 'hero avif', small.avifBytes, large.avifBytes, 'card', card.bytes, 'thumb', thumb.bytes);
