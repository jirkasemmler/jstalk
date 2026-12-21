import { CustomerResponseSchema } from '@jstalk/contract';
import type { Page } from '@playwright/test';
import { expect, test } from '../support';
import { block, freshNumber, recordCall, rowsFor, signedIn } from './helpers';

// The full demo journey (build task section 8) against the real API and a seeded database: a
// missed call arrives, Eva takes it, logs a promise, hands it over, Tomáš closes it, and Eva
// reopens it. It uses a number of its own, so it leaves the seeded customers alone. With SCREENSHOTS=1 it
// also takes a screenshot of every dialog.

const dir = 'tests/e2e/2.2.4-dialogs/screenshots';

/** Waits out the dialog's open animation, then takes the screenshot (only with SCREENSHOTS=1). */
async function shot(page: Page, name: string) {
  if (!process.env.SCREENSHOTS) return;
  const dialog = page.getByRole('dialog');
  if (await dialog.count()) {
    await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  }
  await page.screenshot({ path: `${dir}/${name}-1280.png` });
}

test('journey · take, promise, hand over, close as the colleague, reopen', async ({ browser }) => {
  const eva = await signedIn(browser, 'eva');

  // A missed call from a new number arrives and lands under "Nobody owns".
  const { customerId } = await recordCall(eva, freshNumber(), 'missed');
  const path = `/customers/${customerId}`;
  await eva.goto('/');
  await expect(rowsFor(eva, customerId)).toHaveCount(1);
  await expect(block(eva, 'Nobody owns').locator(`a[href="${path}"]`)).toBeVisible();

  // Eva takes it from the work list: the row moves to "Mine".
  await rowsFor(eva, customerId).getByRole('button', { name: 'Take' }).click();
  await expect(block(eva, 'Mine').locator(`a[href="${path}"]`)).toBeVisible();
  await expect(block(eva, 'Nobody owns').locator(`a[href="${path}"]`)).toHaveCount(0);

  // She opens the timeline and logs a promise.
  await block(eva, 'Mine').locator(`a[href="${path}"]`).click();
  await expect(eva).toHaveURL(path);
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
  await expect(block(eva, 'Colleagues').locator(`a[href="${path}"]`)).toBeVisible();

  // Tomáš closes the case. Before he does, we note what a reopen must give back: the owner and
  // the waiting time.
  const tomas = await signedIn(browser, 'tomas');
  const before = await openCaseOf(tomas, customerId);
  expect(before.owner?.name).toBe('Tomáš Svoboda');
  await tomas.goto(path);
  await expect(tomas.getByRole('region', { name: 'Open case' }).getByText('You')).toBeVisible();
  await tomas.getByRole('button', { name: 'Close case' }).click();
  await tomas.getByRole('dialog').getByRole('textbox').fill('Sent the price list');
  await shot(tomas, 'close');
  await tomas.getByRole('button', { name: 'Yes, close' }).click();
  await expect(tomas).toHaveURL(/\/$/);
  await expect(tomas.getByText('Case closed')).toBeVisible();

  // Eva, not the owner, reopens it from the timeline. The case comes back with its original
  // owner (Tomáš, not Eva) and its original waiting since.
  await eva.goto(path);
  await expect(eva.getByRole('region', { name: 'No open case' })).toBeVisible();
  await shot(eva, 'closed');
  await eva.getByRole('button', { name: 'Reopen' }).click();
  await expect(eva.getByText('Case reopened')).toBeVisible();
  const box = eva.getByRole('region', { name: 'Open case' });
  await expect(box).toBeVisible();
  await expect(box).toContainText('Tomáš Svoboda');
  await expect(box.getByText('You')).toHaveCount(0);
  await shot(eva, 'reopened');

  const after = await openCaseOf(eva, customerId);
  expect(after.id).toBe(before.id);
  expect(after.owner?.name).toBe('Tomáš Svoboda');
  expect(after.openedAt).toBe(before.openedAt);
});

/** The open case of a customer, from the API. */
async function openCaseOf(page: Page, customerId: string) {
  const response = await page.request.get(`/api/v1/customers/${customerId}`);
  expect(response.ok()).toBeTruthy();
  const { openCase } = CustomerResponseSchema.parse(await response.json());
  if (!openCase) throw new Error('The customer has no open case.');
  return openCase;
}
