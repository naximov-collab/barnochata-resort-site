import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/i/r');
const galDir = path.join(root, 'public/i/gallery');
const contentDir = path.join(root, 'content/galleries');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(galDir, { recursive: true });
fs.mkdirSync(contentDir, { recursive: true });

// Prefer a local photo pack (oriented JPEGs, per-room folders, manifest.json)
// when GALLERY_PACK is set. Otherwise use the Shopify product JSON already saved.
const packRoot = process.env.GALLERY_PACK || '';
const products = packRoot
  ? null
  : JSON.parse(fs.readFileSync('/tmp/products.json', 'utf8')).products;
const slugOf = {
  akashmoni: 'akashmoni',
  'banalota-sheen': 'banalota',
  nilanjona: 'nilanjona',
  'shymoli-diplai-suites': 'shymoli-dipali',
  'sreenagor-kothir-suites': 'sreenagor',
  'shornali-private-cottage': 'shornali',
  'room-1': 'mitali',
};
const codeOf = {
  akashmoni: 'a',
  banalota: 'b',
  nilanjona: 'n',
  'shymoli-dipali': 's',
  sreenagor: 'k',
  shornali: 'h',
  mitali: 'm',
};
const titleOf = {
  akashmoni: 'AkashMoni Cottage',
  banalota: 'Banalota Sheen and Shondha Matoti',
  nilanjona: 'Nilanjona and Noyontara',
  'shymoli-dipali': 'Shymoli and Dipali',
  sreenagor: 'Sreenagor Kothir',
  shornali: 'Shornali Private Cottage',
  mitali: 'Mitali Rooms',
};

const extra = [
  ['2_February_result.jpg', 'The grounds in February'],
  ['lush-green-lawn-dhaka-bangladesh.webp', 'The lawn'],
  ['IMG_5673_result_1_a8aa8321-0b23-46ee-95b1-fe748e2c3556.jpg', 'The hedge path'],
  ['tranquil-pond-tropical-garden-eco-resort-dhaka.webp', 'The lake'],
  ['resort-pool-jacuzzi-lounge-dhaka-bangladesh.webp', 'The pool lounge'],
  ['tranquil-outdoor-resort-pool-jacuzzi-dhaka-bangladesh.webp', 'The pool and jacuzzi'],
  ['resort-indoor-dining-hall-dhaka-bangladesh.webp', 'The dining hall'],
  ['IMG_5671_result.webp', 'The grounds'],
  ['IMG_0025_result.webp', 'A cottage path'],
  ['IMG_0006_cd1b45cf-c7bd-4a16-9044-4f6137b61481_result.webp', 'The garden'],
  ['IMG_5560_result_8887853a-998f-4cc8-a923-ed1db1ad9029.webp', 'The two-storey house with a red roof'],
];

async function fetchBuf(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function encodeSet(buffer, basePath) {
  const meta = await sharp(buffer).metadata();
  const srcW = meta.width || 800;
  const srcH = meta.height || 600;
  const widths = [400, 800, 1200].filter((w, i, arr) => w <= srcW + 8 || (i === 0 && srcW < 400));
  const unique = [...new Set(widths.map((w) => Math.min(w, srcW)))];
  const files = {};
  for (const width of unique) {
    const pipeline = sharp(buffer).rotate().resize({ width, withoutEnlargement: true });
    const webpQ = width <= 400 ? 68 : 76;
    const avifQ = width <= 400 ? 46 : 52;
    const webp = await pipeline.clone().webp({ quality: webpQ }).toBuffer();
    const avif = await pipeline.clone().avif({ quality: avifQ, effort: 4 }).toBuffer();
    const info = await sharp(webp).metadata();
    const tag = width <= 420 ? '400' : width <= 820 ? '800' : '1200';
    const webpName = `${basePath}-${tag}.webp`;
    const avifName = `${basePath}-${tag}.avif`;
    fs.writeFileSync(webpName, webp);
    fs.writeFileSync(avifName, avif);
    files[tag] = { w: info.width, h: info.height, webp: webp.length, avif: avif.length };
    if (width <= 420 && (webp.length < 12000 || webp.length > 40000)) {
      const q = webp.length > 40000 ? 58 : 78;
      const again = await sharp(buffer).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: q }).toBuffer();
      fs.writeFileSync(webpName, again);
      files[tag].webp = again.length;
    }
  }
  return files;
}

const yamlEscape = (value) => String(value).replace(/"/g, '\\"');

function packJobs() {
  const rooms = fs.readdirSync(packRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== 'resort');
  return rooms.map((room) => {
    const dir = path.join(packRoot, room.name);
    const manifestPath = path.join(dir, 'manifest.json');
    let images = [];
    if (fs.existsSync(manifestPath)) {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const list = Array.isArray(manifest) ? manifest : manifest.images || manifest.photos || [];
      images = list.map((item) => ({
        file: path.join(dir, item.file || item.filename || item.src || item),
        alt: item.alt || '',
      }));
    } else {
      images = fs.readdirSync(dir)
        .filter((name) => /\.(jpe?g|webp|png)$/i.test(name))
        .sort()
        .map((name) => ({ file: path.join(dir, name), alt: '' }));
    }
    const slug = slugOf[room.name] || slugOf[manifestHandle(dir)] || room.name;
    return { slug, images };
  });
}

function manifestHandle(dir) {
  const manifestPath = path.join(dir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) return '';
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  return manifest.handle || '';
}

const jobs = packRoot
  ? packJobs()
  : products.map((product) => ({
      slug: slugOf[product.handle],
      images: product.images.map((image) => ({ src: image.src, alt: image.alt || '' })),
    }));

for (const job of jobs) {
  const slug = job.slug;
  const lines = ['# Photo order matches the source gallery. Reorder or edit captions here.', 'photos:'];
  const letter = codeOf[slug];
  if (!letter) throw new Error(`No short code for ${slug}`);
  let n = 0;
  for (const image of job.images) {
    n += 1;
    const id = `${letter}${String(n).padStart(2, '0')}`;
    process.stdout.write(`${slug} ${id} `);
    const buffer = image.file ? fs.readFileSync(image.file) : await fetchBuf(image.src);
    const thumbW = 400;
    const meta = await sharp(buffer).rotate().metadata();
    const srcW = meta.width || thumbW;
    const width = Math.min(thumbW, srcW);
    let webp = await sharp(buffer).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 68 }).toBuffer();
    if (webp.length > 40000) webp = await sharp(buffer).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 58 }).toBuffer();
    if (webp.length < 12000) webp = await sharp(buffer).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
    const fullW = Math.min(1200, srcW);
    const avif = await sharp(buffer).rotate().resize({ width: fullW, withoutEnlargement: true }).avif({ quality: fullW <= 420 ? 46 : 52, effort: 4 }).toBuffer();
    fs.writeFileSync(path.join(outDir, `${id}.webp`), webp);
    fs.writeFileSync(path.join(outDir, `${id}.avif`), avif);
    const info = await sharp(webp).metadata();
    const alt = image.alt || titleOf[slug] || slug;
    lines.push(`  - id: ${id}`);
    lines.push(`    alt: "${yamlEscape(alt)}"`);
    lines.push(`    w: ${info.width}`);
    lines.push(`    h: ${info.height}`);
    console.log(`${info.width}x${info.height} webp ${webp.length} avif ${avif.length} src ${srcW}`);
  }
  fs.writeFileSync(path.join(contentDir, `${slug}.yml`), lines.join('\n') + '\n');
}

const extraLines = ['# Resort photos that are not cottage interiors.', 'photos:'];
let e = 0;
const resortDir = packRoot && fs.existsSync(path.join(packRoot, 'resort')) ? path.join(packRoot, 'resort') : '';
const extras = resortDir
  ? fs.readdirSync(resortDir).filter((name) => /\.(jpe?g|webp|png)$/i.test(name)).sort().map((name) => [name, name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')])
  : extra;
for (const [file, caption] of extras) {
  e += 1;
  const id = `extra-${String(e).padStart(2, '0')}`;
  process.stdout.write(`extra ${file} `);
  try {
    const buffer = resortDir ? fs.readFileSync(path.join(resortDir, file)) : await fetchBuf(`https://barnochata.com/cdn/shop/files/${file}`);
    const files = await encodeSet(buffer, path.join(galDir, id));
    const thumb = files['400'] || files['800'] || files['1200'];
    extraLines.push(`  - id: ${id}`);
    extraLines.push(`    alt: "${yamlEscape(caption)}"`);
    extraLines.push(`    caption: "${yamlEscape(caption)}"`);
    extraLines.push(`    w: ${thumb.w}`);
    extraLines.push(`    h: ${thumb.h}`);
    console.log('ok', thumb.w);
  } catch (error) {
    console.log('skip', error.message);
  }
}
fs.writeFileSync(path.join(root, 'content/gallery-live.yml'), extraLines.join('\n') + '\n');
console.log('galleries done');
