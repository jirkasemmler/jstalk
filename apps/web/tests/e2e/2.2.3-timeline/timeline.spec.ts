import {
  CustomerResponseSchema,
  TimelineResponseSchema,
  CaseResponseSchema,
} from '@jstalk/contract';
import type { Page } from '@playwright/test';
import { expect, routeJson, signInAs, test } from '../support';
import {
  ANNA,
  CUSTOMER_ID,
  CUSTOMER_PATH,
  EVA,
  NO_ACTIONS,
  TAKE_PATH,
  TIMELINE_PATH,
  TOMAS,
  ago,
  callItem,
  closedCase,
  customerResponse,
  eventItem,
  openCase,
  timelineResponse,
} from './fixtures';

const customerJson = (page: Page, body: unknown, status = 200) =>
  routeJson(page, CUSTOMER_PATH, CustomerResponseSchema, body, status);
const timelineJson = (page: Page, body: unknown, status = 200) =>
  routeJson(page, TIMELINE_PATH, TimelineResponseSchema, body, status);

/** Counts the GETs of the two endpoints. */
function countGets(page: Page) {
  const counts = { customer: 0, timeline: 0 };
  page.on('request', (request) => {
    if (request.method() !== 'GET') return;
    const { pathname } = new URL(request.url());
    if (pathname === CUSTOMER_PATH) counts.customer++;
    if (pathname === TIMELINE_PATH) counts.timeline++;
  });
  return counts;
}

const open = async (page: Page) => {
  await page.goto(`/customers/${CUSTOMER_ID}`);
};

test.describe('customer timeline', () => {
  let viewerId: string;
  test.beforeEach(async ({ page }) => {
    viewerId = (await signInAs(page, 'eva')).id;
    await timelineJson(page, timelineResponse([]));
  });

  test('AC1 · header shows name, phone and a back link; without a name the phone is the title', async ({
    page,
  }) => {
    await customerJson(page, customerResponse());
    await open(page);
    await expect(page.getByRole('heading', { level: 1, name: 'Anna Kowalska' })).toBeVisible();
    await expect(page.getByText('+48601234567')).toBeVisible();
    await page.getByRole('main').getByRole('link', { name: 'Work list' }).click();
    await expect(page).toHaveURL(/\/$/);

    await customerJson(page, customerResponse({ customer: { ...ANNA, name: null } }));
    await open(page);
    await expect(page.getByRole('heading', { level: 1, name: '+48601234567' })).toBeVisible();
  });

  test('AC2 · open case box shows owner, urgent wait and the latest promise', async ({ page }) => {
    await customerJson(
      page,
      customerResponse({
        openCase: openCase({
          owner: TOMAS,
          openedAt: ago(150),
          latestPromise: { text: 'Check the sample', operator: TOMAS, createdAt: ago(30) },
          allowedActions: { ...NO_ACTIONS, close: true },
        }),
      }),
    );
    await open(page);
    const box = page.getByRole('region', { name: 'Open case' });
    await expect(box.getByText('Tomáš Svoboda', { exact: true })).toBeVisible();
    await expect(box.getByText(/Waiting .*, urgent/)).toBeAttached();
    await expect(box).toContainText('Tomáš Svoboda promised: Check the sample');
  });

  test('AC3 · buttons come only from the allowedActions flags', async ({ page }) => {
    await customerJson(page, customerResponse());
    await open(page);
    const box = page.getByRole('region', { name: 'Open case' });
    await expect(box.getByRole('button')).toHaveCount(1);
    await expect(box.getByRole('button', { name: 'Take ownership' })).toBeVisible();

    await customerJson(
      page,
      customerResponse({
        openCase: openCase({
          owner: TOMAS,
          allowedActions: {
            ...NO_ACTIONS,
            handOver: true,
            close: true,
            addNote: true,
            logPromise: true,
          },
        }),
      }),
    );
    await open(page);
    await expect(box.getByRole('button')).toHaveCount(4);
    for (const name of ['Close case', 'Log a promise', 'Add note', 'Hand over']) {
      await expect(box.getByRole('button', { name })).toBeVisible();
    }
    await expect(box.getByRole('button', { name: 'Take ownership' })).toHaveCount(0);
  });

  test('AC4 · no open case: summary, flags decide Log a promise and Reopen, null closedBy does not crash', async ({
    page,
  }) => {
    await customerJson(
      page,
      customerResponse({
        openCase: null,
        lastClosedCase: closedCase(),
        canLogPromise: true,
        canReopen: true,
      }),
    );
    await open(page);
    const box = page.getByRole('region', { name: 'No open case' });
    await expect(box).toContainText('No open case');
    await expect(box).toContainText('Eva Nováková');
    await expect(box).toContainText('Sent the dimensions');
    await expect(box.getByRole('button', { name: 'Log a promise' })).toBeVisible();
    await expect(box.getByRole('button', { name: 'Reopen' })).toBeVisible();

    await customerJson(page, customerResponse({ openCase: null, lastClosedCase: closedCase() }));
    await open(page);
    await expect(box.getByRole('button')).toHaveCount(0);

    await customerJson(
      page,
      customerResponse({
        openCase: null,
        lastClosedCase: closedCase({ closedBy: null }),
        canLogPromise: true,
      }),
    );
    await open(page);
    await expect(box).toContainText('No open case');
    await expect(box).not.toContainText('Last case closed');
    await expect(box.getByRole('button', { name: 'Log a promise' })).toBeVisible();
  });

  test('AC5 · take sends one POST, refetches both GETs and shows the new owner', async ({
    page,
  }) => {
    await customerJson(page, customerResponse());
    const posts: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST') posts.push(new URL(request.url()).pathname);
    });
    await routeJson(
      page,
      TAKE_PATH,
      CaseResponseSchema,
      { case: openCase({ owner: { id: viewerId, name: EVA.name } }) },
      200,
      'POST',
    );
    await open(page);
    await expect(page.getByRole('button', { name: 'Take ownership' })).toBeVisible();
    const counts = countGets(page);
    await customerJson(
      page,
      customerResponse({
        openCase: openCase({
          owner: { id: viewerId, name: EVA.name },
          allowedActions: { ...NO_ACTIONS, close: true },
        }),
      }),
    );
    await timelineJson(
      page,
      timelineResponse([
        eventItem('evt_taken', 1, 'open_case', {
          type: 'taken',
          operator: { id: viewerId, name: EVA.name },
        }),
      ]),
    );
    await page.getByRole('button', { name: 'Take ownership' }).click();
    const box = page.getByRole('region', { name: 'Open case' });
    await expect(box.getByText('You', { exact: true })).toBeVisible();
    await expect(page.getByText('Eva Nováková took ownership')).toBeVisible();
    expect(posts).toEqual([TAKE_PATH]);
    expect(counts.customer).toBe(1);
    expect(counts.timeline).toBe(1);
  });

  test('AC6 · a failed take shows the API message as a toast and refetches', async ({ page }) => {
    await customerJson(page, customerResponse());
    await routeJson(
      page,
      TAKE_PATH,
      CaseResponseSchema,
      { error: { code: 'case_already_owned', message: 'Tomáš Svoboda already owns this case.' } },
      409,
      'POST',
    );
    await open(page);
    await expect(page.getByRole('button', { name: 'Take ownership' })).toBeVisible();
    const counts = countGets(page);
    await page.getByRole('button', { name: 'Take ownership' }).click();
    await expect(page.getByText('Tomáš Svoboda already owns this case.')).toBeVisible();
    await expect.poll(() => counts.customer).toBe(1);
    await expect.poll(() => counts.timeline).toBe(1);
  });

  test('AC7 · items render in the given order with their content', async ({ page }) => {
    await customerJson(page, customerResponse());
    await timelineJson(
      page,
      timelineResponse([
        callItem('c1', 5, 'open_case', {
          type: 'answered',
          durationSeconds: 125,
          operator: TOMAS,
          note: 'Asked for dimensions',
        }),
        callItem('c2', 10, 'open_case', { type: 'missed' }),
        callItem('c3', 15, 'open_case', { type: 'voicemail' }),
        eventItem('e1', 20, 'open_case', { type: 'opened' }),
        eventItem('e2', 25, 'open_case', { type: 'promise', operator: TOMAS, text: 'Call back' }),
        eventItem('e3', 30, 'open_case', { type: 'closed', operator: EVA, text: 'Done' }),
      ]),
    );
    await open(page);
    const rows = page.getByRole('region', { name: 'Timeline' }).getByRole('listitem');
    await expect(rows).toHaveCount(6);
    await expect(rows.nth(0)).toContainText('Answered');
    await expect(rows.nth(0)).toContainText('2 min');
    await expect(rows.nth(0)).toContainText('Tomáš Svoboda');
    await expect(rows.nth(0)).toContainText('Asked for dimensions');
    await expect(rows.nth(1)).toContainText('Missed');
    await expect(rows.nth(2)).toContainText('Voicemail');
    await expect(rows.nth(3)).toContainText('Case opened');
    await expect(rows.nth(4)).toContainText('Tomáš Svoboda promised: Call back');
    await expect(rows.nth(5)).toContainText('Eva Nováková closed the case: Done');
  });

  test('AC8 · the Earlier divider only sits between open_case and earlier items', async ({
    page,
  }) => {
    await customerJson(page, customerResponse());
    await timelineJson(
      page,
      timelineResponse([
        callItem('c1', 5, 'open_case'),
        callItem('c2', 500, 'earlier', { type: 'answered', durationSeconds: 60, operator: EVA }),
      ]),
    );
    await open(page);
    await expect(page.getByRole('separator')).toHaveText('Earlier');

    await customerJson(page, customerResponse({ openCase: null }));
    await timelineJson(
      page,
      timelineResponse([callItem('c2', 500, 'earlier'), callItem('c3', 600, 'earlier')], null),
    );
    await open(page);
    await expect(page.getByRole('listitem')).toHaveCount(2);
    await expect(page.getByRole('separator')).toHaveCount(0);
  });

  test('AC9 · an empty timeline says "No calls yet."', async ({ page }) => {
    await customerJson(page, customerResponse());
    await open(page);
    await expect(page.getByText('No calls yet.')).toBeVisible();
  });

  test('AC10 · an unknown customer shows "Customer not found." and no case box', async ({
    page,
  }) => {
    await customerJson(page, { error: { code: 'not_found', message: 'Customer not found.' } }, 404);
    await open(page);
    await expect(page.getByText('Customer not found.', { exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'Back to the work list' }).click();
    await expect(page).toHaveURL(/\/$/);
    await open(page);
    await expect(page.getByRole('region', { name: /case/i })).toHaveCount(0);
  });

  test('AC11 · errors: the timeline alert retries; the customer alert shows', async ({ page }) => {
    await customerJson(page, customerResponse());
    await timelineJson(
      page,
      { error: { code: 'internal_error', message: 'Something broke.' } },
      500,
    );
    await open(page);
    const alert = page.locator('section').getByRole('alert');
    await expect(alert).toContainText('Something broke.');
    await expect(page.getByRole('region', { name: 'Open case' })).toBeVisible();
    await timelineJson(page, timelineResponse([callItem('c1', 5, 'open_case')]));
    await alert.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('listitem')).toHaveCount(1);

    await customerJson(
      page,
      { error: { code: 'internal_error', message: 'Customer broke.' } },
      500,
    );
    await open(page);
    await expect(page.getByRole('alert').filter({ hasText: 'Customer broke.' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
    await customerJson(page, customerResponse());
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('region', { name: 'Open case' })).toBeVisible();
  });

  test('AC12 · loading: skeleton and rows on first load; refetch keeps the content', async ({
    page,
  }) => {
    let releaseCustomer!: () => void;
    let releaseTimeline!: () => void;
    const customerGate = new Promise<void>((r) => (releaseCustomer = r));
    const timelineGate = new Promise<void>((r) => (releaseTimeline = r));
    let customerCalls = 0;
    await page.route(
      (url) => url.pathname === CUSTOMER_PATH,
      async (route) => {
        customerCalls++;
        if (customerCalls === 1) await customerGate;
        if (customerCalls === 3) await new Promise(() => undefined);
        await route.fulfill({ json: customerResponse() });
      },
    );
    let timelineCalls = 0;
    await page.route(
      (url) => url.pathname === TIMELINE_PATH,
      async (route) => {
        timelineCalls++;
        if (timelineCalls === 1) await timelineGate;
        if (timelineCalls === 3) await new Promise(() => undefined);
        await route.fulfill({
          json: timelineResponse([callItem('c1', 5, 'open_case')]),
        });
      },
    );
    await open(page);
    await expect(page.getByLabel('Loading the case')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Take ownership' })).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Open case' })).toHaveCount(0);
    await expect(page.locator('[aria-busy]')).toBeVisible();
    releaseCustomer();
    await expect(page.getByRole('region', { name: 'Open case' })).toBeVisible();
    await expect(page.locator('[aria-busy]')).toBeVisible();
    releaseTimeline();
    await expect(page.getByRole('listitem')).toHaveCount(1);

    // A later refetch that never answers leaves the content in place.
    customerCalls = 2;
    timelineCalls = 2;
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect.poll(() => customerCalls).toBe(3);
    await expect.poll(() => timelineCalls).toBe(3);
    await expect(page.getByRole('region', { name: 'Open case' })).toBeVisible();
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByLabel('Loading the case')).toHaveCount(0);
  });

  test('AC13 · a focus event refetches both GETs', async ({ page }) => {
    await customerJson(page, customerResponse());
    await open(page);
    await expect(page.getByRole('region', { name: 'Open case' })).toBeVisible();
    const counts = countGets(page);
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect.poll(() => counts.customer).toBe(1);
    await expect.poll(() => counts.timeline).toBe(1);
  });

  for (const failing of ['timeline', 'customer'] as const) {
    test(`AC14 · a 401 on the ${failing} GET ends on /sign-in and stays there`, async ({
      page,
    }) => {
      const unauthenticated = { error: { code: 'unauthenticated', message: 'Sign in first.' } };
      await customerJson(
        page,
        failing === 'customer' ? unauthenticated : customerResponse(),
        failing === 'customer' ? 401 : 200,
      );
      await timelineJson(
        page,
        failing === 'timeline' ? unauthenticated : timelineResponse([]),
        failing === 'timeline' ? 401 : 200,
      );
      await open(page);
      await expect(page).toHaveURL(/\/sign-in$/);
      await page.waitForTimeout(500);
      await expect(page).toHaveURL(/\/sign-in$/);
      await page.goto('/');
      await expect(page).toHaveURL(/\/sign-in$/);
    });
  }

  test('AC15 · keyboard: Tab reaches the back link and Take ownership, Enter works', async ({
    page,
  }) => {
    await customerJson(page, customerResponse());
    await routeJson(
      page,
      TAKE_PATH,
      CaseResponseSchema,
      { case: openCase({ owner: EVA }) },
      200,
      'POST',
    );
    const posts: string[] = [];
    page.on('request', (r) => r.method() === 'POST' && posts.push(r.url()));
    await open(page);
    const back = page.getByRole('main').getByRole('link', { name: 'Work list' });
    const take = page.getByRole('button', { name: 'Take ownership' });
    await expect(take).toBeVisible();
    const ring = (l: typeof back) => l.evaluate((el) => getComputedStyle(el).boxShadow);
    let seenBack = false;
    let seenTake = false;
    for (let i = 0; i < 12 && !(seenBack && seenTake); i++) {
      await page.keyboard.press('Tab');
      if (await back.evaluate((el) => el === document.activeElement)) {
        seenBack = true;
        expect(await ring(back)).not.toBe('none');
      }
      if (await take.evaluate((el) => el === document.activeElement)) {
        seenTake = true;
        expect(await ring(take)).not.toBe('none');
      }
    }
    expect(seenBack && seenTake).toBe(true);
    await expect(take).toBeFocused();
    await page.keyboard.press('Enter');
    await expect.poll(() => posts.length).toBe(1);

    await back.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/$/);
  });
});
