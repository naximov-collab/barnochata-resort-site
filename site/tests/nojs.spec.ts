import { expect, test } from '@playwright/test';
import { PAGES, WA } from './pages';

test('every page can be booked with JavaScript off', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 360, height: 800 },
    userAgent: 'Mozilla/5.0 (Linux; Android 10; Opera Mini/70.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 OPR/70.0',
  });
  const page = await context.newPage();
  for (const path of PAGES) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('h1'), path).toBeVisible();
    const href = await page.locator(`a[href^="${WA}"]`).first().getAttribute('href');
    expect(href, path).toContain('8801700000001');
    await expect(page.locator('.hero img'), path).toBeVisible();
    const photos = await page.locator('img[alt]').count();
    expect(photos, path).toBeGreaterThan(0);
  }
  await context.close();
});
