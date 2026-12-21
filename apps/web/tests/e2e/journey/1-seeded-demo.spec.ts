import { SummaryResponseSchema } from '@jstalk/contract';
import { expect, signInAs, test } from '../support';
import { block, customerIdByNumber, rowsFor } from './helpers';

// Build task section 8: what the seeded demo shows, checked on the real app. Read-only, and
// independent of the data other journeys add, so it holds on a reused database as well.

const ANNA = '+48601234567';
const PETR = '+420602345678';
const MAREK = '+48698111222';
const OLA = '+48733444555';

test.beforeEach(async ({ page }) => {
  await signInAs(page, 'eva');
});

test('Anna’s three missed calls are one waiting customer', async ({ page }) => {
  const id = customerIdByNumber(ANNA);
  await page.goto('/');
  await expect(block(page, 'Nobody owns').getByText('Anna Kowalska')).toBeVisible();
  await expect(page.getByText('Anna Kowalska')).toHaveCount(1);
  await expect(rowsFor(page, id)).toHaveCount(1);
  await expect(rowsFor(page, id)).toContainText('3 calls');
  await expect(block(page, 'Nobody owns')).toContainText('Take');

  await page.goto(`/customers/${id}`);
  const caseBox = page.getByRole('region', { name: 'Open case' });
  await expect(caseBox).toBeVisible();
  await expect(page.locator('li[data-kind="call"]').filter({ hasText: 'Missed' })).toHaveCount(3);
  await expect(page.getByText('Another call joined the case')).toHaveCount(2);
});

test('the short answered call counts as resolved in the call log while the case stays open', async ({
  page,
}) => {
  const id = customerIdByNumber(PETR);
  const response = await page.request.get('/api/v1/summary');
  const summary = SummaryResponseSchema.parse(await response.json());
  expect(summary.callLog.answeredCalls).toBe(3);
  expect(summary.callLog.resolvedMissedCalls).toBe(1);

  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Call log versus reality' })).toContainText(
    '1 counted as resolved',
  );
  // Reality: the customer still waits, and Eva owns the case.
  await expect(rowsFor(page, id)).toHaveCount(1);
  await expect(block(page, 'Mine').getByText('Petr Dvořák')).toBeVisible();

  await page.goto(`/customers/${id}`);
  await expect(page.getByRole('region', { name: 'Open case' })).toBeVisible();
  const answered = page.locator('li[data-kind="call"]').filter({ hasText: 'Answered' });
  await expect(answered).toHaveCount(1);
  await expect(answered).toContainText('Eva Nováková');
  await expect(answered).toContainText('call me in 15 min');
});

test('the call solved on the first touch has no open case', async ({ page }) => {
  const id = customerIdByNumber(MAREK);
  await page.goto('/');
  await expect(block(page, 'Nobody owns').getByText('Anna Kowalska')).toBeVisible();
  await expect(rowsFor(page, id)).toHaveCount(0);
  await expect(page.getByText('Marek Novák')).toHaveCount(0);

  await page.goto(`/customers/${id}`);
  await expect(page.getByRole('region', { name: 'No open case' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Open case', exact: true })).toHaveCount(0);
  await expect(page.getByText('delivery date confirmed')).toBeVisible();
});

test('an operator owns the seeded promise', async ({ page }) => {
  const id = customerIdByNumber(OLA);
  await page.goto('/');
  const row = rowsFor(page, id);
  await expect(block(page, 'Colleagues').getByText('Ola Wiśniewska')).toBeVisible();
  await expect(row).toContainText('Tomáš Svoboda');
  await expect(row).toContainText('check whether the fabric sample is in stock');

  await page.goto(`/customers/${id}`);
  const caseBox = page.getByRole('region', { name: 'Open case' });
  await expect(caseBox).toContainText('Tomáš Svoboda');
  await expect(caseBox).toContainText('check whether the fabric sample is in stock');
});
