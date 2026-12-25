import type { Page } from '@playwright/test';
import { block, freshNumber, rowsFor } from '../journey/helpers';
import { expect, signInAs, test } from '../support';

// Spec 4.5, against the real API and the seeded database.
const API_KEY = process.env.CONTROL_CENTER_API_KEY ?? 'e2e-control-center-key';
const MESSAGE =
  'Hello, this is about the order I placed last week. The parcel has not arrived and the ' +
  'tracking page has not changed since Tuesday. Can somebody call me back before Friday, please?';

async function voicemail(page: Page, note: string) {
  const from = freshNumber();
  const response = await page.request.post('/api/v1/calls', {
    headers: { 'X-API-Key': API_KEY },
    data: { type: 'voicemail', from, note },
  });
  expect(response.status()).toBe(201);
  const body = (await response.json()) as { customer: { id: string } };
  return body.customer.id;
}

// Run with SCREENSHOTS=1 to retake the PNGs.
async function shot(page: Page, name: string) {
  if (!process.env.SCREENSHOTS) return;
  await page.waitForTimeout(400);
  for (const width of [1280, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    await page.screenshot({ path: `tests/e2e/4.5-voicemail/screenshots/${name}-${width}.png` });
  }
}

test('AC6 · a long message is one shortened line in the work list and full on the timeline', async ({
  page,
}) => {
  await signInAs(page, 'eva');
  const customerId = await voicemail(page, MESSAGE);
  await page.goto('/');
  const row = rowsFor(page, customerId);
  const text = row.getByText(`Voicemail: “${MESSAGE}”`);

  const box = await text.evaluate((el) => ({
    lines: Math.round(el.clientHeight / parseFloat(getComputedStyle(el).lineHeight)),
    shortened: el.scrollWidth > el.clientWidth,
  }));
  expect(box).toEqual({ lines: 1, shortened: true });
  await shot(page, 'work-list');

  await text.hover();
  await expect(page.getByRole('tooltip')).toHaveText(`Voicemail: “${MESSAGE}”`);
  await shot(page, 'tooltip');

  await text.click();
  await expect(page).toHaveURL(`/customers/${customerId}`);
  const call = page.locator('li[data-kind="call"]');
  await expect(call).toContainText(`“${MESSAGE}”`);
  await shot(page, 'timeline');
  await expect(block(page, 'Open case')).toBeVisible();
});

test('a modified click on the text opens the customer in a new tab, like the row does', async ({
  page,
  context,
}) => {
  await signInAs(page, 'eva');
  const customerId = await voicemail(page, MESSAGE);
  await page.goto('/');
  const text = rowsFor(page, customerId).getByText(/^Voicemail: “/);

  const opened = context.waitForEvent('page');
  await text.click({ modifiers: ['ControlOrMeta'] });

  await expect(await opened).toHaveURL(`/customers/${customerId}`);
  await expect(page).toHaveURL(/\/$/);
});
