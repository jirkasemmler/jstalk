import { CasesResponseSchema } from '@jstalk/contract';
import type { Page } from '@playwright/test';
import { expect, routeJson, signInAs, test } from '../support';

const EVA = { email: 'eva@jstalk.test', password: 'eva-demo-2026' };

async function submitSignIn(page: Page, email: string, password: string) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

test('AC1 · no session: / lands on the sign-in page', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByText('JSTalk', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Email')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
    'href',
    '/sign-up',
  );
});

test('AC2 · no session: a customer page lands on the sign-in page', async ({ page }) => {
  await page.goto('/customers/cus_x');
  await expect(page).toHaveURL(/\/sign-in$/);
});

test('AC3 · no session: the API answers a JSON 401, not a redirect', async ({ request }) => {
  const response = await request.get('/api/v1/cases', { maxRedirects: 0 });
  expect(response.status()).toBe(401);
  expect(response.headers()['content-type']).toContain('application/json');
  expect(((await response.json()) as { error: { code: string } }).error.code).toBe(
    'unauthenticated',
  );
});

test('AC4 · Eva signs in, lands on / and the header shows her name and Sign out', async ({
  page,
}) => {
  await page.goto('/sign-in');
  await submitSignIn(page, EVA.email, EVA.password);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('banner')).toContainText('Eva Nováková');
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
});

test('AC5 · a wrong password shows an Alert, keeps the email and clears the password', async ({
  page,
}) => {
  await page.goto('/sign-in');
  await submitSignIn(page, EVA.email, 'not-her-password');
  await expect(page.locator('section').getByRole('alert')).toBeVisible();
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByLabel('Email')).toHaveValue(EVA.email);
  await expect(page.getByLabel('Password')).toHaveValue('');
});

test('AC6 · a new operator signs up and lands on / with the new name in the header', async ({
  page,
}) => {
  const stamp = Date.now();
  await page.goto('/sign-up');
  await page.getByLabel('Name').fill(`Test Operator ${stamp}`);
  await page.getByLabel('Email').fill(`operator-${stamp}@jstalk.test`);
  await page.getByLabel('Password').fill('a-long-enough-password');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('banner')).toContainText(`Test Operator ${stamp}`);
});

test('AC7 · signing up with a seeded email shows an Alert and signs no one in', async ({
  page,
}) => {
  await page.goto('/sign-up');
  await page.getByLabel('Name').fill('Second Eva');
  await page.getByLabel('Email').fill(EVA.email);
  await page.getByLabel('Password').fill('a-long-enough-password');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.locator('section').getByRole('alert')).toBeVisible();
  await expect(page).toHaveURL(/\/sign-up$/);
  await page.goto('/');
  await expect(page).toHaveURL(/\/sign-in$/);
});

test('AC8 · neither auth page has a password reset link', async ({ page }) => {
  for (const path of ['/sign-in', '/sign-up']) {
    await page.goto(path);
    await expect(page.getByRole('button').first()).toBeVisible();
    await expect(page.getByText(/forgot|reset/i)).toHaveCount(0);
  }
});

test('AC9 · Sign out lands on /sign-in and / leads back there', async ({ page }) => {
  await signInAs(page, 'eva');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.goto('/');
  await expect(page).toHaveURL(/\/sign-in$/);
});

test('AC10 · signed in, /sign-in and /sign-up redirect to /', async ({ page }) => {
  await signInAs(page, 'eva');
  await page.goto('/sign-in');
  await expect(page).toHaveURL(/\/$/);
  await page.goto('/sign-up');
  await expect(page).toHaveURL(/\/$/);
});

test('AC11 · a cookie that is not a valid session ends on /sign-in with no loop', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    { name: 'better-auth.session_token', value: 'not-a-session.invalid', url: baseURL! },
  ]);
  await page.goto('/');
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByLabel('Email')).toBeVisible();

  await page.goto('/sign-in');
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByLabel('Email')).toBeVisible();
});

test('AC15 · the sign-in page and Sign out work by keyboard, with a focus ring', async ({
  page,
}) => {
  await page.goto('/sign-in');
  const ringOf = (locator: ReturnType<Page['locator']>) =>
    locator.evaluate((el) => getComputedStyle(el).boxShadow);

  await page.keyboard.press('Tab');
  const email = page.getByLabel('Email');
  await expect(email).toBeFocused();
  expect(await ringOf(email)).not.toBe('none');
  await page.keyboard.type(EVA.email);

  await page.keyboard.press('Tab');
  const password = page.getByLabel('Password');
  await expect(password).toBeFocused();
  expect(await ringOf(password)).not.toBe('none');
  await page.keyboard.type(EVA.password);

  await page.keyboard.press('Tab');
  const submit = page.getByRole('button', { name: 'Sign in' });
  await expect(submit).toBeFocused();
  expect(await ringOf(submit)).not.toBe('none');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/$/);

  const signOut = page.getByRole('button', { name: 'Sign out' });
  for (const name of ['Work list', 'Customers']) {
    await page.keyboard.press('Tab');
    await expect(page.getByRole('banner').getByRole('link', { name })).toBeFocused();
  }
  await page.keyboard.press('Tab');
  await expect(signOut).toBeFocused();
  expect(await ringOf(signOut)).not.toBe('none');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/sign-in$/);
});

test('AC16 · @jstalk/ui is wired: token background, own font, no foreign font request', async ({
  page,
  baseURL,
}) => {
  const fontRequests: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'font') fontRequests.push(request.url());
  });
  await page.goto('/sign-in');
  await page.evaluate(() => document.fonts.ready);

  const { card, token, family, loaded } = await page.evaluate(() => {
    const section = document.querySelector('section')!;
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'var(--color-surface-raised)';
    document.body.append(probe);
    const token = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return {
      card: getComputedStyle(section).backgroundColor,
      token,
      family: getComputedStyle(document.body).fontFamily,
      loaded: [...document.fonts].some(
        (f) => f.family.includes('Atkinson Hyperlegible Next') && f.status === 'loaded',
      ),
    };
  });
  expect(token).not.toBe('rgba(0, 0, 0, 0)');
  expect(card).toBe(token);
  expect(family).toContain('Atkinson Hyperlegible Next');
  expect(loaded).toBe(true);
  expect(fontRequests.length).toBeGreaterThan(0);
  for (const url of fontRequests) expect(new URL(url).origin).toBe(new URL(baseURL!).origin);
});

test('AC17 · signInAs returns the seeded id and name; routeJson checks the body against its schema', async ({
  page,
}) => {
  await expect(
    routeJson(page, '/api/v1/cases', CasesResponseSchema, { cases: 'nope' }),
  ).rejects.toThrow();

  const eva = await signInAs(page, 'eva');
  expect(eva.name).toBe('Eva Nováková');
  expect(eva.id.length).toBeGreaterThan(0);

  await routeJson(page, '/api/v1/cases', CasesResponseSchema, { cases: [] });
  const answered = await page.evaluate(async () => {
    const response = await fetch('/api/v1/cases');
    return { status: response.status, body: (await response.json()) as unknown };
  });
  expect(answered.status).toBe(200);
  expect(CasesResponseSchema.parse(answered.body)).toEqual({ cases: [] });
});

test('the links between the sign-in and sign-up pages navigate on the client', async ({ page }) => {
  await page.goto('/sign-in');
  // A marker on window survives a client-side navigation and is lost by a full page load.
  await page.evaluate(() => {
    (window as unknown as { __softNav: boolean }).__softNav = true;
  });
  await page.getByRole('link', { name: 'Create an account' }).click();
  await expect(page).toHaveURL(/\/sign-up$/);
  await expect(page.getByRole('heading', { name: 'Create account' })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { __softNav?: boolean }).__softNav)).toBe(
    true,
  );
});
