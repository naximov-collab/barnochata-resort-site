import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const logo = path.resolve(root, '../03-redesign/masters/brncht-logo.jpg');
const out = path.join(root, 'public/icons');
fs.mkdirSync(out, { recursive: true });

async function png(size, file) {
  const buffer = await sharp(logo)
    .rotate()
    .resize(size, size, { fit: 'cover' })
    .png()
    .toBuffer();
  fs.writeFileSync(path.join(out, file), buffer);
  return buffer;
}

function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const parts = [header];
  for (const image of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(image.size >= 256 ? 0 : image.size, 0);
    entry.writeUInt8(image.size >= 256 ? 0 : image.size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(image.png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += image.png.length;
    parts.push(entry);
  }
  for (const image of images) parts.push(image.png);
  return Buffer.concat(parts);
}

const sizes = [16, 32, 48];
const pngs = [];
for (const size of sizes) {
  pngs.push({ size, png: await png(size, `favicon-${size}.png`) });
}
const icoFile = ico(pngs);
fs.writeFileSync(path.join(out, 'favicon.ico'), icoFile);
fs.writeFileSync(path.join(root, 'public/favicon.ico'), icoFile);
await png(180, 'apple-touch-icon.png');
await png(192, 'icon-192.png');
await png(512, 'icon-512.png');

const manifest = {
  name: 'Barnochata Resort',
  short_name: 'Barnochata',
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
  theme_color: '#2f5a3e',
  background_color: '#2f5a3e',
  display: 'browser',
};
fs.writeFileSync(path.join(root, 'public/site.webmanifest'), JSON.stringify(manifest));
console.log('icons written');
