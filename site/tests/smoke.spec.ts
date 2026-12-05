import { expect, test } from '@playwright/test';

test('home, a cottage and contact render on this browser', async ({ page }) => {
  for (const path of ['/', '/stay/akashmoni/', '/contact/']) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('[lang=bn]').first()).toBeVisible();
    await expect(page.locator('a[href^="https://wa.me/8801700000001"]').first()).toBeVisible();
  }
});
