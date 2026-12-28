import { readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';

import { expect, test } from './app';
import { examples } from './pages';

// The addresses of all pages, read from the file names in src/app: "(tabs)/you.tsx" is "/you".
const routes = readdirSync('src/app', { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.tsx') && !file.endsWith('_layout.tsx'))
  .map((file) => `/${file.replace(/\.tsx$/, '')}`.replace(/\/\([^)]+\)/g, '').replace(/\/index$/, '') || '/');

for (const route of routes) {
  for (const address of examples[route] ?? [route]) {
    test(`${address} opens, fits and can be read by everyone`, async ({ page }) => {
      expect(address, `add an example address for ${route} in tests/e2e/pages.ts`).not.toMatch(/[[\]+]/);
      await page.goto(address);
      await expect(page.getByRole('heading').first(), 'a title with accessibilityRole="header"').toBeVisible();

      expect(await page.evaluate(textOffScreen), 'text outside the screen').toEqual([]);

      // The navigation library's own grey. It flashes while a page loads, unless ThemeProvider sets our color.
      const grey = await page
        .locator('div')
        .evaluateAll((all) => all.filter((e) => getComputedStyle(e).backgroundColor === 'rgb(242, 242, 242)').length);
      expect(grey, 'set the background in ThemeProvider, in src/app/_layout.tsx').toBe(0);

      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .disableRules('document-title') // the name on a browser tab, which a phone app doesn't have
        .analyze();
      const found = violations.map(
        (v) => `${v.id}: ${v.help}\n  ${v.nodes.map((n) => n.html.slice(0, 160)).join('\n  ')}`,
      );
      expect(found, 'accessibility problems').toEqual([]);

      // The browser's bar hides when they scroll. The page gets taller, and nothing may move under their finger.
      const places = () =>
        page.locator('[role=checkbox], [role=button], button, a, input, textarea').evaluateAll((all) =>
          all
            .filter((e) => {
              let box = e.parentElement;
              while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
              return box !== null;
            })
            .map((e) => {
              const { x, y } = e.getBoundingClientRect();
              return `${e.textContent || e.getAttribute('aria-label')}: ${Math.round(x)}, ${Math.round(y)}`;
            }),
        );
      const window = page.viewportSize() ?? { width: 0, height: 0 };
      const before = await places();
      await page.setViewportSize({ ...window, height: window.height + 90 });
      await page.waitForTimeout(100); // time to move, if it would
      expect(await places(), 'after the browser’s bar hides').toEqual(before);
      await page.setViewportSize(window);

      // Every tick box changes itself and nothing else, also when all are tapped before the screen is drawn again.
      const boxes = page.getByRole('checkbox');
      const ticked = () => boxes.evaluateAll((all) => all.map((e) => e.getAttribute('aria-checked') === 'true'));
      for (let i = 0; i < (await boxes.count()); i++) {
        const wanted = (await ticked()).map((on, n) => (n === i ? !on : on));
        await boxes.nth(i).click();
        await expect.poll(ticked, `after tapping tick box ${i + 1}`).toEqual(wanted);
      }
      const opposite = (await ticked()).map((on) => !on);
      await boxes.evaluateAll((all) => {
        for (const box of all) (box as HTMLElement).click();
      });
      await expect.poll(ticked, 'after tapping all tick boxes at once').toEqual(opposite);
    });
  }
}

// Runs inside the page. A scroll area hides what is too wide, so this looks at where each text really is.
// Rows that scroll sideways on purpose are fine.
function textOffScreen() {
  const scrollsSideways = (e: Element | null): boolean =>
    e !== null && (/auto|scroll/.test(getComputedStyle(e).overflowX) || scrollsSideways(e.parentElement));
  return [...document.querySelectorAll('body *')]
    .filter((e) => [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()))
    .filter((e) => {
      const { left, right, width } = e.getBoundingClientRect();
      return width > 0 && (left < -1 || right > window.innerWidth + 1) && !scrollsSideways(e);
    })
    .map((e) => e.textContent);
}
