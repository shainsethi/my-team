import { test as base, expect } from '@playwright/test';

// Every test uses this instead of Playwright's own "test". It fails if the app prints an error, even when the page looks fine.
export const test = base.extend<{ noErrors: undefined }>({
  noErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        const missingPage = message.location().url === page.url() && message.text().includes('404'); // a real server says so
        if (message.type() === 'error' && !missingPage) errors.push(message.text());
      });
      await use(undefined);
      expect(errors, 'errors printed by the app').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
