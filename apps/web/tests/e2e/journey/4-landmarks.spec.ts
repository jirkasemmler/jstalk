import { expect, signInAs, test } from '../support';
import { customerIdByNumber } from './helpers';

// One <main> landmark per page, in the app layout and in the auth layout.

test('the sign-in and sign-up pages have exactly one main landmark', async ({ page }) => {
  for (const path of ['/sign-in', '/sign-up']) {
    await page.goto(path);
    await expect(page.getByRole('main')).toHaveCount(1);
  }
});

test('the work list and the customer page have exactly one main landmark', async ({ page }) => {
  await signInAs(page, 'eva');
  await expect(page.getByRole('heading', { name: 'Work list', level: 1 })).toBeVisible();
  await expect(page.getByRole('main')).toHaveCount(1);

  await page.goto(`/customers/${customerIdByNumber('+48601234567')}`);
  await expect(page.getByRole('region', { name: 'Open case' })).toBeVisible();
  await expect(page.getByRole('main')).toHaveCount(1);
});
