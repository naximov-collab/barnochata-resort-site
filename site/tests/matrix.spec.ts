import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { FB_UA, PHONES } from './pages';

// Screenshots for review; set SHOTS_DIR to keep them somewhere else.
const shots = process.env.SHOTS_DIR || path.join(os.tmpdir(), 'barnochata-shots');
fs.mkdirSync(shots, { recursive: true });

async function openPhone(browser: import('@playwright/test').Browser, device: (typeof PHONES)[number], path: string, extra: Record<string, unknown> = {}) {
  const context = await browser.newContext({
    viewport: { width: device.width, height: device.height },
    deviceScaleFactor: device.dpr,
    userAgent: device.ua,
    isMobile: device.width < 900,
    hasTouch: device.width < 900,
    ...extra,
  });
  const page = await context.newPage();
  const client = await context.newCDPSession(page);
  await client.send('Emulation.setCPUThrottlingRate', { rate: device.cpu });
  await page.addInitScript(() => {
    (window as unknown as { __cls: number }).__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as PerformanceEntry[]) {
        const shift = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean };
        if (!shift.hadRecentInput) (window as unknown as { __cls: number }).__cls += shift.value || 0;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(path, { waitUntil: 'networkidle' });
  return { context, page };
}

test('low-end Android matrix keeps layout, Bangla and CLS', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'CPU throttling needs Chromium');
  for (const device of PHONES) {
    const { context, page } = await openPhone(browser, device, '/');
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls, device.name).toBeLessThan(0.01);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, device.name).toBeLessThanOrEqual(1);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('[lang=bn]').first()).toBeVisible();
    await expect(page.locator(device.width >= 900 ? '.rail .wa' : '.thumb .wa')).toBeVisible();
    const font = await page.evaluate(() => document.fonts.check('16px "Noto Sans Bengali"'));
    expect(font, device.name).toBeTruthy();
    if (device.name === 'very-small' || device.name === 'desktop-1440') {
      await page.screenshot({ path: `${shots}/home-${device.name}.png` });
    }
    await context.close();
  }
});

test('Facebook in-app browser still shows the booking bar', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium');
  const context = await browser.newContext({
    viewport: { width: 360, height: 560 },
    deviceScaleFactor: 2,
    userAgent: FB_UA,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.thumb .wa')).toBeVisible();
  await page.screenshot({ path: `${shots}/home-facebook-iab.png` });
  await context.close();
});

test('Save-Data skips lazy images and keeps the hero', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium');
  const context = await browser.newContext({
    viewport: { width: 360, height: 800 },
    extraHTTPHeaders: { 'Save-Data': 'on' },
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true, effectiveType: '2g' } });
  });
  await page.goto('/');
  const heroSrc = await page.locator('.hero img').getAttribute('src');
  expect(heroSrc).toBeTruthy();
  const lazyLeft = await page.locator('img[loading="lazy"][src]').count();
  expect(lazyLeft).toBe(0);
  await context.close();
});

test('failed images keep their boxes and alt text', async ({ page }) => {
  await page.route(/\.(avif|webp|jpe?g)(\?|$)/, (route) => route.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const hero = page.locator('.hero img');
  await expect(hero).toHaveAttribute('alt', /pool/i);
  const box = await hero.boundingBox();
  expect(box!.height).toBeGreaterThan(200);
  const alts = await page.locator('img').evaluateAll((images) => images.map((img) => img.getAttribute('alt') || ''));
  expect(alts.every((alt) => alt.length > 0)).toBeTruthy();
});

test('150% zoom on a small phone does not cover the footer', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/policies/');
  await page.evaluate(() => { document.documentElement.style.zoom = '1.5'; });
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.thumb')).toBeVisible();
  const overflow = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    return [...document.querySelectorAll('img, h1, .thumb, .top')].filter((el) => el.getBoundingClientRect().width > width + 2).length;
  });
  expect(overflow).toBe(0);
});

test('dark mode and reduced motion still show the booking bar', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium');
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.thumb .wa')).toBeVisible();
  await page.screenshot({ path: `${shots}/home-dark-390.png` });
  const paper = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(paper).not.toBe('rgb(251, 248, 246)');
  await context.close();
});

test('page-type screenshots at 390 and 1440', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium');
  const paths = ['/', '/stay/', '/stay/akashmoni/', '/day/', '/gallery/', '/location/', '/policies/', '/contact/', '/404.html', '/eat/', '/grounds/'];
  for (const [width, name] of [[390, '390'], [1440, '1440']] as const) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const path of paths) {
      await page.goto(path, { waitUntil: 'networkidle' });
      const slug = path === '/' ? 'home' : path.replaceAll('/', '') || 'home';
      await page.screenshot({ path: `${shots}/${slug}-${name}.png`, fullPage: false });
    }
  }
});
