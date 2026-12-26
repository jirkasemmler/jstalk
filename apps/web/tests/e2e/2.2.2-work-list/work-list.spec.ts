import type { Locator, Page } from '@playwright/test';
import { expect, signInAs, test } from '../support';
import {
  ago,
  anna,
  gate,
  item,
  newMock,
  ola,
  petr,
  serve,
  SUMMARY,
  tomas,
  type Mock,
} from './fixtures';

const block = (page: Page, title: string) => page.getByRole('region', { name: title });
const row = (page: Page, name: string) => page.getByRole('row').filter({ hasText: name });
const ring = (locator: Locator) => locator.evaluate((el) => getComputedStyle(el).boxShadow);

let eva: { id: string; name: string };

test.beforeEach(async ({ page }) => {
  eva = await signInAs(page, 'eva');
});

/** Mock with Anna unowned, Petr mine, Ola a colleague's. */
function standard(): Mock {
  return newMock({
    cases: {
      none: [item({ id: 'case_anna', customer: anna, waitingSince: ago(125), callCount: 3 })],
      me: [item({ id: 'case_petr', customer: petr, owner: { id: eva.id, name: eva.name } })],
      others: [item({ id: 'case_ola', customer: ola, owner: tomas, waitingSince: ago(11) })],
    },
  });
}

test('AC1 · the strip shows the call log and reality', async ({ page }) => {
  const mock = standard();
  await serve(page, mock);
  await page.goto('/');
  const strip = page.getByRole('region', { name: 'Call log versus reality' });
  for (const text of [
    '3 answered',
    '4 missed or voicemail',
    '1 counted as resolved',
    '3 customers still waiting',
    '1 nobody owns',
  ]) {
    await expect(strip).toContainText(text, { useInnerText: true });
  }
});

test('AC2 · three blocks, three owner requests', async ({ page }) => {
  const mock = standard();
  await serve(page, mock);
  await page.goto('/');
  await expect(block(page, 'Nobody owns').getByText('Anna Kowalska')).toBeVisible();
  await expect(block(page, 'Mine').getByText('Petr Dvořák')).toBeVisible();
  await expect(block(page, 'Colleagues').getByText('Ola Wiśniewska')).toBeVisible();
  for (const title of ['Nobody owns', 'Mine', 'Colleagues']) {
    await expect(
      block(page, title).getByRole('heading', { name: new RegExp(`${title}\\s*1`) }),
    ).toBeVisible();
  }
  expect(mock.requests.filter((r) => r !== 'summary').sort()).toEqual(['me', 'none', 'others']);
});

test('AC3 · rows keep the order the API gives', async ({ page }) => {
  const mock = newMock({
    cases: {
      none: [
        item({
          id: 'c1',
          customer: { ...anna, id: 'cus_1', name: 'First Person' },
          waitingSince: ago(5),
        }),
        item({
          id: 'c2',
          customer: { ...anna, id: 'cus_2', name: 'Second Person' },
          waitingSince: ago(300),
        }),
        item({
          id: 'c3',
          customer: { ...anna, id: 'cus_3', name: 'Third Person' },
          waitingSince: ago(60),
        }),
      ],
      me: [],
      others: [],
    },
  });
  await serve(page, mock);
  await page.goto('/');
  const names = block(page, 'Nobody owns').getByRole('link');
  await expect(names).toHaveText(['First Person', 'Second Person', 'Third Person']);
});

test('AC4 · row content', async ({ page }) => {
  const mock = newMock({
    cases: {
      none: [
        item({
          id: 'c1',
          customer: anna,
          callCount: 3,
          latestPromise: { text: 'Check the sample', operator: tomas, createdAt: ago(20) },
        }),
        item({ id: 'c2', customer: petr, callCount: 1, openReason: 'voicemail' }),
        item({ id: 'c3', customer: { id: 'cus_x', phoneNumber: '+420777000999', name: null } }),
      ],
      me: [item({ id: 'c4', customer: ola, owner: { id: eva.id, name: eva.name } })],
      others: [
        item({ id: 'c5', customer: { ...petr, id: 'cus_p2', name: 'Marek Novák' }, owner: tomas }),
      ],
    },
  });
  await serve(page, mock);
  await page.goto('/');
  await expect(row(page, 'Anna Kowalska')).toContainText('Promised: Check the sample');
  await expect(row(page, 'Anna Kowalska')).toContainText('3 calls');
  await expect(row(page, 'Petr Dvořák')).toContainText('Voicemail');
  await expect(row(page, '+420777000999').getByRole('link')).toHaveText('+420777000999');
  await expect(row(page, 'Marek Novák')).toContainText('Tomáš Svoboda');
  await expect(row(page, 'Ola Wiśniewska')).toContainText('You');
});

test('AC5 · the wait level is in the accessible name', async ({ page }) => {
  const mock = newMock({
    cases: {
      none: [
        item({ id: 'c1', customer: anna, waitingSince: ago(180) }),
        item({ id: 'c2', customer: petr, waitingSince: ago(5) }),
      ],
      me: [],
      others: [],
    },
  });
  await serve(page, mock);
  await page.goto('/');
  const wait = (name: string) => row(page, name).locator('[data-level]');
  await expect(wait('Anna Kowalska')).toContainText(/Waiting .*urgent/);
  await expect(wait('Petr Dvořák')).toContainText(/Waiting/);
  await expect(wait('Petr Dvořák')).not.toContainText(/urgent|warning/);
});

test('AC6 · Take shows only where allowedActions.take is true', async ({ page }) => {
  await serve(page, standard());
  await page.goto('/');
  await expect(row(page, 'Anna Kowalska').getByRole('button', { name: 'Take' })).toBeVisible();
  await expect(row(page, 'Ola Wiśniewska')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Take' })).toHaveCount(1);
});

test('AC7 · Take posts once, shows loading, stays, refetches and the row moves', async ({
  page,
}) => {
  const mock = standard();
  const release = gate();
  mock.hold.take = release.promise;
  mock.onTake = () => {
    mock.cases.me = [
      item({
        id: 'case_anna',
        customer: anna,
        owner: { id: eva.id, name: eva.name },
        waitingSince: ago(125),
      }),
      ...mock.cases.me,
    ];
    mock.cases.none = [];
    mock.summary = { ...SUMMARY, reality: { waitingCustomers: 3, unownedCustomers: 0 } };
  };
  await serve(page, mock);
  await page.goto('/');
  const take = row(page, 'Anna Kowalska').getByRole('button', { name: 'Take' });
  await take.click();
  await expect(take).toHaveAttribute('aria-busy', 'true');
  await expect(page).toHaveURL(/\/$/);
  const before = mock.requests.length;
  release.open();

  await expect(block(page, 'Mine').getByText('Anna Kowalska')).toBeVisible();
  await expect(
    block(page, 'Nobody owns').getByText('Nobody is waiting without an owner.'),
  ).toBeVisible();
  await expect(page.getByRole('region', { name: 'Call log versus reality' })).toContainText(
    '0 nobody owns',
    { useInnerText: true },
  );
  expect(mock.takes).toEqual(['case_anna']);
  expect(
    mock.requests
      .slice(before)
      .filter((r) => !r.startsWith('take'))
      .sort(),
  ).toEqual(['me', 'none', 'others', 'summary']);
  await expect(page).toHaveURL(/\/$/);
});

test('AC8 · a failed Take shows the API message and refetches', async ({ page }) => {
  const mock = standard();
  mock.fail.take = 409;
  await serve(page, mock);
  await page.goto('/');
  await expect(block(page, 'Colleagues').getByText('Ola Wiśniewska')).toBeVisible();
  const before = mock.requests.length;
  await row(page, 'Anna Kowalska').getByRole('button', { name: 'Take' }).click();
  await expect(page.getByText('Petr Dvořák took this case a moment ago.')).toBeVisible();
  await expect
    .poll(() => mock.requests.slice(before).filter((r) => r !== 'take case_anna').length)
    .toBe(4);
});

test('AC9 · a click on the name or on the row opens the timeline', async ({ page }) => {
  await serve(page, standard());
  await page.goto('/');
  await row(page, 'Anna Kowalska').getByRole('link', { name: 'Anna Kowalska' }).click();
  await expect(page).toHaveURL(/\/customers\/cus_anna$/);

  await page.goto('/');
  // The row's link stretches over the whole row, so Playwright's hit test reports it as
  // "intercepting"; a forced click at the cell's centre is a real mouse click on that stretch.
  await row(page, 'Anna Kowalska').getByRole('cell').nth(1).click({ force: true });
  await expect(page).toHaveURL(/\/customers\/cus_anna$/);
});

test('AC10 · empty blocks and an all clear strip', async ({ page }) => {
  const mock = newMock({
    summary: { ...SUMMARY, reality: { waitingCustomers: 0, unownedCustomers: 0 } },
  });
  await serve(page, mock);
  await page.goto('/');
  await expect(block(page, 'Nobody owns')).toContainText('Nobody is waiting without an owner.');
  await expect(block(page, 'Mine')).toContainText('You own no waiting customers.');
  await expect(block(page, 'Colleagues')).toContainText('Colleagues own no waiting customers.');
  await expect(page.getByRole('region', { name: 'Call log versus reality' })).toContainText(
    'Nobody is waiting.',
  );
});

test('AC11 · skeletons on first load only', async ({ page }) => {
  const mock = standard();
  const first = gate();
  for (const part of ['summary', 'none', 'me', 'others'] as const) mock.hold[part] = first.promise;
  await serve(page, mock);
  await page.goto('/');
  await expect(
    page.getByRole('region', { name: 'Call log versus reality' }).locator('.ui-skeleton').first(),
  ).toBeVisible();
  for (const title of ['Nobody owns', 'Mine', 'Colleagues']) {
    await expect(block(page, title).locator('.ui-skeleton').first()).toBeVisible();
  }
  first.open();
  await expect(block(page, 'Nobody owns').getByText('Anna Kowalska')).toBeVisible();
  await expect(page.locator('.ui-skeleton')).toHaveCount(0);

  const later = gate();
  for (const part of ['summary', 'none', 'me', 'others'] as const) mock.hold[part] = later.promise;
  const before = mock.requests.length;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect.poll(() => mock.requests.length - before).toBe(4);
  await expect(block(page, 'Nobody owns').getByText('Anna Kowalska')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Call log versus reality' })).toContainText(
    '3 answered',
  );
  await expect(page.locator('.ui-skeleton')).toHaveCount(0);
  later.open();
});

test('AC12 · errors stay in their own part', async ({ page }) => {
  const mock = standard();
  mock.fail.summary = 500;
  mock.fail.others = 500;
  await serve(page, mock);
  await page.goto('/');
  const strip = page.getByRole('alert').filter({ hasText: 'Part summary failed.' });
  await expect(strip.getByRole('button', { name: 'Try again' })).toBeVisible();
  await expect(block(page, 'Nobody owns').getByText('Anna Kowalska')).toBeVisible();
  await expect(block(page, 'Mine').getByText('Petr Dvořák')).toBeVisible();
  await expect(block(page, 'Colleagues').getByRole('alert')).toContainText('Part others failed.');
  await expect(block(page, 'Nobody owns').getByRole('alert')).toHaveCount(0);
  await expect(block(page, 'Mine').getByRole('alert')).toHaveCount(0);

  delete mock.fail.summary;
  await strip.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('region', { name: 'Call log versus reality' })).toContainText(
    '3 answered',
  );

  delete mock.fail.others;
  await block(page, 'Colleagues').getByRole('button', { name: 'Try again' }).click();
  await expect(block(page, 'Colleagues').getByText('Ola Wiśniewska')).toBeVisible();
});

const toasts = (page: Page) => page.locator('[data-sonner-toast]');

test('a failed refetch keeps the data and shows one toast', async ({ page }) => {
  const mock = standard();
  await serve(page, mock);
  await page.goto('/');
  await expect(block(page, 'Colleagues').getByText('Ola Wiśniewska')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Call log versus reality' })).toContainText(
    '3 answered',
  );

  mock.fail.summary = 500;
  mock.fail.others = 500;
  const before = mock.requests.length;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect.poll(() => mock.requests.length - before).toBe(4);

  // Two parts failed, one toast. The data stays and no part turns into an error.
  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toContainText('Part summary failed.');
  await expect(block(page, 'Colleagues').getByText('Ola Wiśniewska')).toBeVisible();
  // The toast is an alert too; no part of the page itself turned into an error.
  await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0);
  for (const title of ['Nobody owns', 'Mine', 'Colleagues']) {
    await expect(block(page, title).getByRole('alert')).toHaveCount(0);
  }
  await expect(page.getByRole('region', { name: 'Call log versus reality' })).toContainText(
    '3 answered',
  );
  await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0);
});

test('when every request of a refetch fails, there is still one toast and the data stays', async ({
  page,
}) => {
  const mock = standard();
  await serve(page, mock);
  await page.goto('/');
  await expect(block(page, 'Colleagues').getByText('Ola Wiśniewska')).toBeVisible();

  for (const part of ['summary', 'none', 'me', 'others'] as const) mock.fail[part] = 500;
  const before = mock.requests.length;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect.poll(() => mock.requests.length - before).toBe(4);

  await expect(toasts(page)).toHaveCount(1);
  await expect(block(page, 'Nobody owns').getByText('Anna Kowalska')).toBeVisible();
  await expect(block(page, 'Mine').getByText('Petr Dvořák')).toBeVisible();
  await expect(block(page, 'Colleagues').getByText('Ola Wiśniewska')).toBeVisible();
  // The toast is an alert too; no part of the page itself turned into an error.
  await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0);
  for (const title of ['Nobody owns', 'Mine', 'Colleagues']) {
    await expect(block(page, title).getByRole('alert')).toHaveCount(0);
  }
});

test('the page has exactly one main landmark', async ({ page }) => {
  await serve(page, standard());
  await page.goto('/');
  await expect(block(page, 'Nobody owns').getByText('Anna Kowalska')).toBeVisible();
  await expect(page.getByRole('main')).toHaveCount(1);
});

test('AC13 · focus refetches the summary and the three blocks', async ({ page }) => {
  const mock = standard();
  await serve(page, mock);
  await page.goto('/');
  await expect(block(page, 'Colleagues').getByText('Ola Wiśniewska')).toBeVisible();
  const before = mock.requests.length;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect
    .poll(() => mock.requests.slice(before).sort())
    .toEqual(['me', 'none', 'others', 'summary']);
});

test('AC14 · a 401 ends the session', async ({ page }) => {
  const mock = standard();
  mock.fail.me = 401;
  await serve(page, mock);
  await page.goto('/');
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.waitForTimeout(500);
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.unroute(() => true).catch(() => undefined);
  await page.goto('/');
  await expect(page).toHaveURL(/\/sign-in$/);
});

test('AC15 · keyboard: focus order, rings, Enter opens, Enter and Space take', async ({ page }) => {
  const mock = standard();
  await serve(page, mock);
  await page.goto('/');
  await expect(block(page, 'Colleagues').getByText('Ola Wiśniewska')).toBeVisible();

  const order = [
    page.getByRole('banner').getByRole('link', { name: 'Work list' }),
    page.getByRole('banner').getByRole('link', { name: 'Customers' }),
    page.getByRole('button', { name: 'Sign out' }),
    row(page, 'Anna Kowalska').getByRole('link'),
    row(page, 'Anna Kowalska').getByRole('button', { name: 'Take' }),
    row(page, 'Petr Dvořák').getByRole('link'),
    row(page, 'Ola Wiśniewska').getByRole('link'),
  ];
  await page.locator('body').click({ position: { x: 1, y: 1 } });
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  // One Tab per stop, in reading order, each with a focus ring; nothing else takes focus between.
  for (const target of order) {
    await page.keyboard.press('Tab');
    await expect(target).toBeFocused();
    expect(await ring(target)).not.toBe('none');
  }

  await order[4]!.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => mock.takes.length).toBe(1);
  await expect(page).toHaveURL(/\/$/);
  await expect(order[4]!).toBeEnabled();
  await order[4]!.focus();
  await page.keyboard.press('Space');
  await expect.poll(() => mock.takes.length).toBe(2);
  await expect(page).toHaveURL(/\/$/);

  await order[3]!.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/customers\/cus_anna$/);
});
