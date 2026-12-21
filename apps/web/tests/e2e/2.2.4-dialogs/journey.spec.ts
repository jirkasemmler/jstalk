import type { Browser, Page } from '@playwright/test';
import { expect, signInAs, test } from '../support';

// The full demo journey against the real API, with a screenshot of every dialog. It changes the
// seeded data (Anna's case), so it runs only with SCREENSHOTS=1, on a freshly seeded database.
test.skip(!process.env.SCREENSHOTS, 'the journey and its screenshots run only with SCREENSHOTS=1');

const dir = 'tests/e2e/2.2.4-dialogs/screenshots';

async function annaPath(page: Page): Promise<string> {
  const response = await page.request.get('/api/v1/cases');
  const { cases } = (await response.json()) as {
    cases: { customer: { id: string; name: string | null } }[];
  };
  const anna = cases.find((c) => c.customer.name?.startsWith('Anna'));
  expect(anna, 'a seeded case for Anna').toBeTruthy();
  return `/customers/${anna!.customer.id}`;
}

/** Waits out the dialog's open animation, then takes the screenshot. */
async function shot(page: Page, name: string) {
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${dir}/${name}-1280.png` });
}

async function signedIn(browser: Browser, who: 'eva' | 'tomas') {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    baseURL: 'http://localhost:3100',
  });
  const page = await context.newPage();
  await signInAs(page, who);
  return page;
}

test('journey · take, promise, hand over, close as the colleague, reopen', async ({ browser }) => {
  const eva = await signedIn(browser, 'eva');
  const path = await annaPath(eva);

  // Eva takes Anna and logs a promise.
  await eva.goto(path);
  await eva.getByRole('button', { name: 'Take ownership' }).click();
  await expect(eva.getByRole('region', { name: 'Open case' }).getByText('You')).toBeVisible();
  await eva.getByRole('button', { name: 'Log a promise' }).click();
  await eva.getByRole('dialog').getByRole('textbox').fill('Call back with the price');
  await shot(eva, 'promise');
  await eva.getByRole('button', { name: 'Save promise' }).click();
  await expect(eva.getByText('Promise saved')).toBeVisible();
  await expect(eva.getByText('Call back with the price').first()).toBeVisible();

  await eva.getByRole('button', { name: 'Add note' }).click();
  await eva.getByRole('dialog').getByRole('textbox').fill('Prefers email in the afternoon');
  await shot(eva, 'note');
  await eva.getByRole('button', { name: 'Save note' }).click();
  await expect(eva.getByText('Note added')).toBeVisible();

  // Eva hands over to Tomáš.
  await eva.getByRole('button', { name: 'Hand over' }).click();
  await eva.getByRole('dialog').getByRole('combobox').click();
  await expect(eva.getByRole('option', { name: /Eva Nováková/ })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await shot(eva, 'handover');
  await eva.getByRole('option', { name: 'Tomáš Svoboda' }).click();
  await eva.getByRole('dialog').getByRole('button', { name: 'Hand over' }).click();
  await expect(eva).toHaveURL(/\/$/);
  await expect(eva.getByText('Handed over to Tomáš Svoboda')).toBeVisible();

  // Tomáš closes the case.
  const tomas = await signedIn(browser, 'tomas');
  await tomas.goto(path);
  await expect(tomas.getByRole('region', { name: 'Open case' }).getByText('You')).toBeVisible();
  await tomas.getByRole('button', { name: 'Close case' }).click();
  await tomas.getByRole('dialog').getByRole('textbox').fill('Sent the price list');
  await shot(tomas, 'close');
  await tomas.getByRole('button', { name: 'Yes, close' }).click();
  await expect(tomas).toHaveURL(/\/$/);
  await expect(tomas.getByText('Case closed')).toBeVisible();

  // Reopen from the timeline.
  await tomas.goto(path);
  await expect(tomas.getByRole('region', { name: 'No open case' })).toBeVisible();
  await shot(tomas, 'closed');
  await tomas.getByRole('button', { name: 'Reopen' }).click();
  await expect(tomas.getByText('Case reopened')).toBeVisible();
  const box = tomas.getByRole('region', { name: 'Open case' });
  await expect(box).toBeVisible();
  await expect(box.getByText('You')).toBeVisible();
  await shot(tomas, 'reopened');
});
