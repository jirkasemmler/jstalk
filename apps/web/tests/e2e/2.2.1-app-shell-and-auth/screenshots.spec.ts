import { expect, signInAs, test } from '../support';

const WIDTHS = [1280, 1024] as const;
const dir = 'tests/e2e/2.2.1-app-shell-and-auth/screenshots';

// Run with SCREENSHOTS=1 to retake the PNGs.
test.skip(!process.env.SCREENSHOTS, 'screenshots are retaken only with SCREENSHOTS=1');

for (const width of WIDTHS) {
  test(`screenshots at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });

    await page.goto('/sign-in');
    await expect(page.getByLabel('Email')).toBeVisible();
    await page.screenshot({ path: `${dir}/sign-in-${width}.png` });

    await page.getByLabel('Email').fill('eva@jstalk.test');
    await page.getByLabel('Password').fill('wrong-password');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.locator('section').getByRole('alert')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeEnabled();
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${dir}/sign-in-error-${width}.png` });

    await page.goto('/sign-up');
    await expect(page.getByLabel('Name')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create account' })).toBeEnabled();
    await page.screenshot({ path: `${dir}/sign-up-${width}.png` });

    await signInAs(page, 'eva');
    await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
    await page.screenshot({ path: `${dir}/app-header-${width}.png` });
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/sign-in$/);
  });
}
