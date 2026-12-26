import { expect, signInAs, test } from '../support';

/** Half a laptop screen: 640 px is the narrowest supported window, 890 px half of a 1780 px one. */
for (const width of [640, 800, 890]) {
  test(`every page fits a window ${width} px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const fits = async () =>
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
        page.url(),
      ).toBeLessThanOrEqual(0);

    await page.goto('/sign-in');
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeInViewport({ ratio: 1 });
    await fits();

    await signInAs(page, 'eva');
    const anna = page.getByRole('row', { name: /Anna Kowalska/ });
    await expect(anna.getByRole('button', { name: 'Take' })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: 'Sign out' })).toBeInViewport({ ratio: 1 });
    await fits();
    const name = (await anna.getByRole('link', { name: 'Anna Kowalska' }).boundingBox())!;
    const detail = (await anna.getByText('Missed call', { exact: true }).boundingBox())!;
    const row = (await anna.boundingBox())!;
    const wait = (await anna.locator('[data-level]').boundingBox())!;
    expect(Math.abs(wait.height - row.height), 'the wait colour fills the row').toBeLessThanOrEqual(
      1,
    );
    if (width < 800) {
      expect(detail.y).toBeGreaterThan(name.y + name.height);
      expect(detail.x).toBeCloseTo(name.x, 0);
    } else {
      expect(detail.x).toBeGreaterThan(name.x + name.width);
    }

    await anna.getByRole('link', { name: 'Anna Kowalska' }).click();
    await expect(page.getByRole('region', { name: 'Open case' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Close case' })).toBeInViewport({ ratio: 1 });
    await fits();

    await page.goto('/customers');
    await expect(page.getByRole('row', { name: /Marek Novák/ })).toBeVisible();
    await fits();
  });
}
