import { expect, test } from '@playwright/test';

const big = /-(?:1200|1536|1600|2048|2200|3021|3200)\.[0-9a-f]{8}\./;

test('phones keep the current small heroes and grounds files', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const home = await page.locator('.hero img').evaluate((img: HTMLImageElement) => img.currentSrc);
  expect(home).toMatch(/pool-m\./);
  expect(home).not.toMatch(big);
  const homeUrls = await page.evaluate(() => performance.getEntriesByType('resource').map((entry) => entry.name));
  expect(homeUrls.filter((url) => big.test(url))).toEqual([]);
  const preloads = await page.locator('link[rel="preload"][as="image"]').evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('href') || ''),
  );
  expect(preloads.some((href) => big.test(href))).toBeFalsy();
  expect(await page.locator('.hero img').getAttribute('fetchpriority')).toBe('high');

  await page.goto('/stay/shymoli-dipali/');
  const shymoli = await page.locator('.hero img').evaluate((img: HTMLImageElement) => img.currentSrc);
  expect(shymoli).toMatch(/shymoli-[sd]\./);
  expect(shymoli).not.toMatch(big);
  const roomUrls = await page.evaluate(() => performance.getEntriesByType('resource').map((entry) => entry.name));
  expect(roomUrls.filter((url) => /\/i\/r\/[a-z]\d+-(?:l|xl)\./.test(url))).toEqual([]);

  await page.goto('/gallery/');
  const extra = page.locator('a[href*="/i/gallery/extra-"] img').first();
  await extra.scrollIntoViewIfNeeded();
  const extraSrc = await extra.evaluate((img: HTMLImageElement) => img.currentSrc || img.getAttribute('src') || '');
  expect(extraSrc).toMatch(/extra-\d+-400\./);
  expect(extraSrc).not.toMatch(/-xl\./);

  await page.goto('/grounds/');
  for (const name of ['Lilies and the fountains', 'Kitchen garden and paddy', 'Boutique and tea room']) {
    const img = page.locator('figure', { hasText: name }).locator('img');
    await img.scrollIntoViewIfNeeded();
    const src = await img.evaluate((node: HTMLImageElement) => node.currentSrc || node.src);
    expect(src, name).toMatch(/-(400|800)\./);
    expect(src, name).not.toMatch(big);
  }
  const groundsUrls = await page.evaluate(() => performance.getEntriesByType('resource').map((entry) => entry.name));
  expect(groundsUrls.filter((url) => big.test(url))).toEqual([]);
});

test('wide screens can load the sharper hero and grounds files', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const home = await page.locator('.hero img').evaluate((img: HTMLImageElement) => img.currentSrc);
  expect(home).toMatch(/pool-(1600|2200|3200)\./);
  const preloads = await page.locator('link[rel="preload"][as="image"]').evaluateAll((nodes) =>
    nodes.map((node) => ({ href: node.getAttribute('href') || '', media: node.getAttribute('media') || '' })),
  );
  expect(preloads.some((item) => big.test(item.href))).toBeFalsy();

  await page.goto('/policies/');
  const library = await page.locator('.hero img').evaluate((img: HTMLImageElement) => img.currentSrc);
  expect(library).toMatch(/library-(1600|2048)\./);

  await page.goto('/grounds/');
  const lake = page.locator('.place', { has: page.getByRole('heading', { name: 'Lake', exact: true }) });
  const pool = page.locator('.place', { has: page.getByRole('heading', { name: 'Swimming pool', exact: true }) });
  const lakeBox = await lake.boundingBox();
  const poolBox = await pool.boundingBox();
  expect(lakeBox && poolBox && lakeBox.y >= poolBox.y + poolBox.height - 2).toBeTruthy();
  await expect(lake).toContainText('One acre, with a viewing platform');
  await expect(pool).toContainText('Gently sloping to 1.2 m');
  await expect(page.getByRole('heading', { name: /Lilies and the fountains/ })).toBeVisible();
  await expect(page.locator('body')).toContainText('A lily pond with stepping stones, and fountains among the gardens.');
  await expect(page.locator('body')).toContainText('শাপলা ও ফোয়ারা');
  await expect(page.locator('body')).toContainText('এক একরের লেক');
  const lilyImg = page.locator('figure', { hasText: 'Lilies and the fountains' }).locator('img');
  await lilyImg.scrollIntoViewIfNeeded();
  const lilySrc = await lilyImg.evaluate((img: HTMLImageElement) => img.currentSrc);
  expect(lilySrc).toMatch(/lilies-(800|1200|1600|2048)\./);
  expect(lilySrc).not.toContain('lake');

  await page.goto('/gallery/');
  const extra = page.locator('a[href*="/i/gallery/extra-"] img').first();
  await extra.scrollIntoViewIfNeeded();
  await expect.poll(async () => extra.evaluate((img: HTMLImageElement) => img.currentSrc)).toMatch(/extra-\d+-(?:400|800|1200|xl)\./);
  const extraBox = await extra.evaluate((img: HTMLImageElement) => ({
    used: img.getBoundingClientRect().width * (window.devicePixelRatio || 1),
    native: img.naturalWidth,
    src: img.currentSrc,
  }));
  expect(extraBox.used, extraBox.src).toBeLessThanOrEqual(extraBox.native + 1);
  const galleryPreloads = await page.locator('link[rel="preload"][as="image"]').evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('href') || ''),
  );
  expect(galleryPreloads.some((href) => /-xl\./.test(href))).toBeFalsy();
});

test('cottage names in the guide link to their pages', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/stay/');
  const guide = page.locator('.guide');
  await expect(guide.getByRole('link', { name: 'Shornali' })).toHaveAttribute('href', '/stay/shornali/');
  await expect(guide.getByRole('link', { name: 'AkashMoni' })).toHaveAttribute('href', '/stay/akashmoni/');
  await expect(guide.getByRole('link', { name: 'Shymoli & Dipali' })).toHaveAttribute('href', '/stay/shymoli-dipali/');
  await expect(guide.getByRole('link', { name: 'Nilanjona & Noyontara' })).toHaveAttribute('href', '/stay/nilanjona/');
  await expect(guide.getByRole('link', { name: 'Banalota Sheen & Shondha Matoti' })).toHaveAttribute('href', '/stay/banalota/');
  await expect(guide.getByRole('link', { name: 'Sreenagor Kothir' })).toHaveAttribute('href', '/stay/sreenagor/');
  await expect(guide.getByRole('link', { name: 'Mitali Rooms' })).toHaveAttribute('href', '/stay/mitali/');
  await expect(page.getByRole('heading', { name: /Check availability/ })).toBeVisible();
  await expect(page.locator('h2', { hasText: 'Check availability' })).toContainText('কোন কটেজ খালি আছে জেনে নিন');
  await expect(page.locator('body')).toContainText("Tell us your dates. We'll tell you which cottages are free.");
  await guide.getByRole('link', { name: 'Shornali' }).click();
  await expect(page).toHaveURL(/\/stay\/shornali\/$/);
});
