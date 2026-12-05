/**
 * Larger derivatives for barnochata.com.
 *
 * Phones keep the files already on the site (-t, -c, -s, -m, the 400px room
 * photos, gallery 400/800/1200). This script never overwrites those. It only
 * adds new files and records them in src/generated/desktop.json.
 *
 * Heroes: widths above mobileMax are desktop-only. Hero.astro emits them
 * inside <source media="(min-width: 1200px)">, next to the existing -d file.
 * It does not preload them.
 *
 * Grounds photos that have no small file yet get a full ladder. Widths at or
 * below mobileMax are what phones may download. Larger widths are desktop-only.
 *
 * Room galleries and gallery extras use the same hook. The supplied encodes
 * (already AVIF + WebP, never a replacement for the 400px room files or the
 * gallery 400/800 files) are listed in masters/desktop/supplied.json and
 * copied under public/i/r/<id>-l|xl and public/i/gallery/<id>-xl. This script
 * does not re-encode them. Stay and gallery pages read desktop.json and serve
 * widths above mobileMax only at min-width 1200px. Do not set a width above
 * the file's own pixel width — this script refuses to upscale.
 *
 * A later camera original can still be added as a job, with the same id as the
 * gallery yaml. Widths above mobileMax stay desktop-only:
 *
 *   { group: 'room', id: 'b02', file: 'room/b02.jpg', widths: [1600, 2400], mobileMax: 400 },
 *
 * Encode: AVIF quality 58, effort 6, chroma 4:4:4. WebP quality 80, effort 6,
 * smart subsampling. No JPEG XL.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const masterDir = path.join(root, 'masters/desktop');
const outDir = path.join(root, 'public/i');
const manifestPath = path.join(root, 'src/generated/desktop.json');

const ENCODE = {
  avifQuality: 58,
  avifEffort: 6,
  chroma: '4:4:4',
  webpQuality: 80,
  webpEffort: 6,
  smartSubsample: true,
};

const JOBS = [
  { group: 'hero', id: 'pool', file: 'pool-hero.jpg', widths: [1600, 2200, 3200], mobileMax: 0 },
  { group: 'hero', id: 'shymoli', file: 'shymoli-hero.jpg', widths: [1600, 2200, 3021], mobileMax: 0 },
  { group: 'hero', id: 'banalota', file: 'banalota-hero.jpg', widths: [1600, 2048], mobileMax: 0 },
  { group: 'hero', id: 'nilanjona', file: 'nilanjona-hero.jpg', widths: [1600, 2048], mobileMax: 0 },
  { group: 'hero', id: 'library', file: 'library-hero.jpg', widths: [1600, 2048], mobileMax: 0 },
  { group: 'hero', id: 'forest', file: 'forest-hero-3200w.jpg', widths: [1600, 2200, 3200], mobileMax: 0 },
  { group: 'hero', id: 'banyan', file: 'banyan-hero-1536w.jpg', widths: [1536], mobileMax: 0 },
  { group: 'hero', id: 'play', file: 'play-hero-1837w.jpg', widths: [1600, 1837], mobileMax: 0 },
  { group: 'hero', id: 'lawn', file: 'lawn-hero-2048w.jpg', widths: [1600, 2048], mobileMax: 0 },
  { group: 'hero', id: 'shornali', file: 'shornali-hero-2720w.jpg', widths: [1600, 2200, 2720], mobileMax: 0 },
  { group: 'hero', id: 'sreenagor', file: 'sreenagor-hero-1536w.jpg', widths: [1536], mobileMax: 0 },
  { group: 'hero', id: 'mitali', file: 'mitali-hero-1536w.jpg', widths: [1536], mobileMax: 0 },
  { group: 'grounds', id: 'lilies', file: 'lilies.jpg', widths: [400, 800, 1200, 1600, 2048], mobileMax: 800 },
  { group: 'grounds', id: 'paddy', file: 'paddy.jpg', widths: [400, 800, 1200, 1600, 2048], mobileMax: 800 },
  { group: 'grounds', id: 'boutique', file: 'boutique.jpg', widths: [400, 800, 1200, 1536], mobileMax: 800 },
];

const protectedPath = [
  /\/i\/[^/]+-[tcsm]\.[0-9a-f]{8}\.(avif|webp)$/,
  /\/i\/[^/]+-d\.[0-9a-f]{8}\.(avif|webp)$/,
  /\/i\/r\/[a-z]\d{2}\.(avif|webp)$/,
  /\/i\/gallery\/extra-\d+-(400|800|1200)\.(avif|webp)$/,
  /\/i\/h\.webp$/,
];

sharp.cache(false);
sharp.concurrency(1);

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function planWidths(native, requested) {
  const widths = [];
  for (const width of requested) {
    if (!Number.isInteger(width) || width < 1) throw new Error(`Bad width ${width}`);
    widths.push(Math.min(width, native));
  }
  const unique = [...new Set(widths)].sort((a, b) => a - b);
  if (unique.some((width) => width > native)) throw new Error(`Upscale planned past ${native}`);
  return unique;
}

function snapshot(dir) {
  const found = new Map();
  const walk = (current) => {
    for (const name of fs.readdirSync(current)) {
      const abs = path.join(current, name);
      const stat = fs.statSync(abs);
      if (stat.isDirectory()) walk(abs);
      else found.set(abs, `${stat.size}:${stat.mtimeMs}`);
    }
  };
  walk(dir);
  return found;
}

function publicPath(group, id, width, ext, buffer) {
  const hash = sha256(buffer).slice(0, 8);
  const base = group === 'room'
    ? `r/${id}-${width}.${hash}.${ext}`
    : group === 'gallery'
      ? `gallery/${id}-${width}.${hash}.${ext}`
      : `${id}-${width}.${hash}.${ext}`;
  const rel = `/i/${base}`;
  if (protectedPath.some((pattern) => pattern.test(rel))) {
    throw new Error(`Refusing to write a phone-sized path ${rel}`);
  }
  return { rel, abs: path.join(outDir, base) };
}

async function encodeWidth(file, nativeW, nativeH, width) {
  if (width > nativeW) throw new Error(`Refusing to upscale ${file} to ${width}`);
  let pipeline = sharp(file).rotate();
  if (width < nativeW) pipeline = pipeline.resize({ width, withoutEnlargement: true });
  const avif = await pipeline.clone().avif({
    quality: ENCODE.avifQuality,
    effort: ENCODE.avifEffort,
    chromaSubsampling: '4:4:4',
  }).toBuffer();
  const webp = await pipeline.clone().webp({
    quality: ENCODE.webpQuality,
    effort: ENCODE.webpEffort,
    smartSubsample: ENCODE.smartSubsample,
  }).toBuffer();
  const avifMeta = await sharp(avif).metadata();
  const webpMeta = await sharp(webp).metadata();
  if (avifMeta.width !== webpMeta.width || avifMeta.height !== webpMeta.height) {
    throw new Error(`AVIF/WebP size mismatch at ${width}`);
  }
  if (avifMeta.width > nativeW || avifMeta.height > nativeH) {
    throw new Error(`Output ${avifMeta.width}x${avifMeta.height} exceeds master ${nativeW}x${nativeH}`);
  }
  if (width < nativeW && avifMeta.width > width) {
    throw new Error(`Output width ${avifMeta.width} exceeds requested ${width}`);
  }
  if (avifMeta.chromaSubsampling && avifMeta.chromaSubsampling !== '4:4:4') {
    throw new Error(`AVIF chroma ${avifMeta.chromaSubsampling}, expected 4:4:4`);
  }
  return { avif, webp, w: avifMeta.width, h: avifMeta.height, chroma: avifMeta.chromaSubsampling || '4:4:4' };
}

const before = snapshot(outDir);
const previous = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
const manifest = {
  encode: ENCODE,
  breakpoint: 1200,
  note: 'Widths above mobileMax are desktop-only (min-width: 1200px). Phone files already on the site are not replaced.',
  hero: {},
  grounds: {},
  room: {},
  gallery: {},
};

for (const job of JOBS) {
  const file = path.join(masterDir, job.file);
  if (!fs.existsSync(file)) throw new Error(`Missing master ${file}`);
  const sourceBytes = fs.readFileSync(file);
  const sourceSha = sha256(sourceBytes);
  const meta = await sharp(sourceBytes).metadata();
  const nativeW = meta.width || 0;
  const nativeH = meta.height || 0;
  if (!nativeW || !nativeH) throw new Error(`No dimensions for ${job.file}`);
  const widths = planWidths(nativeW, job.widths);
  const prior = previous[job.group]?.[job.id];
  const reusable = prior
    && prior.sourceSha === sourceSha
    && prior.nativeW === nativeW
    && prior.mobileMax === job.mobileMax
    && JSON.stringify(prior.encode || ENCODE) === JSON.stringify(ENCODE)
    && prior.variants?.length === widths.length
    && prior.variants.every((variant, index) => variant.w === widths[index] && fs.existsSync(path.join(root, 'public', variant.avif)) && fs.existsSync(path.join(root, 'public', variant.webp)));
  if (reusable) {
    manifest[job.group][job.id] = prior;
    console.log(job.group, job.id, 'unchanged', `${nativeW}x${nativeH}`, widths.join(','));
    continue;
  }
  const variants = [];
  for (const width of widths) {
    const encoded = await encodeWidth(file, nativeW, nativeH, width);
    const avifFile = publicPath(job.group, job.id, encoded.w, 'avif', encoded.avif);
    const webpFile = publicPath(job.group, job.id, encoded.w, 'webp', encoded.webp);
    fs.mkdirSync(path.dirname(avifFile.abs), { recursive: true });
    if (!fs.existsSync(avifFile.abs)) fs.writeFileSync(avifFile.abs, encoded.avif);
    if (!fs.existsSync(webpFile.abs)) fs.writeFileSync(webpFile.abs, encoded.webp);
    variants.push({
      w: encoded.w,
      h: encoded.h,
      avif: avifFile.rel,
      webp: webpFile.rel,
      avifBytes: encoded.avif.length,
      webpBytes: encoded.webp.length,
    });
    console.log(
      job.id,
      `${encoded.w}x${encoded.h}`,
      'avif', encoded.avif.length,
      'webp', encoded.webp.length,
      encoded.chroma,
    );
  }
  manifest[job.group][job.id] = {
    source: `masters/desktop/${job.file}`,
    sourceSha,
    nativeW,
    nativeH,
    mobileMax: job.mobileMax,
    encode: ENCODE,
    variants,
  };
}

const suppliedPath = path.join(masterDir, 'supplied.json');
if (fs.existsSync(suppliedPath)) {
  const supplied = JSON.parse(fs.readFileSync(suppliedPath, 'utf8'));
  for (const group of ['room', 'gallery']) {
    for (const [id, entry] of Object.entries(supplied[group] || {})) {
      if (!entry.variants?.length) throw new Error(`Supplied ${group} ${id} has no sizes`);
      for (const variant of entry.variants) {
        if (variant.w > entry.nativeW || variant.w <= entry.mobileMax) {
          throw new Error(`Supplied ${group} ${id} width ${variant.w} is not a desktop-only size under ${entry.nativeW}`);
        }
        for (const key of ['avif', 'webp']) {
          const rel = variant[key];
          if (protectedPath.some((pattern) => pattern.test(rel))) {
            throw new Error(`Refusing to register a phone-sized path ${rel}`);
          }
          if (!fs.existsSync(path.join(root, 'public', rel))) throw new Error(`Missing supplied file ${rel}`);
        }
      }
      manifest[group][id] = entry;
    }
  }
  console.log('supplied room', Object.keys(manifest.room).length, 'gallery', Object.keys(manifest.gallery).length);
}

for (const [abs, signature] of before) {
  const stat = fs.statSync(abs);
  if (`${stat.size}:${stat.mtimeMs}` !== signature) {
    throw new Error(`Existing image was modified: ${path.relative(outDir, abs)}`);
  }
}

fs.writeFileSync(manifestPath, JSON.stringify(manifest));
console.log('wrote', manifestPath);
