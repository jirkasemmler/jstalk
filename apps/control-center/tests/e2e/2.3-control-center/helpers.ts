import { expect, type Page, type Request } from '@playwright/test';

export const OPERATORS = [
  { id: 'op_eva', name: 'Eva Nováková' },
  { id: 'op_tomas', name: 'Tomáš Svoboda' },
];

export const MAX_CALL_DURATION_SECONDS = 86400;

export function callResponse(type: 'missed' | 'answered' | 'voicemail', phoneNumber: string) {
  return {
    call: {
      id: 'call_1',
      customerId: 'cus_1',
      type,
      startedAt: '2026-12-21T07:15:00.000Z',
      durationSeconds: type === 'answered' ? 45 : null,
      operator: null,
      note: null,
      caseId: 'case_1',
    },
    customer: { id: 'cus_1', phoneNumber, name: null },
    caseEffect: 'opened',
    caseId: 'case_1',
  };
}

export function errorBody(code: string, message: string, details: object = {}) {
  return { error: { code, message, details } };
}

/** Answers `GET /api/v1/operators` with a fixed list, so tests don't depend on the mock's example. */
export async function stubOperators(page: Page) {
  await page.route('**/api/v1/operators', (route) =>
    route.fulfill({ json: { operators: OPERATORS } }),
  );
}

export function callRequests(page: Page) {
  const seen: Request[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().endsWith('/api/v1/calls')) seen.push(r);
  });
  return seen;
}

export async function chooseOperator(page: Page, name: string) {
  await page.getByRole('combobox', { name: 'Operator' }).click();
  await page.getByRole('option', { name }).click();
}

export const fromField = (page: Page) => page.getByLabel('From number');
export const callButton = (page: Page, name: 'Missed call' | 'Answered call' | 'Voicemail') =>
  page.getByRole('button', { name });

/** The field is usable before the list arrives, so open it and wait for a real operator. */
export async function expectOperatorsLoaded(page: Page) {
  await page.getByRole('combobox', { name: 'Operator' }).click();
  await expect(page.getByRole('option').nth(1)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('option')).toHaveCount(0);
}
