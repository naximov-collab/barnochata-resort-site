import { expect, test } from '@playwright/test';

test('cottage gallery opens, closes, and works from the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/stay/akashmoni/');
  const thumb = page.locator('.strip a').first();
  await expect(thumb).toBeVisible();
  const before = await page.evaluate(() => performance.getEntriesByType('resource').map((entry) => entry.name));
  expect(before.some((url) => url.includes('/i/r/') && url.endsWith('.avif'))).toBeFalsy();
  await thumb.focus();
  await page.keyboard.press('Enter');
  const dialog = page.locator('#lb');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('img')).toHaveAttribute('src', /\/i\/r\/a01\.avif/);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('gallery works at 320px and in the Facebook in-app browser', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 568 },
    userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/450.0.0.36.86;]',
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto('/stay/shymoli-dipali/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await expect(page.locator('.strip img').first()).toBeVisible();
  await context.close();
});

test('gallery photos are in the page when JavaScript is off', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/stay/mitali/');
  const href = await page.locator('.strip a').first().getAttribute('href');
  expect(href).toMatch(/\/i\/r\/m01\.avif/);
  const count = await page.locator('.strip img[src]').count();
  expect(count).toBeGreaterThan(6);
  await context.close();
});

test('every cottage photo has its own description', async ({ page }) => {
  for (const slug of ['akashmoni', 'banalota', 'mitali', 'nilanjona', 'shornali', 'shymoli-dipali', 'sreenagor']) {
    await page.goto(`/stay/${slug}/`);
    const alts = await page.locator('.strip img').evaluateAll((images) => images.map((img) => img.getAttribute('alt') || ''));
    expect(alts.length, slug).toBeGreaterThan(0);
    expect(alts.every((alt) => alt.split(' ').length >= 4), slug).toBeTruthy();
    expect(new Set(alts).size, slug).toBe(alts.length);
  }
});
