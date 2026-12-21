import { expect, signInAs, test } from '../support';
import { block, freshNumber, recordCall, rowsFor } from './helpers';

test('a repeat call joins the customer who is already waiting', async ({ page }) => {
  await signInAs(page, 'eva');
  const from = freshNumber();

  const first = await recordCall(page, from, 'missed');
  expect(first.caseEffect).toBe('opened');
  await page.goto('/');
  await expect(rowsFor(page, first.customerId)).toHaveCount(1);
  await expect(rowsFor(page, first.customerId)).toContainText('1 call');

  const second = await recordCall(page, from, 'missed');
  expect(second.customerId).toBe(first.customerId);
  expect(second.caseEffect).toBe('joined');

  // Still one row, now with two calls, in the block where it was.
  await page.goto('/');
  const rows = rowsFor(page, first.customerId);
  await expect(rows).toHaveCount(1);
  await expect(
    block(page, 'Nobody owns').locator(`a[href="/customers/${first.customerId}"]`),
  ).toHaveCount(1);
  await expect(rows).toContainText('2 calls');

  await rows.getByRole('link').click();
  await expect(page.getByText('Another call joined the case')).toHaveCount(1);
  await expect(page.locator('li[data-kind="call"]').filter({ hasText: 'Missed' })).toHaveCount(2);
});
