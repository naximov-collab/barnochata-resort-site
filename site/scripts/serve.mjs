import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';

import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.env.PORT || 4173);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
};

function loadRedirects() {
  const file = path.join(root, '_redirects');
  if (!fs.existsSync(file)) return [];
  return fs
    .readFileSync(file, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#') && !line.startsWith('http'))
    .map((line) => {
      const [from, to, code] = line.split(/\s+/);
      return { from, to, code: Number(code) || 301 };
    });
}

function loadHeaderRules() {
  const file = path.join(root, '_headers');
  if (!fs.existsSync(file)) return [];
  const rules = [];
  let current = null;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    if (!/^\s/.test(line)) {
      current = { pattern: line.trim(), headers: {} };
      rules.push(current);
    } else if (current && line.trim().startsWith('!')) {
      // "! Name" detaches a header set by an earlier rule; later rules already win here.
      continue;
    } else if (current) {
      const split = line.indexOf(':');
      current.headers[line.slice(0, split).trim()] = line.slice(split + 1).trim();
    }
  }
  return rules;
}

function redirectsNow() {
  return loadRedirects();
}
function headersNow() {
  return loadHeaderRules();
}

function findRedirect(pathname, redirects) {
  for (const rule of redirects) {
    const star = rule.from.indexOf('*');
    if (star !== -1) {
      const prefix = rule.from.slice(0, star);
      if (pathname.startsWith(prefix) && pathname.length > prefix.length) {
        const target = rule.to.replaceAll(':splat', pathname.slice(prefix.length));
        if (target !== pathname) return { ...rule, to: target };
      }
      continue;
    }
    if (rule.from.includes(':')) {
      const names = [];
      const pattern = rule.from.replace(/:([A-Za-z]+)/g, (_, name) => {
        names.push(name);
        return '([^/]+)';
      });
      const match = pathname.match(new RegExp(`^${pattern}$`));
      if (!match) continue;
      let target = rule.to;
      names.forEach((name, index) => {
        target = target.replaceAll(`:${name}`, match[index + 1]);
      });
      if (target !== pathname) return { ...rule, to: target };
      continue;
    }
    if (pathname === rule.from && rule.to !== pathname) return rule;
  }
  return null;
}

function headersFor(pathname, headerRules) {
  const headers = {};
  for (const rule of headerRules) {
    const pattern = rule.pattern;
    const match = pattern === '/*' || (pattern.endsWith('*') ? pathname.startsWith(pattern.slice(0, -1)) : pathname === pattern);
    if (match) Object.assign(headers, rule.headers);
  }
  return headers;
}

function resolve(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const rel = clean.endsWith('/') ? `${clean}index.html` : clean;
  const abs = path.normalize(path.join(root, rel));
  if (!abs.startsWith(root)) return null;
  if (fs.existsSync(abs) && fs.statSync(abs).isFile()) return abs;
  return null;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  // Tap counts: the live Worker (worker/index.js) records them; locally they are just accepted.
  if (url.pathname === '/e' && req.method === 'POST') {
    req.resume();
    res.writeHead(204);
    res.end();
    return;
  }
  const redirects = redirectsNow();
  const headerRules = headersNow();
  const redirect = findRedirect(url.pathname, redirects);
  const extra = headersFor(url.pathname, headerRules);
  for (const [name, value] of Object.entries(extra)) res.setHeader(name, value);
  if (redirect) {
    res.statusCode = redirect.code;
    res.setHeader('Location', redirect.to);
    res.end();
    return;
  }
  const file = resolve(url.pathname);
  const missing = !file;
  const abs = file || path.join(root, '404.html');
  const body = fs.readFileSync(abs);
  const ext = path.extname(abs);
  const encoding = req.headers['accept-encoding'] || '';
  const compressible = /\.(html|css|js|svg|xml|txt)$/.test(abs);
  res.statusCode = missing ? 404 : 200;
  if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', types[ext] || 'application/octet-stream');
  if (compressible && encoding.includes('br')) {
    res.setHeader('Content-Encoding', 'br');
    res.end(zlib.brotliCompressSync(body));
    return;
  }
  if (compressible && encoding.includes('gzip')) {
    res.setHeader('Content-Encoding', 'gzip');
    res.end(zlib.gzipSync(body));
    return;
  }
  res.end(body);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`serving ${root} on http://127.0.0.1:${port}`);
});
