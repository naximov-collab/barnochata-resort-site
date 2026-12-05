import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const images = JSON.parse(fs.readFileSync(path.join(root, 'src/generated/images.json'), 'utf8'));

function walk(dir) {
  const files = [];
  for (const name of fs.readdirSync(dir)) {
    const abs = path.join(dir, name);
    if (fs.statSync(abs).isDirectory()) files.push(...walk(abs));
    else files.push(abs);
  }
  return files;
}

// site.js gets a content hash under /_astro/ so it can be cached as immutable.
// /site.js stays in dist for any HTML a browser still holds from before.
const siteJs = fs.readFileSync(path.join(dist, 'site.js'));
const siteHash = crypto.createHash('sha256').update(siteJs).digest('hex').slice(0, 8);
const siteSrc = `/_astro/site.${siteHash}.js`;
fs.mkdirSync(path.join(dist, '_astro'), { recursive: true });
fs.writeFileSync(path.join(dist, siteSrc), siteJs);

const hashes = new Set();
const scriptHashes = new Set();
for (const file of walk(dist).filter((item) => item.endsWith('.html'))) {
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('src="/site.js"')) {
    html = html.replaceAll('src="/site.js"', `src="${siteSrc}"`);
    fs.writeFileSync(file, html);
  }
  if (/<script\b(?![^>]*\bsrc=)(?![^>]*type="(?:application\/ld\+json|speculationrules)")[^>]*>[\s\S]+?<\/script>/i.test(html)) {
    console.error('Inline script in', path.relative(dist, file));
    process.exit(1);
  }
  // Speculation rules are inline JSON, not code, but CSP still needs their hash in script-src.
  for (const match of html.matchAll(/<script type="speculationrules">([\s\S]*?)<\/script>/g)) {
    scriptHashes.add(`'sha256-${crypto.createHash('sha256').update(match[1]).digest('base64')}'`);
  }
  for (const match of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    const digest = crypto.createHash('sha256').update(match[1]).digest('base64');
    hashes.add(`'sha256-${digest}'`);
  }
}

const pool = images.pool;
let desktopManifest = { hero: {} };
const desktopPath = path.join(root, 'src/generated/desktop.json');
if (fs.existsSync(desktopPath)) desktopManifest = JSON.parse(fs.readFileSync(desktopPath, 'utf8'));
const poolHasDesktop = Boolean(desktopManifest.hero?.pool?.variants?.length);
const largeMedia = poolHasDesktop ? '(min-width: 641px) and (max-width: 1199px)' : '(min-width: 641px)';
const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  `script-src 'self' ${[...scriptHashes].join(' ')} https://static.cloudflareinsights.com`,
  `style-src 'self' ${[...hashes].join(' ')}`,
  "img-src 'self' data:",
  "connect-src 'self' https://cloudflareinsights.com",
  "font-src 'self'",
].join('; ');

// Files without a content hash in the name: a day fresh, then a week of stale-while-revalidate.
const SHORT = 'public, max-age=86400, stale-while-revalidate=604800';
const headers = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Cross-Origin-Opener-Policy: same-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=(), interest-cohort=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Content-Security-Policy: ${csp}
  Cache-Control: public, max-age=0, must-revalidate

/_astro/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable

/i/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable

/og/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable

/i/h.webp
  ! Cache-Control
  Cache-Control: ${SHORT}

/i/l/*
  ! Cache-Control
  Cache-Control: ${SHORT}

/i/r/*
  ! Cache-Control
  Cache-Control: ${SHORT}

/i/gallery/*
  ! Cache-Control
  Cache-Control: ${SHORT}

/icons/*
  ! Cache-Control
  Cache-Control: ${SHORT}

/apple-touch-icon.png
  ! Cache-Control
  Cache-Control: ${SHORT}

/apple-touch-icon-precomposed.png
  ! Cache-Control
  Cache-Control: ${SHORT}

/favicon.ico
  ! Cache-Control
  Cache-Control: ${SHORT}

/og.jpg
  ! Cache-Control
  Cache-Control: ${SHORT}

/
  Link: <${pool.portrait.avif}>; rel=preload; as=image; type="image/avif"; media="(max-width: 640px)", <${pool.hero.avifLarge}>; rel=preload; as=image; type="image/avif"; media="${largeMedia}"
`;

fs.writeFileSync(path.join(dist, '_headers'), headers);
fs.writeFileSync(path.join(root, 'public/_headers'), headers);
console.log('csp style hashes', hashes.size, 'script hashes', scriptHashes.size);
