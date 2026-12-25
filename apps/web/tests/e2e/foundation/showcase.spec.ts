import { expect, test } from '@playwright/test';

/** Served by the built app from its public folder, without a session. */
for (const address of ['/api/docs/ui', '/api/docs/ui/']) {
  test(`the design system showcase opens at ${address} with all its files`, async ({ page }) => {
    const problems: string[] = [];
    const files: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`));
    page.on('response', (response) => {
      const url = new URL(response.url());
      files.push(url.pathname);
      if (response.status() >= 400) problems.push(`${response.status()} ${url.href}`);
    });

    await page.goto(address);
    await expect(page).toHaveURL(/\/api\/docs\/ui$/);
    await expect(page.getByRole('heading', { name: 'Showcase', level: 1 })).toBeVisible();
    for (const id of ['tokens', 'base', 'domain', 'providers']) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
    await page.evaluate(() => document.fonts.ready);

    expect(problems).toEqual([]);
    for (const type of ['.js', '.css', '.woff2']) {
      expect(files.some((file) => file.startsWith('/api/docs/ui/') && file.endsWith(type))).toBe(
        true,
      );
    }
    expect(
      files.filter((file) => file.startsWith('/api/v1') || file.startsWith('/api/auth')),
    ).toEqual([]);
  });
}

test('a direct link to one component works, also after a reload', async ({ page }) => {
  await page.goto('/api/docs/ui#component-CaseRow');
  await expect(page.locator('#component-CaseRow')).toBeInViewport();
  await page.reload();
  await expect(page.locator('#component-CaseRow')).toBeInViewport();
});

test('the API docs still work and link to the showcase; unknown files answer 404', async ({
  page,
}) => {
  await page.goto('/api/docs');
  await expect(page.locator('.opblock').first()).toBeVisible();
  await page.getByRole('link', { name: 'Design system showcase' }).click();
  await expect(page.getByRole('heading', { name: 'Showcase', level: 1 })).toBeVisible();
  expect((await page.request.get('/api/openapi.json')).status()).toBe(200);
  expect((await page.request.get('/api/docs/ui/assets/missing.js')).status()).toBe(404);
  expect((await page.request.get('/api/v1/cases')).status()).toBe(401);
});
