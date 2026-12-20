import { CasesResponseSchema, SummaryResponseSchema } from '@jstalk/contract';
import { expect, test } from '@playwright/test';

const PRISM = 'http://localhost:4010';

test('AC17 · Prism answers from the examples when a credential is present', async ({ request }) => {
  const cases = await request.get(`${PRISM}/api/v1/cases?owner=none`, {
    headers: { Cookie: 'better-auth.session_token=anything' },
  });
  expect(cases.status()).toBe(200);
  expect(CasesResponseSchema.safeParse(await cases.json()).success).toBe(true);

  const operators = await request.get(`${PRISM}/api/v1/operators`, {
    headers: { 'X-API-Key': 'anything' },
  });
  expect(operators.status()).toBe(200);

  // No credential, no answer
  expect((await request.get(`${PRISM}/api/v1/cases`)).status()).toBe(401);
});

test('AC18 · the dev web app answers /api/v1 from the mock and keeps real sign-in', async ({
  page,
  baseURL,
}) => {
  const signIn = await page.request.post('/api/auth/sign-in/email', {
    data: { email: 'eva@jstalk.test', password: 'eva-demo-2026' },
    headers: { Origin: baseURL! },
  });
  expect(signIn.status()).toBe(200);

  await page.goto('/');
  const summary = await page.evaluate(async () => {
    const response = await fetch('/api/v1/summary');
    return { status: response.status, body: await response.json() };
  });
  expect(summary.status).toBe(200);
  expect(SummaryResponseSchema.safeParse(summary.body).success).toBe(true);
  expect(summary.body.reality.waitingCustomers).toBe(3); // the mock's example, not a 501

  const session = await page.evaluate(async () => (await fetch('/api/auth/get-session')).json());
  expect(session.user.name).toBe('Eva Nováková');
});
