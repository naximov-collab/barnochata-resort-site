import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Screenshots for review; set SHOTS_DIR to keep them somewhere else.
const shots = process.env.SHOTS_DIR || path.join(os.tmpdir(), 'barnochata-shots');
fs.mkdirSync(shots, { recursive: true });

const pages = [
  ['/stay/', 'Stay'],
  ['/eat/', 'Eat'],
  ['/grounds/', 'Grounds'],
  ['/day/', 'Day packages'],
  ['/gallery/', 'Gallery'],
  ['/location/', 'Directions'],
  ['/policies/', 'Policies'],
  ['/contact/', 'Book'],
] as const;

async function upscaled(page: import('@playwright/test').Page, selector: string) {
  return page.evaluate((sel) => {
    const dpr = window.devicePixelRatio || 1;
    const bad: string[] = [];
    document.querySelectorAll(sel).forEach((node) => {
      const img = node as HTMLImageElement;
      if (!img.naturalWidth) return;
      const used = img.getBoundingClientRect().width * dpr;
      if (used > img.naturalWidth + 1) bad.push(`${(img.alt || img.currentSrc).slice(0, 40)} ${Math.round(used)}>${img.naturalWidth}`);
    });
    return bad;
  }, selector);
}

test('desktop gallery and grounds tiles are not upscaled', async ({ page }) => {
  for (const [width, height, name] of [[1440, 900, '1440'], [2560, 1440, '2560']] as const) {
    await page.setViewportSize({ width, height });
    for (const path of ['/gallery/', '/grounds/'] as const) {
      await page.goto(path, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        const images = [...document.querySelectorAll('.gal img, .place img')] as HTMLImageElement[];
        for (const img of images) {
          img.scrollIntoView();
          if (!img.complete) await new Promise((resolve) => { img.onload = () => resolve(true); img.onerror = () => resolve(true); });
        }
        window.scrollTo(0, 0);
      });
      const bad = await upscaled(page, path === '/gallery/' ? '.gal img' : '.place img');
      expect(bad, `${path} ${name}`).toEqual([]);
      const slug = path === '/gallery/' ? 'gallery' : 'grounds';
      await page.screenshot({ path: `${shots}/${slug}-${name}.png`, fullPage: false });
    }
  }
});

test('a 390px phone still uses the small gallery and grounds files', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  for (const path of ['/gallery/', '/grounds/']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      for (const img of [...document.querySelectorAll('.gal img, .place img')] as HTMLImageElement[]) {
        img.scrollIntoView();
        if (!img.complete) await new Promise((resolve) => { img.onload = () => resolve(true); img.onerror = () => resolve(true); });
      }
    });
    const urls = await page.evaluate(() => performance.getEntriesByType('resource').map((entry) => entry.name));
    const big = urls.filter((url) => /-(?:xl|l)\.(avif|webp)|-(?:1200|1536|1600|2048|2200|3021|3200)\.[0-9a-f]{8}\./.test(url));
    expect(big, path).toEqual([]);
    const slug = path === '/gallery/' ? 'gallery' : 'grounds';
    await page.screenshot({ path: `${shots}/${slug}-390.png`, fullPage: false });
  }
  await context.close();
});

test('desktop nav matches the phone menu and does not collide', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/gallery/');
  const phone = await page.locator('.menu nav a').evaluateAll((nodes) => nodes.map((node) => (node.textContent || '').trim()));
  expect(phone).toEqual(pages.map((item) => item[1]));
  await expect(page.locator('.menu summary')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.menu nav a[aria-current="page"]')).toHaveText('Gallery');
  await page.screenshot({ path: `${shots}/header-390.png` });

  for (const width of [1024, 1280, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/gallery/');
    const desktop = await page.locator('.top nav.pages a').evaluateAll((nodes) => nodes.map((node) => (node.textContent || '').trim()));
    expect(desktop, String(width)).toEqual(phone);
    await expect(page.locator('.top nav.pages a[aria-current="page"]')).toHaveText('Gallery');
    const problem = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      const brand = document.querySelector('.brand')!.getBoundingClientRect();
      const nav = document.querySelector('nav.pages')!.getBoundingClientRect();
      const enq = document.querySelector('.enq')!.getBoundingClientRect();
      const overflow = nav.right > width + 1 || enq.left < -1 || nav.left < 0;
      const hitBrand = nav.left < brand.right - 2 && nav.right > brand.left + 2 && nav.top < brand.bottom - 2 && nav.bottom > brand.top + 2;
      const hitEnq = enq.right > brand.left - 2;
      return { overflow, hitBrand, hitEnq, nav: [nav.left, nav.right], brand: [brand.left, brand.right] };
    });
    expect(problem.overflow, `${width} overflow ${JSON.stringify(problem)}`).toBe(false);
    expect(problem.hitBrand, `${width} brand ${JSON.stringify(problem)}`).toBe(false);
    expect(problem.hitEnq, `${width} enquire ${JSON.stringify(problem)}`).toBe(false);
    await page.screenshot({ path: `${shots}/header-${width}.png` });
  }
});
