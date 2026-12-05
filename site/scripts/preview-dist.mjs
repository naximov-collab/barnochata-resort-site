// Preview only. Copies dist/ to dist-preview/ and adds `X-Robots-Tag: noindex` for every path,
// so barnochata-preview.*.workers.dev never gets indexed. dist/ (what barnochata.com serves) is
// not touched. wrangler.preview.jsonc runs this as its build command before every preview deploy.
import fs from 'node:fs';
import path from 'node:path';

import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const out = path.join(root, 'dist-preview');
if (!fs.existsSync(path.join(dist, 'index.html'))) throw new Error('dist/ is empty: run `npm run build` first');
const headersFile = path.join(dist, '_headers');
const headers = fs.readFileSync(headersFile, 'utf8');
if (/x-robots-tag/i.test(headers)) throw new Error('dist/_headers already has X-Robots-Tag: the production build must stay indexable');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(dist, out, { recursive: true });
fs.writeFileSync(path.join(out, '_headers'), `${headers.trimEnd()}\n\n/*\n  X-Robots-Tag: noindex, nofollow\n`);
console.log('dist-preview ready: X-Robots-Tag noindex on /*');
