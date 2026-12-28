import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const PORT = 8099;
const onGitHub = Boolean(process.env.CI);
// "web.output" in app.json decides what Expo builds. Expo's own server can't open the pages of a "single" app.
const serve = existsSync('dist/server') ? `npx expo serve dist --port ${PORT}` : `node tests/serve.mjs dist ${PORT}`;

// Opens the finished app the way people use it. "npm run e2e" builds the app first.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: onGitHub ? '100%' : 4,
  forbidOnly: onGitHub,
  timeout: onGitHub ? 60_000 : 30_000, // GitHub's computers are slower
  retries: 0, // a test that only passes the second time is hiding a bug
  reporter: onGitHub ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'en-US',
    timezoneId: 'America/New_York',
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'small phone', use: { viewport: { width: 320, height: 568 }, hasTouch: true } },
    {
      name: 'phone, dark',
      // The browser's bars take a part of the screen.
      use: {
        viewport: { width: 390, height: 664 },
        screen: { width: 390, height: 844 },
        hasTouch: true,
        colorScheme: 'dark',
      },
    },
    // Safari's engine, the one inside every iPhone. It needs Ubuntu, so it only runs on GitHub.
    ...(onGitHub ? [{ name: 'iPhone Safari', use: { ...devices['iPhone 15'] } }] : []),
  ],
  webServer: { command: serve, port: PORT, reuseExistingServer: false },
});
