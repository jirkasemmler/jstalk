import { expect, test } from '@playwright/test';
import { signInAs } from '../support';

test('the placeholder page renders for a signed-in operator', async ({ page }) => {
  await signInAs(page, 'eva');
  await expect(page.getByRole('heading', { name: 'JSTalk' })).toBeVisible();
});

test('AC16 · Swagger UI renders and lists the 13 operations', async ({ page }) => {
  await page.goto('/api/docs');
  await expect(page.getByRole('heading', { name: /JSTalk API/ })).toBeVisible();
  await expect(page.locator('.opblock')).toHaveCount(13);
  await expect(page.locator('.opblock-summary-path', { hasText: '/api/v1/calls' })).toBeVisible();
});
