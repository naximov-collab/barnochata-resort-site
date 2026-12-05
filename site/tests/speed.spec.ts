import crypto from 'node:crypto';
import { expect, test } from '@playwright/test';

for (const path of ['/', '/day/', '/stay/mitali/', '/bn/']) {
  test(`speculation rules on ${path} are valid and allowed by CSP`, async ({ page }) => {
    const blocked: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error' && /Content Security Policy/.test(message.text())) blocked.push(message.text());
    });
    const response = await page.goto(path);
    const rules = await page.locator('script[type="speculationrules"]').evaluateAll((nodes) => nodes.map((node) => node.textContent || ''));
    expect(rules).toHaveLength(1);
    const parsed = JSON.parse(rules[0]);
    expect(parsed.prerender[0].eagerness).toBe('moderate');
    const hash = crypto.createHash('sha256').update(rules[0]).digest('base64');
    const csp = (await response!.allHeaders())['content-security-policy'];
    expect(csp).toMatch(new RegExp(`script-src [^;]*'sha256-${hash.replace(/[+/]/g, '\\$&')}'`));
    expect(blocked).toEqual([]);
  });
}

// Prerendering itself is switched off in Playwright's browser, so it is checked by hand in a real
// browser after each deploy (performance navigation entry: activationStart > 0).

test('a prerendered page loads no speed beacon until it is opened', async ({ page }) => {
  // The beacon only loads on the live hostname, so barnochata.com is served from the local build.
  await page.route('https://barnochata.com/**', async (route) => {
    const url = route.request().url().replace('https://barnochata.com', 'http://127.0.0.1:4173');
    await route.fulfill({ response: await route.fetch({ url }) });
  });
  const beacons: string[] = [];
  await page.route('https://static.cloudflareinsights.com/**', (route) => {
    beacons.push(route.request().url());
    return route.fulfill({ body: '', contentType: 'application/javascript' });
  });
  await page.addInitScript(() => {
    let hidden = true;
    Object.defineProperty(document, 'prerendering', { configurable: true, get: () => hidden });
    (window as unknown as { activate: () => void }).activate = () => {
      hidden = false;
      document.dispatchEvent(new Event('prerenderingchange'));
    };
  });
  await page.goto('https://barnochata.com/day/');
  await page.waitForLoadState('load');
  await page.waitForTimeout(2500);
  expect(beacons).toEqual([]);
  await page.evaluate(() => (window as unknown as { activate: () => void }).activate());
  await expect.poll(() => beacons.length, { timeout: 5000 }).toBe(1);
});

test('iPhone icons at the site root', async ({ request }) => {
  for (const path of ['/apple-touch-icon.png', '/apple-touch-icon-precomposed.png']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
  }
});
