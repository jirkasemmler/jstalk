import { expect, test } from '@playwright/test';

test('the sign-in page links its icons, and they load without a session', async ({ page }) => {
  await page.goto('/sign-in');
  const icons = page.locator('link[rel="icon"], link[rel="apple-touch-icon"]');
  await expect(icons).toHaveCount(3);
  for (const href of await icons.evaluateAll((links) =>
    links.map((link) => (link as HTMLLinkElement).href),
  )) {
    const response = await page.request.get(href, { maxRedirects: 0 });
    expect(response.status(), href).toBe(200);
    expect(response.headers()['content-type'], href).toMatch(/^image\//);
  }
});
