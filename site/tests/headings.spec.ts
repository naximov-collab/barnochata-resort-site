import { expect, test } from '@playwright/test';
import { PAGES } from './pages';

const widths = [320, 390, 1440];

test('display headings stay left-aligned and do not cover the next line', async ({ page }) => {
  const problems: string[] = [];
  for (const width of widths) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 800 });
    for (const path of PAGES) {
      await page.goto(path);
      const hits = await page.evaluate(() => {
        const bad: string[] = [];
        document.querySelectorAll('h1, h2').forEach((heading) => {
          const box = heading.getBoundingClientRect();
          const style = getComputedStyle(heading);
          if (style.textAlign === 'right') bad.push(`${heading.textContent} right`);
          let next: Element | null = heading.nextElementSibling;
          if (!next) {
            let parent: Element | null = heading.parentElement;
            while (parent && !parent.nextElementSibling) parent = parent.parentElement;
            next = parent ? parent.nextElementSibling : null;
          }
          if (!next) return;
          const below = next.getBoundingClientRect();
          const overlapsX = below.left < box.right - 1 && below.right > box.left + 1;
          if (below.height > 0 && overlapsX && below.top < box.bottom - 1) {
            bad.push(`${(heading.textContent || '').trim().slice(0, 40)} overlaps ${next.tagName}`);
          }
        });
        return bad;
      });
      for (const hit of hits) problems.push(`${width} ${path} ${hit}`);
    }
  }
  expect(problems, problems.join('\n')).toEqual([]);
});
