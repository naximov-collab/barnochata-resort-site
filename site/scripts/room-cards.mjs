/**
 * 300x225 room-card files for high-density phones (DPR 2.5-3 needs ~240-288px for
 * the 96px list thumbnail; without this they jump from the 200px thumb to the
 * 480px card). Adds `mid` to existing images.json entries; never touches existing
 * files. Same master and 'attention' crop as scripts/images.mjs.
 *   node scripts/room-cards.mjs [masters dir]
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const masters = path.resolve(process.argv[2] || path.join(root, '../03-redesign/masters'));
const manifestPath = path.join(root, 'src/generated/images.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const files = {
  akash: 'IMG_5598_result.webp',
  shornali: 'shornali-private-cottage-346525.jpg',
  shymoli: 'shymoli-dipali-pool-cottage-suites-303282.jpg',
  banalota: 'banalota-sheen-and-shondha-matoti-cottage-suites-534416.jpg',
  nilanjona: 'nilanjona-and-noyontara-cottage-suites-669348.jpg',
  sreenagor: 'sreenagor-kothir-cottage-suites-177572.jpg',
  mitali: 'mitali-rooms-678833.jpg',
};
for (const [id, name] of Object.entries(files)) {
  const entry = manifest[id];
  if (!entry) throw new Error(`No images.json entry for ${id}`);
  if (entry.mid && fs.existsSync(path.join(root, 'public', entry.mid.src))) { console.log(id, 'mid exists'); continue; }
  const file = path.join(masters, name);
  const meta = await sharp(file).metadata();
  if (meta.width < 300 || meta.height < 225) throw new Error(`${id} master too small`);
  const pipeline = sharp(file).rotate().resize(300, 225, { fit: 'cover', position: 'attention' });
  let quality = 58; let buffer;
  do { buffer = await pipeline.clone().webp({ quality }).toBuffer(); quality -= 6; } while (buffer.length > 18000 && quality >= 30);
  const hash = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 8);
  const rel = `/i/${id}-r.${hash}.webp`;
  fs.writeFileSync(path.join(root, 'public', rel), buffer);
  entry.mid = { src: rel, w: 300, h: 225 };
  console.log(id, rel, buffer.length, 'card', fs.statSync(path.join(root, 'public', entry.card.src)).size, 'thumb', fs.statSync(path.join(root, 'public', entry.thumb.src)).size);
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest));
