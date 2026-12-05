// Per-page Open Graph images (1200x630, or smaller when the source is smaller: never upscaled).
// Cropped from the hero masters in masters/desktop, or from the largest hero file in public/i.
// Writes public/og/<id>.<hash>.jpg and src/generated/og.json. Run: node scripts/og.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/og');
const jsonPath = path.join(root, 'src/generated/og.json');
const sources = {
  forest: 'masters/desktop/forest-hero-3200w.jpg',
  lawn: 'masters/desktop/lawn-hero-2048w.jpg',
  banyan: 'masters/desktop/banyan-hero-1536w.jpg',
  library: 'masters/desktop/library-hero.jpg',
  shornali: 'masters/desktop/shornali-hero-2720w.jpg',
  shymoli: 'masters/desktop/shymoli-hero.jpg',
  banalota: 'masters/desktop/banalota-hero.jpg',
  nilanjona: 'masters/desktop/nilanjona-hero.jpg',
  sreenagor: 'masters/desktop/sreenagor-hero-1536w.jpg',
  mitali: 'masters/desktop/mitali-hero-1536w.jpg',
  restaurant: /^restaurant-d\.[0-9a-f]+\.webp$/,
  akash: /^akash-d\.[0-9a-f]+\.webp$/,
};
const RATIO = 1200 / 630;
fs.mkdirSync(outDir, { recursive: true });
const out = {};
for (const [id, src] of Object.entries(sources)) {
  const file = typeof src === 'string'
    ? path.join(root, src)
    : path.join(root, 'public/i', fs.readdirSync(path.join(root, 'public/i')).find((name) => src.test(name)));
  const meta = await sharp(file).metadata();
  const w = Math.min(1200, meta.width, Math.floor(meta.height * RATIO));
  const h = Math.round(w / RATIO);
  const buf = await sharp(file)
    .resize(w, h, { fit: 'cover', position: 'centre', withoutEnlargement: true })
    .jpeg({ quality: 62, mozjpeg: true, progressive: true })
    .toBuffer();
  const hash = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
  const name = `${id}.${hash}.jpg`;
  for (const old of fs.readdirSync(outDir)) if (old.startsWith(`${id}.`) && old !== name) fs.rmSync(path.join(outDir, old));
  fs.writeFileSync(path.join(outDir, name), buf);
  out[id] = { src: `/og/${name}`, w, h, bytes: buf.length, from: path.relative(root, file) };
  console.log(id, `${w}x${h}`, `${Math.round(buf.length / 1024)}KB`, path.relative(root, file));
}
fs.writeFileSync(jsonPath, JSON.stringify(out, null, 1) + '\n');
