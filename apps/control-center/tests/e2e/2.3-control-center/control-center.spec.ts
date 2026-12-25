import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  MAX_CALL_DURATION_SECONDS,
  OPERATORS,
  callButton,
  callRequests,
  callResponse,
  chooseOperator,
  errorBody,
  expectOperatorsLoaded,
  fromField,
  stubOperators,
} from './helpers';

const API_KEY = 'dev-control-center-key';

test.describe('AC1 page', () => {
  test('shows the demo chrome, the fields and the three buttons, with no axe violations', async ({
    page,
  }) => {
    await stubOperators(page);
    await page.goto('/');
    await expectOperatorsLoaded(page);

    await expect(page).toHaveTitle('JSTalk control center');
    await expect(
      page.getByText('Demo tool: plays the phone system, not part of the operator app'),
    ).toBeVisible();
    const header = page.locator('header');
    await expect(header.getByText('Demo', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /sign out/i })).toHaveCount(0);
    await expect(
      page.getByRole('heading', { level: 1, name: 'JSTalk control center' }),
    ).toBeVisible();
    await expect(page.getByLabel('From number')).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Operator' })).toBeVisible();
    await expect(page.getByLabel('Duration (s)')).toBeVisible();
    await expect(page.getByLabel('Note')).toBeVisible();
    for (const name of ['Missed call', 'Answered call', 'Voicemail'] as const) {
      await expect(callButton(page, name)).toBeVisible();
    }

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(
      results.violations.map(
        (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
      ),
    ).toEqual([]);
  });
});

test('AC2 operators are fetched with the API key and without cookies', async ({
  page,
  context,
}) => {
  await context.addCookies([{ name: 'session', value: 'secret', url: 'http://localhost:5273' }]);
  const seen: Record<string, string>[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('/api/v1/operators')) void r.allHeaders().then((h) => seen.push(h));
  });
  await page.route('**/api/v1/operators', (route) =>
    route.fulfill({ json: { operators: OPERATORS } }),
  );
  await page.goto('/');
  await expectOperatorsLoaded(page);

  expect(seen.length).toBeGreaterThan(0);
  for (const headers of seen) {
    expect(headers['x-api-key']).toBe(API_KEY);
    expect(headers['cookie']).toBeUndefined();
  }
  await page.getByRole('combobox', { name: 'Operator' }).click();
  for (const o of OPERATORS) await expect(page.getByRole('option', { name: o.name })).toBeVisible();
});

test('AC2 operators load from the Prism mock too', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Operator' }).click();
  await expect(page.getByRole('option', { name: 'Eva Nováková' })).toBeVisible();
});

for (const [ac, type, label] of [
  ['AC3', 'missed', 'Missed call'],
  ['AC4', 'voicemail', 'Voicemail'],
] as const) {
  test(`${ac} ${label} sends only type and from, and keeps the form`, async ({ page }) => {
    await stubOperators(page);
    const requests = callRequests(page);
    await page.route('**/api/v1/calls', (route) =>
      route.fulfill({ status: 201, json: callResponse(type, '+48601234567') }),
    );
    await page.goto('/');
    await expectOperatorsLoaded(page);
    await fromField(page).fill('+48 601 234 567');
    await chooseOperator(page, 'Eva Nováková');
    await page.getByLabel('Duration (s)').fill('30');
    await page.getByLabel('Note').fill('should not be sent');

    await callButton(page, label).click();

    await expect(page.getByText(`${label} from +48601234567 recorded.`)).toBeVisible();
    expect(requests).toHaveLength(1);
    expect(requests[0]!.postDataJSON()).toEqual({ type, from: '+48 601 234 567' });
    expect(await requests[0]!.headerValue('x-api-key')).toBe(API_KEY);
    await expect(fromField(page)).toHaveValue('+48 601 234 567');
    await expect(page.getByRole('combobox', { name: 'Operator' })).toHaveText(/Eva/);
    await expect(page.getByLabel('Note')).toHaveValue('should not be sent');
  });
}

test('AC5 Answered sends operator, whole seconds and the trimmed note, then clears the note', async ({
  page,
}) => {
  await stubOperators(page);
  const requests = callRequests(page);
  await page.route('**/api/v1/calls', (route) =>
    route.fulfill({ status: 201, json: callResponse('answered', '+48601234567') }),
  );
  await page.goto('/');
  await expectOperatorsLoaded(page);
  await fromField(page).fill('+48601234567');
  await chooseOperator(page, 'Tomáš Svoboda');
  await page.getByLabel('Duration (s)').fill('45');
  await page.getByLabel('Note').fill('  call back  ');

  await callButton(page, 'Answered call').click();

  await expect(page.getByText('Answered call from +48601234567 recorded.')).toBeVisible();
  expect(requests[0]!.postDataJSON()).toEqual({
    type: 'answered',
    from: '+48601234567',
    operatorId: 'op_tomas',
    durationSeconds: 45,
    note: 'call back',
  });
  await expect(page.getByLabel('Note')).toHaveValue('');
  await expect(fromField(page)).toHaveValue('+48601234567');

  // With an empty note, `note` is absent.
  await callButton(page, 'Answered call').click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]!.postDataJSON()).toEqual({
    type: 'answered',
    from: '+48601234567',
    operatorId: 'op_tomas',
    durationSeconds: 45,
  });
});

test.describe('AC6 client checks', () => {
  test('an empty From number blocks every button', async ({ page }) => {
    await stubOperators(page);
    const requests = callRequests(page);
    await page.goto('/');
    await expectOperatorsLoaded(page);
    await chooseOperator(page, 'Eva Nováková');
    await page.getByLabel('Duration (s)').fill('10');
    for (const name of ['Missed call', 'Answered call', 'Voicemail'] as const) {
      await callButton(page, name).click();
      await expect(page.getByText('Enter a phone number.')).toBeVisible();
    }
    expect(requests).toHaveLength(0);
  });

  for (const bad of ['-1', '1.5', String(MAX_CALL_DURATION_SECONDS + 1), '']) {
    test(`Answered rejects duration "${bad}"`, async ({ page }) => {
      await stubOperators(page);
      const requests = callRequests(page);
      await page.goto('/');
      await expectOperatorsLoaded(page);
      await fromField(page).fill('+48601234567');
      await chooseOperator(page, 'Eva Nováková');
      await page.getByLabel('Duration (s)').fill(bad);
      await callButton(page, 'Answered call').click();
      await expect(page.getByText(/Enter whole seconds from 0 to 86400/)).toBeVisible();
      expect(requests).toHaveLength(0);
    });
  }
});

test.describe('AC7 API validation errors', () => {
  test('400 on `from` shows the number error on the field', async ({ page }) => {
    await stubOperators(page);
    await page.route('**/api/v1/calls', (route) =>
      route.fulfill({
        status: 400,
        json: errorBody('validation_error', 'Invalid phone number.', {
          issues: [{ path: ['from'], message: 'Invalid' }],
        }),
      }),
    );
    await page.goto('/');
    await expectOperatorsLoaded(page);
    await fromField(page).fill('12');
    await callButton(page, 'Missed call').click();
    await expect(
      page.getByText('Enter a number with 6 to 15 digits, optionally starting with +.'),
    ).toBeVisible();
    await expect(fromField(page)).toHaveAttribute('aria-invalid', 'true');
  });

  test('400 elsewhere shows an error toast with the API message', async ({ page }) => {
    await stubOperators(page);
    await page.route('**/api/v1/calls', (route) =>
      route.fulfill({
        status: 400,
        json: errorBody('validation_error', 'Body is invalid.', {
          issues: [{ path: ['note'], message: 'Too long' }],
        }),
      }),
    );
    await page.goto('/');
    await expectOperatorsLoaded(page);
    await fromField(page).fill('+48601234567');
    await callButton(page, 'Voicemail').click();
    await expect(page.getByText('400: Body is invalid.')).toBeVisible();
  });

  test('422 unknown_operator marks the Operator field and fetches operators again', async ({
    page,
  }) => {
    let fetches = 0;
    await page.route('**/api/v1/operators', (route) => {
      fetches += 1;
      return route.fulfill({ json: { operators: OPERATORS } });
    });
    await page.route('**/api/v1/calls', (route) =>
      route.fulfill({
        status: 422,
        json: errorBody('unknown_operator', 'No such operator.'),
      }),
    );
    await page.goto('/');
    await expectOperatorsLoaded(page);
    await fromField(page).fill('+48601234567');
    await chooseOperator(page, 'Eva Nováková');
    await page.getByLabel('Duration (s)').fill('5');
    const before = fetches;
    await callButton(page, 'Answered call').click();
    await expect(page.getByText('That operator no longer exists. Choose another.')).toBeVisible();
    await expect.poll(() => fetches).toBeGreaterThan(before);
  });
});

test.describe('AC8 connection errors', () => {
  test('401 shows the API key alert', async ({ page }) => {
    await stubOperators(page);
    await page.route('**/api/v1/calls', (route) =>
      route.fulfill({ status: 401, json: errorBody('unauthenticated', 'Bad key.') }),
    );
    await page.goto('/');
    await expectOperatorsLoaded(page);
    await fromField(page).fill('+48601234567');
    await callButton(page, 'Missed call').click();
    await expect(
      page.getByRole('alert').filter({ hasText: 'The operator app rejected the API key.' }),
    ).toContainText('CONTROL_CENTER_API_KEY');
  });

  test('a network failure shows the "Can\'t reach" alert', async ({ page }) => {
    await stubOperators(page);
    await page.route('**/api/v1/calls', (route) => route.abort('connectionrefused'));
    await page.goto('/');
    await expectOperatorsLoaded(page);
    await fromField(page).fill('+48601234567');
    await callButton(page, 'Missed call').click();
    await expect(
      page.getByRole('alert').filter({ hasText: "Can't reach the operator app at this site." }),
    ).toBeVisible();
  });
});

test('AC9 a double click sends one request and disables all buttons until it answers', async ({
  page,
}) => {
  await stubOperators(page);
  const requests = callRequests(page);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/api/v1/calls', async (route) => {
    await gate;
    await route.fulfill({ status: 201, json: callResponse('missed', '+48601234567') });
  });
  await page.goto('/');
  await expectOperatorsLoaded(page);
  await fromField(page).fill('+48601234567');

  await callButton(page, 'Missed call').dblclick();

  for (const name of ['Missed call', 'Answered call', 'Voicemail'] as const) {
    await expect(callButton(page, name)).toBeDisabled();
  }
  await expect(callButton(page, 'Missed call')).toHaveAttribute('aria-busy', 'true');
  release();
  await expect(page.getByText('Missed call from +48601234567 recorded.')).toBeVisible();
  await expect(callButton(page, 'Voicemail')).toBeEnabled();
  expect(requests).toHaveLength(1);
});

test('AC10 operators failing shows Retry, keeps Answered and Missed working', async ({ page }) => {
  let fail = true;
  await page.route('**/api/v1/operators', (route) =>
    fail
      ? route.fulfill({ status: 500, json: errorBody('internal_error', 'Boom.') })
      : route.fulfill({ json: { operators: OPERATORS } }),
  );
  const requests = callRequests(page);
  await page.route('**/api/v1/calls', (route) =>
    route.fulfill({ status: 201, json: callResponse('missed', '+48601234567') }),
  );
  await page.goto('/');
  const alert = page.getByRole('alert').filter({ hasText: "Couldn't load the operators." });
  await expect(alert).toBeVisible();
  await expect(callButton(page, 'Answered call')).toBeEnabled();

  await fromField(page).fill('+48601234567');
  await callButton(page, 'Missed call').click();
  await expect(page.getByText('Missed call from +48601234567 recorded.')).toBeVisible();
  expect(requests).toHaveLength(1);

  fail = false;
  await alert.getByRole('button', { name: 'Retry' }).click();
  await expect(alert).toHaveCount(0);
  // The alert also leaves while the reload is running, so check that it delivered the list.
  await expectOperatorsLoaded(page);
  await expect(callButton(page, 'Answered call')).toBeEnabled();
});

/** Sends an answered call and checks that it names no operator. */
async function expectAnsweredByNobody(page: Page) {
  await page.route('**/api/v1/calls', (route) =>
    route.fulfill({ status: 201, json: callResponse('answered', '+48601234567') }),
  );
  const requests = callRequests(page);
  await fromField(page).fill('+48601234567');
  await page.getByLabel('Duration (s)').fill('45');
  await callButton(page, 'Answered call').click();
  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0]!.postDataJSON()).not.toHaveProperty('operatorId');
}

test('the Operator select offers Anyone while operators load', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/api/v1/operators', async (route) => {
    await gate;
    await route.fulfill({ json: { operators: OPERATORS } });
  });
  await page.goto('/');
  const operator = page.getByRole('combobox', { name: 'Operator' });
  await expect(operator).toHaveText('Anyone');
  await expect(callButton(page, 'Answered call')).toBeEnabled();
  await operator.click();
  await expect(page.getByRole('option')).toHaveText(['Anyone']);
  await page.keyboard.press('Escape');
  await expectAnsweredByNobody(page);
  release();
  await operator.click();
  await expect(page.getByRole('option')).toHaveText(['Anyone', ...OPERATORS.map((o) => o.name)]);
});

test('an empty operator list offers only Anyone, Answered and Missed work', async ({ page }) => {
  await page.route('**/api/v1/operators', (route) => route.fulfill({ json: { operators: [] } }));
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Operator' }).click();
  await expect(page.getByRole('option')).toHaveText(['Anyone']);
  await page.keyboard.press('Escape');
  await expect(callButton(page, 'Missed call')).toBeEnabled();
  await expectAnsweredByNobody(page);
});
