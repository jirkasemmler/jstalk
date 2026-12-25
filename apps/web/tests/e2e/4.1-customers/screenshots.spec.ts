import { expect, signInAs, test } from '../support';

const WIDTHS = [1280, 1024] as const;
const dir = 'tests/e2e/4.1-customers/screenshots';

// Run with SCREENSHOTS=1 to retake the PNGs. They show the seeded data from the real API.
test.skip(!process.env.SCREENSHOTS, 'screenshots are retaken only with SCREENSHOTS=1');

for (const width of WIDTHS) {
  test(`customers at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await signInAs(page, 'eva');
    await page.goto('/customers');
    await expect(page.getByRole('link', { name: 'Marek Novák' })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${dir}/customers-${width}.png`, fullPage: true });
  });
}
