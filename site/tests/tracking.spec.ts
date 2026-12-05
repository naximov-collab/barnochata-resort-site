import { expect, test, type Page } from '@playwright/test';

type Tap = { n: string; l: string; p: string };

// Records every tap beacon site.js sends to /e, and answers it like the Worker does.
async function watchTaps(page: Page) {
  await page.addInitScript(() => {
    const sent: unknown[] = [];
    (window as unknown as { taps: unknown[] }).taps = sent;
    const original = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url: string | URL, data?: BodyInit | null) => {
      sent.push({ url: String(url), data: typeof data === 'string' ? JSON.parse(data) : null });
      return original(url, data);
    };
  });
  await page.route('**/e', (route) => route.fulfill({ status: 204 }));
}
const taps = (page: Page) =>
  page.evaluate(() => (window as unknown as { taps: { url: string; data: Tap }[] }).taps);

// Stops the navigation itself and records whether the site script held the click.
async function watchClicks(page: Page) {
  await page.evaluate(() => {
    (window as unknown as { held: boolean[] }).held = [];
    window.addEventListener('click', (event) => {
      (window as unknown as { held: boolean[] }).held.push(event.defaultPrevented);
      event.preventDefault();
    });
  });
}
const held = (page: Page) => page.evaluate(() => (window as unknown as { held: boolean[] }).held);

test('no page loads anything from Google', async ({ page }) => {
  const google: string[] = [];
  page.on('request', (request) => {
    if (/google(tagmanager|-analytics)\.com|analytics\.google\.com/.test(request.url())) google.push(request.url());
  });
  for (const path of ['/', '/day/', '/stay/mitali/', '/bn/']) {
    await page.goto(path);
    await page.mouse.move(200, 200);
    await page.mouse.down();
    await page.mouse.up();
  }
  await page.waitForTimeout(4500);
  expect(google).toEqual([]);
});

test('computer: a WhatsApp click is counted and never held', async ({ page }) => {
  await watchTaps(page);
  await page.goto('/day/');
  await watchClicks(page);
  await page.locator('.book a[href^="https://wa.me/"]').first().click();
  expect(await held(page)).toEqual([false]);
  expect(await taps(page)).toEqual([{ url: '/e', data: { n: 'whatsapp', l: 'booking', p: '/day/' } }]);
});

test('computer: a WhatsApp click opens WhatsApp straight away', async ({ page }) => {
  await watchTaps(page);
  await page.route('https://wa.me/**', (route) => route.fulfill({ body: '<title>wa</title>', contentType: 'text/html' }));
  await page.goto('/day/');
  const started = Date.now();
  await page.locator('.book a[href^="https://wa.me/"]').first().click();
  await page.waitForURL(/wa\.me/, { timeout: 1500 });
  expect(Date.now() - started).toBeLessThan(1500);
});

test('call and email links are counted', async ({ page }) => {
  await watchTaps(page);
  await page.goto('/contact/');
  await watchClicks(page);
  await page.locator('footer a[href^="tel:"]').first().click();
  await page.locator('footer a[href^="mailto:"]').first().click();
  expect((await taps(page)).map((tap) => [tap.data.n, tap.data.l])).toEqual([['call', 'footer'], ['email', 'footer']]);
});

test('ordinary page links are not counted', async ({ page }) => {
  await watchTaps(page);
  await page.goto('/');
  await watchClicks(page);
  await page.locator('footer nav a[href="/day/"]').first().click();
  expect(await taps(page)).toEqual([]);
});

test.describe('phone', () => {
  test.use({ viewport: { width: 412, height: 915 }, screen: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true });

  test('a WhatsApp tap on the bottom bar is counted and never held', async ({ page }) => {
    await watchTaps(page);
    await page.goto('/day/');
    await watchClicks(page);
    await page.locator('.thumb a[href^="https://wa.me/"]').first().tap();
    expect(await held(page)).toEqual([false]);
    expect((await taps(page)).map((tap) => tap.data)).toEqual([{ n: 'whatsapp', l: 'mobile_bar', p: '/day/' }]);
  });

  for (const path of ['/', '/day/', '/stay/sreenagor/', '/stay/mitali/', '/family/', '/gallery/']) {
    test(`one top photo download on ${path}`, async ({ page }) => {
      const files: string[] = [];
      page.on('request', (request) => {
        if (/\/i\/[^/]+\.(avif|webp)$/.test(request.url())) files.push(new URL(request.url()).pathname);
      });
      await page.goto(path);
      await page.waitForLoadState('load');
      const hero = await page.locator('.hero picture img').evaluate((img: HTMLImageElement) => new URL(img.currentSrc).pathname);
      const stem = hero.replace(/-[a-z]+\.[0-9a-f]+\.(avif|webp)$/, '-');
      const same = [...new Set(files.filter((file) => file.startsWith(stem)))];
      expect(same, `${path}: ${same.join(', ')}`).toEqual([hero]);
    });
  }
});
