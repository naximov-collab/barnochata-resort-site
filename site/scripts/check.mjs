import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
// Budget is what a phone downloads: the page compressed with brotli, as Cloudflare serves it.
// 12 KB fits in the first round trips on a slow connection. Raw bytes are only a backstop:
// desktop srcsets and Bangla text (3 bytes a character) inflate raw size but compress well.
const budget = 12000;
const rawBackstop = 60000;
const forbidden = [
  '[BN-check]',
  '[Confirm]',
  'Gazipur',
  'gazipur',
  'business centre',
  'guided tour',
  'lifeguard',
  'in-room spa',
  'best resort',
  'গাজীপুর',
];

function walk(dir) {
  const files = [];
  for (const name of fs.readdirSync(dir)) {
    const abs = path.join(dir, name);
    if (fs.statSync(abs).isDirectory()) files.push(...walk(abs));
    else files.push(abs);
  }
  return files;
}

const htmlFiles = walk(dist).filter((file) => file.endsWith('.html'));
let failed = false;
const weights = [];
const seenTitles = new Map();
const seenDescs = new Map();
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = path.relative(dist, file);
  const raw = Buffer.byteLength(html);
  const br = zlib.brotliCompressSync(html, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }).length;
  weights.push({ rel, bytes: br, raw });
  if (br > budget || raw > rawBackstop) {
    console.error('OVER', rel, 'brotli', br, 'raw', raw);
    failed = true;
  }
  // Search basics for every indexable page: one h1, a title of at most 60 characters,
  // a description of at most 160, both unique.
  if (!/<meta name="robots" content="noindex/.test(html)) {
    const h1s = (html.match(/<h1[\s>]/g) || []).length;
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
    const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
    const text = (value) => value.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
    if (h1s !== 1) { console.error('H1 COUNT', h1s, rel); failed = true; }
    if ([...text(title)].length > 60) { console.error('TITLE TOO LONG', [...text(title)].length, rel, text(title)); failed = true; }
    if ([...text(desc)].length > 160 || !desc) { console.error('DESCRIPTION LENGTH', [...text(desc)].length, rel); failed = true; }
    if (seenTitles.has(title)) { console.error('DUPLICATE TITLE', rel, seenTitles.get(title)); failed = true; }
    if (seenDescs.has(desc)) { console.error('DUPLICATE DESCRIPTION', rel, seenDescs.get(desc)); failed = true; }
    seenTitles.set(title, rel);
    seenDescs.set(desc, rel);
  }
  for (const word of forbidden) {
    if (html.toLowerCase().includes(word.toLowerCase())) {
      console.error('FORBIDDEN', word, 'in', rel);
      failed = true;
    }
  }
}
weights.sort((a, b) => b.bytes - a.bytes);
console.log('page weights (brotli bytes, raw bytes)');
for (const row of weights) console.log(String(row.bytes).padStart(6), String(row.raw).padStart(7), row.rel);

function exists(target) {
  const clean = target.split('#')[0].split('?')[0];
  if (clean === '/') return fs.existsSync(path.join(dist, 'index.html'));
  if (clean.endsWith('/')) return fs.existsSync(path.join(dist, clean, 'index.html'));
  return fs.existsSync(path.join(dist, clean));
}

const redirects = fs.readFileSync(path.join(dist, '_redirects'), 'utf8').split('\n');
let count = 0;
for (const line of redirects) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  count++;
  const parts = trimmed.split(/\s+/);
  if (parts.length < 3 || parts[2] !== '301') {
    console.error('BAD REDIRECT', trimmed);
    failed = true;
    continue;
  }
  const target = parts[1];
  if (target.includes(':splat') || target.startsWith('http')) continue;
  if (!exists(target)) {
    console.error('MISSING TARGET', target, 'from', parts[0]);
    failed = true;
  }
}
console.log('redirect rules', count);

const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
for (const loc of locs) {
  if (!exists(loc)) {
    console.error('SITEMAP MISSING', loc);
    failed = true;
  }
}
console.log('sitemap urls', locs.length);
if (failed) process.exit(1);
