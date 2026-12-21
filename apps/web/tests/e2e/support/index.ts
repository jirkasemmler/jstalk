import { ErrorResponseSchema } from '@jstalk/contract';
import { expect, test as base, type Page } from '@playwright/test';
import type { ZodType } from 'zod';

/**
 * `test` with a client address of its own per test. Better Auth limits sign-in and sign-up to a
 * few requests per address in production mode, and one run signs in many times. Leaf specs import
 * `test` and `expect` from here.
 */
export const test = base.extend<{ clientAddress: string }>({
  clientAddress: [
    async ({ context }, use) => {
      const octet = () => Math.floor(Math.random() * 254) + 1;
      const address = `10.${octet()}.${octet()}.${octet()}`;
      await context.setExtraHTTPHeaders({ 'x-forwarded-for': address });
      await use(address);
    },
    { auto: true },
  ],
});
export { expect };

const SEEDED = {
  eva: { email: 'eva@jstalk.test', password: 'eva-demo-2026' },
  tomas: { email: 'tomas@jstalk.test', password: 'tomas-demo-2026' },
} as const;

export type SeededOperator = keyof typeof SEEDED;

/**
 * Signs in a seeded operator through the sign-in page and returns `{ id, name }` from the
 * session. Leaves use `id` as the viewer id in their fixtures.
 */
export async function signInAs(
  page: Page,
  who: SeededOperator,
): Promise<{ id: string; name: string }> {
  const { email, password } = SEEDED[who];
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/$/);

  const response = await page.request.get('/api/auth/get-session');
  const session = (await response.json()) as { user: { id: string; name: string } };
  return { id: session.user.id, name: session.user.name };
}

/**
 * Answers `path` (a pathname, or a pathname with a query string) with `body` as JSON. The body is
 * parsed with `schema` first, so a fixture that breaks the contract fails the test before the
 * page loads. With a status of 400 or more the body is parsed with the contract's error schema. The original `body` is what the page receives. With `method`, other
 * methods on the same path fall through to the next handler.
 */
export async function routeJson<T>(
  page: Page,
  path: string,
  schema: ZodType<T>,
  body: unknown,
  status = 200,
  method?: string,
): Promise<void> {
  (status >= 400 ? ErrorResponseSchema : schema).parse(body);
  const withQuery = path.includes('?');
  await page.route(
    (url) => (withQuery ? url.pathname + url.search : url.pathname) === path,
    (route) =>
      method && route.request().method() !== method.toUpperCase()
        ? route.fallback()
        : route.fulfill({
            status,
            contentType: 'application/json',
            body: JSON.stringify(body),
          }),
  );
}
