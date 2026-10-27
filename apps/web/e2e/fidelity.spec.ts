import { test } from '@playwright/test';
import { mockSchoolApi, open, PRINCIPAL_ME } from './support/wave-e';
import { homeHandler } from './support/home';

// Fidelity captures for the side-by-side check against the approved mockups
// (.claude/skills/asms-polaris-ui/references/fidelity-checklist.md). Not an assertion: a person
// compares the pictures. Opt in with ASMS_CAPTURE=1; the PNGs land in test-results/fidelity/.
// Pixel baselines (toHaveScreenshot) are added per mocked-up screen, generated on Linux so CI
// can compare them.
test.skip(!process.env.ASMS_CAPTURE, 'set ASMS_CAPTURE=1 to capture fidelity screenshots');

const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
];

for (const size of SIZES) {
  test(`empty shell at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size);
    await mockSchoolApi(page, {
      me: PRINCIPAL_ME,
      handler: ({ method, path }) =>
        method === 'GET' && path === '/me/inbox'
          ? { status: 200, body: { data: [], page: 1, limit: 25, total: 0 } }
          : undefined,
    });
    await open(page, '/inbox');
    await page.screenshot({ path: `test-results/fidelity/shell-${size.width}.png` });
  });
}

for (const size of SIZES) {
  test(`home at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size);
    await mockSchoolApi(page, { me: PRINCIPAL_ME, handler: homeHandler() });
    await open(page, '/');
    await page.screenshot({ path: `test-results/fidelity/home-${size.width}.png` });
  });
}
