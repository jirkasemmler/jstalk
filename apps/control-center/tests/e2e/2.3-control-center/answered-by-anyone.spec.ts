import { expect, test, type Page } from '@playwright/test';
import {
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

// Spec 4.2, "Answered call by anyone".
const NUMBER = '+48601234567';
const ANYONE_BODY = { type: 'answered', from: NUMBER, durationSeconds: 45 };
const toast = (page: Page) => page.getByText(`Answered call from ${NUMBER} recorded.`);
const operatorField = (page: Page) => page.getByRole('combobox', { name: 'Operator' });

async function fillAnswered(page: Page) {
  await fromField(page).fill(NUMBER);
  await page.getByLabel('Duration (s)').fill('45');
}

async function stubRecord(page: Page) {
  await page.route('**/api/v1/calls', (route) =>
    route.fulfill({ status: 201, json: callResponse('answered', NUMBER) }),
  );
}

test('4.2 AC1 a fresh page sends an answered call without operatorId', async ({ page }) => {
  await stubOperators(page);
  await stubRecord(page);
  const requests = callRequests(page);
  await page.goto('/');
  await expectOperatorsLoaded(page);
  await expect(operatorField(page)).toHaveText('Anyone');
  await fillAnswered(page);

  await callButton(page, 'Answered call').click();

  await expect(toast(page)).toBeVisible();
  expect(requests[0]!.postDataJSON()).toEqual(ANYONE_BODY);
});

test('4.2 AC2 a chosen operator is sent, Anyone after switching back is not', async ({ page }) => {
  await stubOperators(page);
  await stubRecord(page);
  const requests = callRequests(page);
  await page.goto('/');
  await expectOperatorsLoaded(page);
  await operatorField(page).click();
  await expect(page.getByRole('option')).toHaveText(['Anyone', ...OPERATORS.map((o) => o.name)]);
  await page.keyboard.press('Escape');
  await fillAnswered(page);

  await chooseOperator(page, 'Eva Nováková');
  await callButton(page, 'Answered call').click();
  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0]!.postDataJSON()).toEqual({ ...ANYONE_BODY, operatorId: 'op_eva' });

  await chooseOperator(page, 'Anyone');
  await callButton(page, 'Answered call').click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1]!.postDataJSON()).toEqual(ANYONE_BODY);
});

test('4.2 AC3 with operators failing, an answered call by Anyone is still sent', async ({
  page,
}) => {
  await page.route('**/api/v1/operators', (route) =>
    route.fulfill({ status: 500, json: errorBody('internal_error', 'Boom.') }),
  );
  await stubRecord(page);
  const requests = callRequests(page);
  await page.goto('/');
  await expect(
    page.getByRole('alert').filter({ hasText: "Couldn't load the operators." }),
  ).toBeVisible();
  await fillAnswered(page);

  await callButton(page, 'Answered call').click();

  await expect(toast(page)).toBeVisible();
  expect(requests[0]!.postDataJSON()).toEqual(ANYONE_BODY);
});

test('4.2 AC4 unknown_operator shows the error, returns to Anyone and reloads', async ({
  page,
}) => {
  let fetches = 0;
  await page.route('**/api/v1/operators', (route) => {
    fetches += 1;
    return route.fulfill({ json: { operators: OPERATORS } });
  });
  await page.route('**/api/v1/calls', (route) =>
    route.fulfill({ status: 422, json: errorBody('unknown_operator', 'No such operator.') }),
  );
  await page.goto('/');
  await expectOperatorsLoaded(page);
  await fillAnswered(page);
  await chooseOperator(page, 'Eva Nováková');
  const before = fetches;

  await callButton(page, 'Answered call').click();

  await expect(page.getByText('That operator no longer exists. Choose another.')).toBeVisible();
  await expect(operatorField(page)).toHaveText('Anyone');
  await expect.poll(() => fetches).toBeGreaterThan(before);
});
