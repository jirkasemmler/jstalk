import type { Page } from '@playwright/test';
import { block, freshNumber, recordCall } from '../journey/helpers';
import {
  CASE_ID,
  CUSTOMER_ID,
  EVA,
  apiError,
  caseUrl,
  countGets,
  customerResponse,
  customerSequence,
  emptyTimeline,
  holdPost,
  ownedCase,
  postJson,
  recordPosts,
} from '../2.2.4-dialogs/helpers';
import { closedCase } from '../2.2.3-timeline/fixtures';
import { expect, signInAs, test } from '../support';

const PATH = caseUrl(CASE_ID, 'call-backs');

const callable = (owner: { id: string; name: string }) => {
  const c = ownedCase(owner);
  return { ...c, allowedActions: { ...c.allowedActions, callBack: true } };
};

// Run with SCREENSHOTS=1 to retake the PNGs.
async function shot(page: Page, name: string) {
  if (!process.env.SCREENSHOTS) return;
  // The timeline is shot without the toasts, which take longer than the default wait to leave.
  if (name === 'timeline') {
    await expect(page.getByText('Call back recorded')).toHaveCount(0, { timeout: 10_000 });
  }
  await page.waitForTimeout(400); // let the dialog's open animation finish
  for (const width of [1280, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    await page.screenshot({ path: `tests/e2e/4.3-call-back/screenshots/${name}-${width}.png` });
  }
}

test('AC7 · call back against the real API: no answer, then answered', async ({ page }) => {
  await signInAs(page, 'eva');
  const { customerId } = await recordCall(page, freshNumber(), 'missed');
  await page.goto(`/customers/${customerId}`);
  const box = block(page, 'Open case');
  const calls = page.locator('li[data-kind="call"]');
  const dialog = page.getByRole('dialog');

  for (const [button, label, note] of [
    ['No answer', 'Call back, no answer', 'try after lunch'],
    ['Customer answered', 'Call back, answered', 'sent the price'],
  ] as const) {
    await box.getByRole('button', { name: 'Call back' }).click();
    await expect(dialog).toContainText('The call is simulated');
    await dialog.getByRole('textbox').fill(note);
    await shot(page, `dialog-${button === 'No answer' ? 'no-answer' : 'answered'}`);
    await dialog.getByRole('button', { name: button }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText('Call back recorded').first()).toBeVisible();
    await expect(calls.first()).toContainText(label);
    await expect(calls.first()).toContainText('Eva');
    await expect(calls.first()).toContainText(note);
    // Still open, owned by the operator who called.
    await expect(box.getByText('You', { exact: true })).toBeVisible();
  }
  await shot(page, 'timeline');
  await expect(calls).toHaveCount(3);
  await expect(page.getByText(/took ownership/)).toHaveCount(1);
});

test('AC8 · a double click sends one request', async ({ page }) => {
  const viewer = await signInAs(page, 'eva');
  const c = callable({ id: viewer.id, name: EVA.name });
  await emptyTimeline(page);
  await customerSequence(page, [customerResponse({ openCase: c })]);
  const hold = await holdPost(page, PATH, { status: 201, body: { case: c } });
  const posts = recordPosts(page);
  await page.goto(`/customers/${CUSTOMER_ID}`);
  await page.getByRole('button', { name: 'Call back' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Customer answered' }).dblclick();
  await expect(dialog.getByRole('button', { name: 'No answer' })).toBeDisabled();
  hold.release();
  await expect(dialog).toBeHidden();
  expect(posts).toEqual([{ path: PATH, body: { result: 'answered' } }]);
});

test('AC8 · a 409 keeps the dialog with the message and refetches', async ({ page }) => {
  const viewer = await signInAs(page, 'eva');
  const c = callable({ id: viewer.id, name: EVA.name });
  await emptyTimeline(page);
  await customerSequence(page, [
    customerResponse({ openCase: c }),
    customerResponse({ openCase: null, lastClosedCase: closedCase(), canReopen: true }),
  ]);
  await postJson(page, PATH, apiError('case_closed', 'The case is closed.'), 409);
  const counts = countGets(page);
  await page.goto(`/customers/${CUSTOMER_ID}`);
  await page.getByRole('button', { name: 'Call back' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox').fill('keep this');
  await dialog.getByRole('button', { name: 'No answer' }).click();
  await expect(dialog.getByText('The case is closed.')).toBeVisible();
  await expect(dialog.getByRole('textbox')).toHaveValue('keep this');
  await expect.poll(() => counts.customer).toBe(2);
  await expect.poll(() => counts.timeline).toBe(2);
});
