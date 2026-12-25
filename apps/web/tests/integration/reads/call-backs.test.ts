import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { request, signIn } from '../../helpers';
import { fixtures } from './fixtures';

const MIN = 60_000;
const NOW = Date.UTC(2026, 11, 22, 11, 0, 0);
let cookie: string;

beforeAll(async () => {
  await fixtures.operator('Eva Nováková', 'eva@x.test');
  cookie = await signIn('eva@x.test', 'operator-pass-1');
});
afterEach(() => vi.useRealTimers());

const read = async (path: string) => (await request('GET', `/api/v1${path}`, { cookie })).json();

function waitingCustomer() {
  const customerId = fixtures.customer();
  const caseId = fixtures.case({ customerId, openedAt: NOW - 60 * MIN });
  fixtures.call({ customerId, caseId, type: 'missed', startedAt: NOW - 60 * MIN });
  return { customerId, caseId };
}

describe('reads and call backs (spec 4.3)', () => {
  it.each(['answered', 'no_answer'])(
    'AC4 · a %s call back changes neither the summary nor callCount',
    async (result) => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(NOW);
      const { customerId, caseId } = waitingCustomer();
      const summary = await read('/summary');
      expect((await read(`/customers/${customerId}`)).openCase.callCount).toBe(1);

      const response = await request('POST', `/api/v1/cases/${caseId}/call-backs`, {
        cookie,
        body: { result },
      });
      expect(response.status).toBe(201);
      vi.setSystemTime(NOW + MIN);

      expect((await read('/summary')).callLog).toEqual(summary.callLog);
      expect((await read(`/customers/${customerId}`)).openCase.callCount).toBe(1);
      const listed = (await read('/cases')).cases.find((c: { id: string }) => c.id === caseId);
      expect(listed.callCount).toBe(1);
    },
  );

  it('AC6 · callBack is true on open cases and false on closed ones', async () => {
    const { customerId, caseId } = waitingCustomer();
    const closedId = fixtures.case({ customerId, openedAt: NOW - 90 * MIN, closedAt: NOW });

    const { cases } = await read('/cases');
    const listed = cases.find((c: { id: string }) => c.id === caseId);
    expect(listed.allowedActions.callBack).toBe(true);
    const customer = await read(`/customers/${customerId}`);
    expect(customer.openCase.allowedActions.callBack).toBe(true);
    expect(customer.lastClosedCase).toMatchObject({
      id: closedId,
      allowedActions: { callBack: false },
    });
  });
});
