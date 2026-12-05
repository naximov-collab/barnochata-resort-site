import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import { PAGES } from './pages';

test('every page, image and same-origin link returns 200', async ({ page, request }) => {
  const seen = new Set<string>();
  const bad: string[] = [];
  for (const path of PAGES) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    const urls = await page.evaluate(() => {
      const found = new Set<string>();
      document.querySelectorAll('a[href], img[src], source[srcset]').forEach((node) => {
        const href = node.getAttribute('href') || node.getAttribute('src') || '';
        const srcset = node.getAttribute('srcset') || '';
        if (href.startsWith('/') || href.startsWith(location.origin)) found.add(new URL(href, location.origin).pathname);
        srcset.split(',').forEach((part) => {
          const url = part.trim().split(/\s+/)[0];
          if (url?.startsWith('/')) found.add(url);
        });
      });
      return [...found];
    });
    for (const url of urls) seen.add(url);
  }
  for (const path of seen) {
    if (path.startsWith('/tel') || path.includes(':')) continue;
    const response = await request.get(path);
    if (response.status() !== 200) bad.push(`${response.status()} ${path}`);
  }
  expect(bad, bad.join('\n')).toEqual([]);
});

test('the logo favicon is served at /favicon.ico', async ({ request }) => {
  const response = await request.get('/favicon.ico');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type'] || '').toMatch(/icon|octet-stream|png|image/);
  const body = await response.body();
  expect(body.subarray(0, 4).toString('hex')).not.toBe('3c21444f');
  expect(body.length).toBeGreaterThan(1000);
});

test('every _redirects rule points at a real page', async ({ request }) => {
  const lines = fs.readFileSync(new URL('../dist/_redirects', import.meta.url), 'utf8').split('\n');
  const bad: string[] = [];
  let count = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('http')) continue;
    const [from, to, code] = trimmed.split(/\s+/);
    count++;
    expect(code, trimmed).toBe('301');
    if (to.includes(':splat')) continue;
    const response = await request.get(from, { maxRedirects: 0 });
    if (response.status() !== 301) bad.push(`status ${response.status()} for ${from}`);
    const location = response.headers().location || '';
    if (!location.endsWith(to) && location !== to) bad.push(`${from} -> ${location} expected ${to}`);
    const target = await request.get(to);
    if (target.status() !== 200) bad.push(`target ${target.status()} ${to}`);
  }
  expect(count).toBeGreaterThan(50);
  expect(bad, bad.join('\n')).toEqual([]);
});

test('security headers and security.txt', async ({ request }) => {
  const response = await request.get('/');
  const headers = response.headers();
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['cross-origin-opener-policy']).toBe('same-origin');
  expect(headers['strict-transport-security']).toContain('max-age=31536000');
  expect(headers['strict-transport-security']).toContain('includeSubDomains');
  expect(headers['strict-transport-security']).not.toContain('preload');
  const csp = headers['content-security-policy'];
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).not.toMatch(/google/);
  expect(csp).not.toContain('unsafe-inline');
  expect(csp).toContain('sha256-');
  expect(headers['permissions-policy']).toContain('camera=()');
  expect(headers['permissions-policy']).toContain('payment=()');
  const security = await request.get('/.well-known/security.txt');
  expect(security.status()).toBe(200);
  expect(await security.text()).toContain('bookings@example.com');
});
