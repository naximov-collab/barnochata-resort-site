import { expect, test } from '@playwright/test';
import { BKASH, LAT, LNG, MAIL, PAGES, TEL_A, TEL_B, WA } from './pages';

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  (page as unknown as { __errors: string[] }).__errors = errors;
});

test.afterEach(async ({ page }) => {
  const errors = (page as unknown as { __errors: string[] }).__errors.filter((line) => !/favicon/i.test(line));
  expect(errors, errors.join('\n')).toEqual([]);
});

test('booking contacts are correct on every page', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    const hrefs = await page.locator('a').evaluateAll((links) => links.map((link) => link.getAttribute('href') || ''));
    expect(hrefs.some((href) => href.startsWith(WA)), path).toBeTruthy();
    expect(hrefs.filter((href) => href === TEL_A).length, path).toBeGreaterThan(0);
    const html = await page.content();
    expect(html, path).toContain(TEL_B);
    expect(html, path).toContain('01700-000002');
    expect(html, path).toContain('01700-000003');
  }
  await page.goto('/');
  const homeWa = await page.locator('a[href^="https://wa.me/"]').first().getAttribute('href');
  const text = decodeURIComponent(homeWa!.split('text=')[1]);
  expect(text).toContain('আসসালামু আলাইকুম');
  expect(homeWa).toContain(WA);
  await page.goto('/stay/akashmoni/');
  const roomWa = decodeURIComponent((await page.locator('a.btn[href^="https://wa.me/"]').first().getAttribute('href'))!.split('text=')[1]);
  expect(roomWa).toContain('AkashMoni');
  expect(roomWa).toContain('আসসালামু আলাইকুম');
  await page.goto('/policies/');
  await expect(page.locator('body')).toContainText(BKASH);
  await page.goto('/location/');
  const maps = await page.locator('a.btn[href*="google.com/maps"]').getAttribute('href');
  expect(maps).toContain(LAT);
  expect(maps).toContain(LNG);
  await page.goto('/');
  const mail = await page.locator(`a[href^="${MAIL}"]`).first().getAttribute('href');
  expect(decodeURIComponent(mail || '')).toContain('Booking enquiry');
});

test('external links use noopener noreferrer', async ({ page }) => {
  await page.goto('/');
  const rels = await page.locator('a[href^="http"]').evaluateAll((links) =>
    links.map((link) => ({ href: link.getAttribute('href'), rel: link.getAttribute('rel') || '' })),
  );
  for (const link of rels) {
    expect(link.rel, link.href).toContain('noopener');
    expect(link.rel, link.href).toContain('noreferrer');
  }
});

test('one h1 and lang=bn on Bangla strings', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    expect(await page.locator('h1').count(), path).toBe(1);
    const bangla = page.locator('[lang="bn"]');
    expect(await bangla.count(), path).toBeGreaterThan(0);
    const sample = await bangla.first().innerText();
    expect(sample, path).toMatch(/[\u0980-\u09FF]/);
  }
});

test('no horizontal scroll and the booking bar does not cover the footer', async ({ page }) => {
  for (const path of ['/', '/stay/', '/policies/', '/contact/']) {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(path);
    const overflow = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      return [...document.body.querySelectorAll('*')]
        .filter((el) => el.getBoundingClientRect().right > width + 1)
        .slice(0, 6)
        .map((el) => `${el.tagName}.${el.className}`);
    });
    expect(overflow, path).toEqual([]);
    const covered = await page.evaluate(() => {
      const bar = document.querySelector('.thumb')!.getBoundingClientRect();
      const links = [...document.querySelectorAll('footer a')];
      return links.some((link) => {
        const box = link.getBoundingClientRect();
        return box.bottom > bar.top + 1 && box.top < bar.bottom;
      });
    });
    expect(covered, path).toBeFalsy();
  }
});

test('each page sends its own WhatsApp message', async ({ page }) => {
  const message = async (path: string) => {
    await page.goto(path);
    const href = await page.locator('.thumb a.wa').getAttribute('href');
    return decodeURIComponent(href!.split('text=')[1]);
  };
  expect(await message('/day/')).toContain('day-long package');
  expect(await message('/eat/')).toContain('table');
  expect(await message('/location/')).toContain('directions');
  expect(await message('/corporate/')).toContain('office day out');
  expect(await message('/')).toContain('Dates:');
  await page.goto('/day/');
  expect(await page.locator('.top .enq').getAttribute('href')).toContain('https://wa.me/');
});

test('the Google rating links to the listing and is not counted as directions', async ({ page }) => {
  await page.goto('/');
  const rating = page.locator('footer .rating a');
  await expect(rating).toContainText('on Google from');
  expect(await rating.getAttribute('data-ev')).toBe('reviews');
  await expect(page.locator('.hero-price')).toContainText('Stays from');
  await page.goto('/bn/');
  await expect(page.locator('footer .rating a')).toContainText('রেটিং');
});

test('the photo viewer steps through the photos', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/stay/shornali/');
  await page.locator('.strip a').first().click();
  const dialog = page.locator('#lb');
  await expect(dialog).toBeVisible();
  const first = await dialog.locator('img').getAttribute('src');
  await dialog.locator('.lb-next').click();
  expect(await dialog.locator('img').getAttribute('src')).not.toBe(first);
  await expect(dialog.locator('.lb-count')).toContainText('2 /');
  await page.keyboard.press('ArrowLeft');
  expect(await dialog.locator('img').getAttribute('src')).toBe(first);
  await page.goto('/gallery/');
  const tile = await page.locator('.gal a.ph').first().getAttribute('href');
  expect(tile).toMatch(/\.avif$/);
});
