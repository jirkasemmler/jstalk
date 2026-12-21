import { expect, signInAs, test } from '../support';

const WIDTHS = [1280, 1024] as const;
const dir = 'tests/e2e/2.2.2-work-list/screenshots';

// Run with SCREENSHOTS=1 to retake the PNGs. They show the seeded data from the real API.
test.skip(!process.env.SCREENSHOTS, 'screenshots are retaken only with SCREENSHOTS=1');

for (const width of WIDTHS) {
  test(`work list at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await signInAs(page, 'eva');
    await expect(
      page.getByRole('region', { name: 'Nobody owns' }).getByRole('row').first(),
    ).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${dir}/work-list-${width}.png`, fullPage: true });
  });
}
