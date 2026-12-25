import {
  CustomersResponseSchema,
  ErrorResponseSchema,
  type CustomerListItem,
} from '@jstalk/contract';
import type { Page } from '@playwright/test';
import { expect, routeJson, signInAs, test } from '../support';

const header = (page: Page, name: string) =>
  page.getByRole('banner').getByRole('link', { name, exact: true });
const table = (page: Page) => page.getByRole('table', { name: 'Customers' });
const search = (page: Page) => page.getByRole('searchbox', { name: 'Search' });

test('4.1 AC4 · search Marek, open his timeline, Back shows the search again', async ({ page }) => {
  await signInAs(page, 'eva');
  await header(page, 'Customers').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Customers' })).toBeVisible();
  await expect(table(page).getByRole('link', { name: 'Anna Kowalska' })).toBeVisible();

  await search(page).fill('marek');
  await expect(page).toHaveURL(/\/customers\?search=marek$/);
  await expect(table(page).getByRole('link')).toHaveText(['Marek Novák']);
  // Anywhere on the row, not only on the name.
  const cell = await table(page)
    .getByRole('row', { name: /Marek/ })
    .getByRole('cell')
    .nth(1)
    .boundingBox();
  await page.mouse.click(cell!.x + 5, cell!.y + cell!.height / 2);
  await expect(page).toHaveURL(/\/customers\/cus_[^/?]+$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Marek Novák' })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/customers\?search=marek$/);
  await expect(search(page)).toHaveValue('marek');
  await expect(table(page).getByRole('link')).toHaveText(['Marek Novák']);

  // The header link starts over.
  await header(page, 'Customers').click();
  await expect(page).toHaveURL(/\/customers$/);
  await expect(search(page)).toHaveValue('');
  await expect(table(page).getByRole('link', { name: 'Anna Kowalska' })).toBeVisible();
});

test('4.1 AC5 · header navigation on every screen, by keyboard, marks the current page', async ({
  page,
}) => {
  await signInAs(page, 'eva');
  const current = async (name: string | null) => {
    for (const link of ['Work list', 'Customers']) {
      if (link === name) await expect(header(page, link)).toHaveAttribute('aria-current', 'page');
      else await expect(header(page, link)).not.toHaveAttribute('aria-current', /.*/);
    }
  };
  const openByKeyboard = async (name: string) => {
    await header(page, name).focus();
    await page.keyboard.press('Enter');
  };

  await current('Work list');
  await openByKeyboard('Customers');
  await expect(page).toHaveURL(/\/customers$/);
  await current('Customers');

  // Tab from the Work list link reaches Customers, with a focus ring.
  await header(page, 'Work list').focus();
  await page.keyboard.press('Tab');
  await expect(header(page, 'Customers')).toBeFocused();
  expect(await header(page, 'Customers').evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe(
    'none',
  );

  await table(page).getByRole('link', { name: 'Anna Kowalska' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Anna Kowalska' })).toBeVisible();
  await current(null);

  await openByKeyboard('Work list');
  await expect(page).toHaveURL(/\/$/);
  await current('Work list');
});

const MAREK: CustomerListItem = {
  id: 'cus_marek',
  phoneNumber: '+48698111222',
  name: 'Marek Novák',
  lastCallAt: null,
  hasOpenCase: false,
};
const answer = (page: Page, path: string, customers: CustomerListItem[]) =>
  routeJson(page, path, CustomersResponseSchema, { customers });
const failure = { error: { code: 'internal_error', message: 'Something broke.' } };

test('4.1 AC6 · no match and no customers', async ({ page }) => {
  await signInAs(page, 'eva');
  await page.goto('/customers?search=nobody');
  await expect(page.getByText('No customer matches “nobody”.')).toBeVisible();

  await answer(page, '/api/v1/customers', []);
  await page.goto('/customers');
  await expect(page.getByText('No customers yet.')).toBeVisible();
});

test('4.1 AC6 · the error state, and Try again recovers', async ({ page }) => {
  await signInAs(page, 'eva');
  await routeJson(page, '/api/v1/customers', ErrorResponseSchema, failure, 500);
  await page.goto('/customers');
  await expect(page.getByRole('alert').filter({ hasText: 'Something broke.' })).toBeVisible();

  await page.unrouteAll();
  await answer(page, '/api/v1/customers', [MAREK]);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(table(page).getByRole('link')).toHaveText(['Marek Novák']);
});

test('4.1 · loading, and an older answer never replaces a newer one', async ({ page }) => {
  await signInAs(page, 'eva');
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(
    (url) => url.pathname === '/api/v1/customers',
    async (route) => {
      const text = new URL(route.request().url()).searchParams.get('search');
      if (text !== 'new') await held;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          customers: [{ ...MAREK, name: text === 'new' ? 'Newer' : 'Older' }],
        }),
      });
    },
  );
  await page.goto('/customers');
  await expect(table(page)).toHaveAttribute('aria-busy', 'true');

  await search(page).fill('new');
  await expect(table(page).getByRole('link')).toHaveText(['Newer']);
  const older = page.waitForResponse((r) => r.url().endsWith('/api/v1/customers'));
  release();
  await older;
  await page.waitForTimeout(200);
  await expect(table(page).getByRole('link')).toHaveText(['Newer']);
});

test('4.1 · the list refreshes when the window gets focus', async ({ page }) => {
  await signInAs(page, 'eva');
  await answer(page, '/api/v1/customers', [MAREK]);
  await page.goto('/customers');
  await expect(table(page).getByRole('link')).toHaveText(['Marek Novák']);

  await page.unrouteAll();
  await answer(page, '/api/v1/customers', [{ ...MAREK, name: 'Marek Nowy' }]);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(table(page).getByRole('link')).toHaveText(['Marek Nowy']);
});

// Page loads are slow here, so the typing pause ends while the next page is still on its way.
for (const { link, url } of [
  { link: 'Anna Kowalska', url: /\/customers\/cus_[^/?]+$/ },
  { link: 'Work list', url: /\/$/ },
]) {
  test(`4.1 · ${link} clicked while typing is followed, and Back keeps the text`, async ({
    page,
  }) => {
    await signInAs(page, 'eva');
    await page.goto('/customers');
    await expect(table(page).getByRole('link', { name: 'Anna Kowalska' })).toBeVisible();
    await page.route(
      (target) => target.searchParams.has('_rsc'),
      async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 400));
        await route.fallback();
      },
    );

    await search(page).fill('ann');
    await page.getByRole('link', { name: link, exact: true }).click();
    await expect(page).toHaveURL(url);

    await page.goBack();
    await expect(page).toHaveURL(/\/customers\?search=ann$/);
    await expect(search(page)).toHaveValue('ann');
    await expect(table(page).getByRole('link')).toHaveText(['Anna Kowalska']);
  });
}
