import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { PAGES } from './pages';

test('axe finds no serious issues', async ({ page }) => {
  const failures: string[] = [];
  for (const path of PAGES) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((item) => item.impact === 'serious' || item.impact === 'critical');
    if (serious.length) {
      failures.push(`${path}: ${serious.map((item) => item.id).join(', ')}`);
    }
  }
  expect(failures, failures.join('\n')).toEqual([]);
});

test('tap targets on the phone header and booking bar are at least 48px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const small = await page.locator('.thumb a, .enq, .menu summary, .quick a').evaluateAll((nodes) =>
    nodes
      .map((node) => {
        const box = node.getBoundingClientRect();
        return { text: (node.textContent || '').trim().slice(0, 24), w: box.width, h: box.height };
      })
      .filter((box) => box.w < 48 || box.h < 48),
  );
  expect(small).toEqual([]);
});
