import { expect, signInAs, test } from '../support';

const WIDTHS = [1280, 1024] as const;
const dir = 'tests/e2e/2.2.3-timeline/screenshots';

// Run with SCREENSHOTS=1 to retake the PNGs. They show the seeded data of the real API.
test.skip(!process.env.SCREENSHOTS, 'screenshots are retaken only with SCREENSHOTS=1');

for (const width of WIDTHS) {
  test(`screenshots at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await signInAs(page, 'eva');
    const response = await page.request.get('/api/v1/cases');
    const { cases } = (await response.json()) as {
      cases: { customer: { id: string; name: string | null } }[];
    };
    for (const name of ['Anna', 'Ola']) {
      const found = cases.find((c) => c.customer.name?.startsWith(name));
      expect(found, `a seeded case for ${name}`).toBeTruthy();
      await page.goto(`/customers/${found!.customer.id}`);
      await expect(page.getByRole('region', { name: 'Open case' })).toBeVisible();
      await expect(page.getByRole('listitem').first()).toBeVisible();
      await page.screenshot({ path: `${dir}/${name.toLowerCase()}-${width}.png`, fullPage: true });
    }
  });
}
