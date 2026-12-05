import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const masters = path.resolve(root, '../03-redesign/masters');
const outDir = path.join(root, 'public/i');
const ogPath = path.join(root, 'public/og.jpg');

const photos = [
  { id: 'pool', file: 'resort-near-dhaka-outdoor-pool-lush-greenery-bangladesh.webp', portrait: true },
  { id: 'forest', file: 'forest-lush-resort-pool-dhaka-bangladesh.webp' },
  { id: 'banyan', file: 'ancient-banyan-tree-scenic-resort-grounds-dhaka-bangladesh.webp' },
  { id: 'play', file: 'Colorful_Kids_Playground_in_a_Lush_Garden_Setting_at_Barnochata.webp' },
  { id: 'restaurant', file: 'IMG_5667_result.jpg' },
  { id: 'library', file: 'IMG_0027_result.jpg' },
  { id: 'akash', file: 'IMG_5598_result.webp' },
  { id: 'shornali', file: 'shornali-private-cottage-346525.jpg' },
  { id: 'shymoli', file: 'shymoli-dipali-pool-cottage-suites-303282.jpg' },
  { id: 'banalota', file: 'banalota-sheen-and-shondha-matoti-cottage-suites-534416.jpg' },
  { id: 'nilanjona', file: 'nilanjona-and-noyontara-cottage-suites-669348.jpg' },
  { id: 'sreenagor', file: 'sreenagor-kothir-cottage-suites-177572.jpg' },
  { id: 'mitali', file: 'mitali-rooms-678833.jpg' },
];

const logos = [
  { id: 'pran', file: 'PRAN_RFL_result.jpg' },
  { id: 'unilever', file: 'Uniliver_bd_result.jpg' },
  { id: 'prime', file: 'prime-bank_ltd_result.jpg' },
];

const manifestPath = path.join(root, 'src/generated/images.json');
if (fs.existsSync(manifestPath)) {
  const existing = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const missing = [];
  const visit = (value) => {
    if (typeof value === 'string' && value.startsWith('/i/')) {
      if (!fs.existsSync(path.join(root, 'public', value))) missing.push(value);
    } else if (value && typeof value === 'object') {
      for (const item of Object.values(value)) visit(item);
    }
  };
  visit(existing);
  if (missing.length) {
    console.error('images.json points at missing files. Not regenerating, because that would replace the phone-sized files.');
    for (const item of missing) console.error(' ', item);
    process.exit(1);
  }
  console.log('phone-sized images left untouched');
  process.exit(0);
}

fs.mkdirSync(outDir, { recursive: true });
for (const name of fs.readdirSync(outDir)) {
  const abs = path.join(outDir, name);
  if (fs.statSync(abs).isFile()) fs.unlinkSync(abs);
}

function hashed(base, ext, buffer) {
  const id = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 8);
  const filename = `${base}.${id}.${ext}`;
  fs.writeFileSync(path.join(outDir, filename), buffer);
  return { src: `/i/${filename}`, bytes: buffer.length };
}

async function encode(pipeline, base, cap) {
  let avif;
  let quality = 38;
  do {
    avif = await pipeline.clone().avif({ quality, effort: 6 }).toBuffer();
    quality -= 4;
  } while (avif.length > cap && quality >= 18);
  const webp = await pipeline.clone().webp({ quality: Math.max(48, quality + 20) }).toBuffer();
  const avifMeta = await sharp(avif).metadata();
  const webpFile = hashed(`${base}`, 'webp', webp);
  const avifFile = hashed(`${base}`, 'avif', avif);
  return {
    avif: avifFile.src,
    webp: webpFile.src,
    w: avifMeta.width,
    h: avifMeta.height,
    avifBytes: avifFile.bytes,
    webpBytes: webpFile.bytes,
  };
}

async function webpUnder(pipeline, base, cap, start = 58) {
  let quality = start;
  let buffer;
  do {
    buffer = await pipeline.clone().webp({ quality }).toBuffer();
    quality -= 6;
  } while (buffer.length > cap && quality >= 30);
  const meta = await sharp(buffer).metadata();
  const saved = hashed(base, 'webp', buffer);
  return { src: saved.src, w: meta.width, h: meta.height, bytes: saved.bytes };
}

async function crop(file, width, height) {
  const meta = await sharp(file).metadata();
  const ratio = width / height;
  let w = width;
  let h = height;
  if ((meta.width || width) < width) {
    w = meta.width;
    h = Math.max(1, Math.round(w / ratio));
    if (meta.height && h > meta.height) {
      h = meta.height;
      w = Math.max(1, Math.round(h * ratio));
    }
  }
  return sharp(file).rotate().resize(w, h, { fit: 'cover', position: 'attention' });
}

const manifest = {};

for (const item of photos) {
  const file = path.join(masters, item.file);
  if (!fs.existsSync(file)) throw new Error(`Missing master ${file}`);
  const thumb = await webpUnder(await crop(file, 200, 150), `${item.id}-t`, 12000);
  const card = await webpUnder(await crop(file, 480, 360), `${item.id}-c`, 28000, 54);
  const small = await encode(await crop(file, 800, 500), `${item.id}-s`, 52000);
  const large = await encode(await crop(file, 1100, 688), `${item.id}-d`, 72000);

  const entry = {
    thumb: { src: thumb.src, w: thumb.w, h: thumb.h },
    card: { src: card.src, w: card.w, h: card.h },
    hero: {
      avif: small.avif,
      webp: small.webp,
      avifLarge: large.avif,
      webpLarge: large.webp,
      w: small.w,
      h: small.h,
      largeW: large.w,
      largeH: large.h,
    },
  };

  if (item.portrait) {
    const portrait = await encode(await crop(file, 600, 750), `${item.id}-m`, 40000);
    entry.portrait = { avif: portrait.avif, webp: portrait.webp, w: portrait.w, h: portrait.h };
    console.log(item.id, 'portrait avif', portrait.avifBytes, 'desktop avif', large.avifBytes);
  } else {
    console.log(item.id, 'hero avif', small.avifBytes, large.avifBytes, 'card', card.bytes);
  }
  manifest[item.id] = entry;
}

for (const logo of logos) {
  const file = path.join(masters, logo.file);
  const buffer = await sharp(file).rotate().resize({ height: 80, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  const meta = await sharp(buffer).metadata();
  const saved = hashed(logo.id, 'webp', buffer);
  manifest[logo.id] = {
    thumb: { src: saved.src, w: meta.width, h: meta.height },
    card: { src: saved.src, w: meta.width, h: meta.height },
    hero: {
      avif: saved.src,
      webp: saved.src,
      avifLarge: saved.src,
      webpLarge: saved.src,
      w: meta.width,
      h: meta.height,
      largeW: meta.width,
      largeH: meta.height,
    },
  };
  console.log(logo.id, saved.bytes, meta.width, meta.height);
}

const og = await (await crop(path.join(masters, photos[0].file), 1200, 630)).jpeg({ quality: 70, mozjpeg: true }).toBuffer();
fs.writeFileSync(ogPath, og);
console.log('og', og.length);

const genDir = path.join(root, 'src/generated');
fs.mkdirSync(genDir, { recursive: true });
fs.writeFileSync(path.join(genDir, 'images.json'), JSON.stringify(manifest));

// public/_headers is written by scripts/csp.mjs on every build.
console.log('wrote', Object.keys(manifest).length, 'images');
