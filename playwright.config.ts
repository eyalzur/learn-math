import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

// The dev container ships a browser at a fixed path and blocks `playwright install`.
// GitHub's runner is the other way round: nothing at that path, and the browser installed
// where Playwright expects it. Pointing at a path that doesn't exist fails the whole run
// before a single test starts, so the path is used only where it is actually there.
const CONTAINER_CHROMIUM = '/opt/pw-browsers/chromium';
const launchOptions = existsSync(CONTAINER_CHROMIUM)
  ? { executablePath: CONTAINER_CHROMIUM }
  : {};

// What is left here checks the questions themselves (content, explanations, speech), straight from
// the data, with no browser page and so no server. The screens are tested in tests/cloud against the
// real apps (playwright.cloud.config.ts). The old app and its UI specs were removed 2026-12-11
// (docs/features/remove-old-app).
export default defineConfig({
  testDir: './tests/e2e',
  projects: [
    {
      name: 'chromium',
      use: { launchOptions },
    },
  ],
});
