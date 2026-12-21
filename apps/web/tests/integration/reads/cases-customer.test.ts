import { beforeAll, describe, expect, it } from 'vitest';
import { request, signIn } from '../../helpers';
import { fixtures } from './fixtures';

const H = 3_600_000;
const T0 = Date.UTC(2026, 11, 20, 8, 0, 0);
let cookie: string;
let eva: { id: string };
let tomas: { id: string };

beforeAll(async () => {
  eva = await fixtures.operator('Eva Nováková', 'eva@x.test');
  tomas = await fixtures.operator('Tomáš Svoboda', 'tomas@x.test');
  cookie = await signIn('eva@x.test', 'operator-pass-1');
});

const get = (path: string) => request('GET', path, { cookie });

describe('work list', () => {
  it('AC5 · ties by id, closed cases never appear', async () => {
    const c1 = fixtures.customer();
    const c2 = fixtures.customer();
    const c3 = fixtures.customer();
    const openedAt = T0 - 10 * H; // the oldest, so they lead the list
    fixtures.case({ customerId: c1, openedAt, id: 'case_tie_b' });
    fixtures.case({ customerId: c2, openedAt, id: 'case_tie_a' });
    fixtures.case({ customerId: c3, openedAt: openedAt - H, closedAt: T0, id: 'case_tie_closed' });
    for (const q of ['', '?owner=none', '?owner=me', '?owner=others']) {
      const { cases } = await (await get(`/api/v1/cases${q}`)).json();
      expect(cases.map((c: { id: string }) => c.id)).not.toContain('case_tie_closed');
    }
    const { cases } = await (await get('/api/v1/cases')).json();
    expect(cases.slice(0, 2).map((c: { id: string }) => c.id)).toEqual([
      'case_tie_a',
      'case_tie_b',
    ]);
  });

  it('AC6 · latest promise is the higher seq, also with equal createdAt', async () => {
    const customerId = fixtures.customer();
    const caseId = fixtures.case({
      customerId,
      openedAt: T0,
      ownerId: eva.id,
      openReason: 'promise',
    });
    fixtures.event({ caseId, type: 'promise', createdAt: T0, operatorId: eva.id, text: 'first' });
    fixtures.event({
      caseId,
      type: 'promise',
      createdAt: T0,
      operatorId: tomas.id,
      text: 'second',
    });
    const { cases } = await (await get('/api/v1/cases?owner=me')).json();
    const row = cases.find((c: { id: string }) => c.id === caseId);
    expect(row.latestPromise).toMatchObject({
      text: 'second',
      operator: { name: 'Tomáš Svoboda' },
    });
  });

  it.each(['?owner=all', '?owner=', '?owner=me&owner=none'])(
    'AC7 · %s is a validation error',
    async (q) => {
      const response = await get(`/api/v1/cases${q}`);
      expect(response.status).toBe(400);
      expect((await response.json()).error.code).toBe('validation_error');
    },
  );
});

describe('customer', () => {
  it('AC8 · unknown id is 404 for the customer and the timeline', async () => {
    for (const path of ['/api/v1/customers/nope', '/api/v1/customers/nope/timeline']) {
      const response = await get(path);
      expect(response.status).toBe(404);
      expect((await response.json()).error.code).toBe('not_found');
    }
  });

  it('AC9 · open case plus an older closed case', async () => {
    const customerId = fixtures.customer('Open and closed');
    const closedId = fixtures.case({
      customerId,
      openedAt: T0 - 5 * H,
      closedAt: T0 - 4 * H,
      closedById: tomas.id,
      outcome: 'done',
    });
    const openId = fixtures.case({ customerId, openedAt: T0 });
    const body = await (await get(`/api/v1/customers/${customerId}`)).json();
    expect(body.customer).toMatchObject({ id: customerId, name: 'Open and closed' });
    expect(body.openCase).toMatchObject({
      id: openId,
      status: 'open',
      closedAt: null,
      closedBy: null,
      outcome: null,
    });
    expect(body.lastClosedCase).toMatchObject({
      id: closedId,
      status: 'closed',
      closedBy: { name: 'Tomáš Svoboda' },
      outcome: 'done',
    });
    expect(body.lastClosedCase.allowedActions.reopen).toBe(false);
    expect(body.canLogPromise).toBe(false);
    expect(body.canReopen).toBe(false);
  });

  it('AC10 · two closed cases, no open one', async () => {
    const customerId = fixtures.customer();
    fixtures.case({ customerId, openedAt: T0 - 9 * H, closedAt: T0 - 8 * H });
    const later = fixtures.case({
      customerId,
      openedAt: T0 - 7 * H,
      closedAt: T0 - 6 * H,
      outcome: 'x',
    });
    const body = await (await get(`/api/v1/customers/${customerId}`)).json();
    expect(body.openCase).toBeNull();
    expect(body.lastClosedCase.id).toBe(later);
    expect(body.lastClosedCase.allowedActions).toEqual({
      take: false,
      handOver: false,
      close: false,
      addNote: false,
      logPromise: false,
      reopen: true,
      callBack: false,
    });
    expect(body.canLogPromise).toBe(true);
    expect(body.canReopen).toBe(true);
  });

  it('AC12 · no cases', async () => {
    const customerId = fixtures.customer();
    const body = await (await get(`/api/v1/customers/${customerId}`)).json();
    expect(body).toMatchObject({
      openCase: null,
      lastClosedCase: null,
      canLogPromise: true,
      canReopen: false,
    });
  });
});
