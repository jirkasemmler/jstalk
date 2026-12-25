import { expect, test, type Page } from '@playwright/test';
import {
  callButton,
  callRequests,
  callResponse,
  errorBody,
  expectOperatorsLoaded,
  fromField,
  stubOperators,
} from './helpers';

// Spec 4.5, "Voicemail message".
const NUMBER = '+48601234567';
const messageField = (page: Page) => page.getByLabel('Voicemail message');

async function open(page: Page) {
  await stubOperators(page);
  await page.route('**/api/v1/calls', (route) => {
    const { type } = route.request().postDataJSON() as { type: 'missed' };
    return route.fulfill({ status: 201, json: callResponse(type, NUMBER) });
  });
  const requests = callRequests(page);
  await page.goto('/');
  await expectOperatorsLoaded(page);
  await fromField(page).fill(NUMBER);
  return requests;
}

test('the call buttons are on screen in a 1024x768 window, without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await stubOperators(page);
  await page.goto('/');
  await expectOperatorsLoaded(page);

  for (const name of ['Missed call', 'Answered call', 'Voicemail'] as const) {
    await expect(callButton(page, name)).toBeInViewport({ ratio: 1 });
  }
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('4.5 AC5 only Voicemail sends the message, trimmed, and clears it', async ({ page }) => {
  const requests = await open(page);
  await expect(page.getByText('Voicemail only')).toBeVisible();
  await messageField(page).fill('  Has my order been shipped?  ');
  await expect(page.getByText('30 / 1000')).toBeVisible();
  await page.getByLabel('Duration (s)').fill('45');
  await page.getByLabel('Note').fill('call note');

  await callButton(page, 'Missed call').click();
  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0]!.postDataJSON()).toEqual({ type: 'missed', from: NUMBER });
  await callButton(page, 'Answered call').click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]!.postDataJSON()).toEqual({
    type: 'answered',
    from: NUMBER,
    durationSeconds: 45,
    note: 'call note',
  });
  await expect(messageField(page)).toHaveValue('  Has my order been shipped?  ');

  await callButton(page, 'Voicemail').click();
  await expect(page.getByText(`Voicemail from ${NUMBER} recorded.`)).toBeVisible();
  expect(requests[2]!.postDataJSON()).toEqual({
    type: 'voicemail',
    from: NUMBER,
    note: 'Has my order been shipped?',
  });
  await expect(messageField(page)).toHaveValue('');
});

test('4.5 AC5 a blank message is left out', async ({ page }) => {
  const requests = await open(page);
  await messageField(page).fill('   ');

  await callButton(page, 'Voicemail').click();

  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0]!.postDataJSON()).toEqual({ type: 'voicemail', from: NUMBER });
});

test('4.5 a failed voicemail keeps the message', async ({ page }) => {
  await stubOperators(page);
  await page.route('**/api/v1/calls', (route) =>
    route.fulfill({ status: 500, json: errorBody('internal_error', 'Boom.') }),
  );
  await page.goto('/');
  await expectOperatorsLoaded(page);
  await fromField(page).fill(NUMBER);
  await messageField(page).fill('Please call');

  await callButton(page, 'Voicemail').click();

  await expect(page.getByText('500: Boom.')).toBeVisible();
  await expect(messageField(page)).toHaveValue('Please call');
});
