import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { getConfig } from '@/server/config';
import { request } from '../../helpers';
import {
  advance,
  allCaseCount,
  allEventCount,
  caseRow,
  eventsOf,
  freeze,
  get,
  makeOperators,
  missedCall,
  post,
  type Who,
} from './helpers';

let eva: Who, tomas: Who, adam: Who;

beforeAll(async () => {
  ({ eva, tomas, adam } = await makeOperators());
});
beforeEach(() => freeze());
afterEach(() => vi.useRealTimers());

const iso = (ms: number) => new Date(ms).toISOString();
const customerOf = async (customerId: string, who = eva) =>
  (await get(`/customers/${customerId}`, who)).json();

/** An open case owned by `owner` (taken through the API). */
async function ownedCase(owner: Who) {
  const c = await missedCall();
  expect((await post(`/cases/${c.caseId}/take`, owner)).status).toBe(200);
  return c;
}

async function closedCase(owner: Who | null, closer: Who = eva, outcome?: string) {
  const c = owner ? await ownedCase(owner) : await missedCall();
  advance();
  expect(
    (await post(`/cases/${c.caseId}/close`, closer, outcome ? { outcome } : undefined)).status,
  ).toBe(200);
  return c;
}

/** Writes nothing: counts of cases and events are unchanged by `fn`. */
async function writesNothing(fn: () => Promise<Response>) {
  const before = [allCaseCount(), allEventCount()];
  const response = await fn();
  expect([allCaseCount(), allEventCount()]).toEqual(before);
  return response;
}

const ENDPOINTS: Array<{
  name: string;
  path: (id: string) => string;
  body?: unknown;
  owned?: true;
}> = [
  { name: 'customer promise', path: (id) => `/customers/${id}/promises`, body: { text: 'x' } },
  { name: 'take', path: (id) => `/cases/${id}/take` },
  { name: 'case promise', path: (id) => `/cases/${id}/promises`, body: { text: 'x' } },
  { name: 'note', path: (id) => `/cases/${id}/notes`, body: { text: 'x' } },
  { name: 'call back', path: (id) => `/cases/${id}/call-backs`, body: { result: 'answered' } },
  { name: 'handover', path: (id) => `/cases/${id}/handover`, body: { operatorId: 'x' } },
  { name: 'close', path: (id) => `/cases/${id}/close` },
  { name: 'reopen', path: (id) => `/cases/${id}/reopen` },
];

describe('common (AC1, AC1a, AC2)', () => {
  it.each(ENDPOINTS)('AC1 · $name: API key only gives 401, unknown id 404, no CORS', async (e) => {
    const origin = getConfig().controlCenterOrigin;
    const keyOnly = await request('POST', `/api/v1${e.path('whatever')}`, {
      headers: { 'x-api-key': getConfig().controlCenterApiKey },
      origin,
      body: e.body ?? {},
    });
    expect(keyOnly.status).toBe(401);

    const body = e.name === 'handover' ? { operatorId: tomas.id } : e.body;
    const unknown = await post(e.path('does-not-exist'), eva, body, { origin });
    expect(unknown.status).toBe(404);
    expect((await unknown.json()).error.code).toBe('not_found');
    for (const r of [keyOnly, unknown]) {
      expect([...r.headers.keys()].filter((h) => h.startsWith('access-control-allow'))).toEqual([]);
    }
  });

  it.each(ENDPOINTS)('AC1a · $name: an unknown body field gives 400', async (e) => {
    const c = await missedCall();
    const id = e.name === 'customer promise' ? c.customerId : c.caseId;
    const valid = e.name === 'handover' ? { operatorId: tomas.id } : (e.body ?? {});
    for (const bad of [{ x: 1 }, { ...(valid as object), x: 1 }]) {
      const response = await writesNothing(() => post(e.path(id), eva, bad));
      expect(response.status).toBe(400);
      expect((await response.json()).error.code).toBe('validation_error');
    }
  });

  it.each(ENDPOINTS.filter((e) => !['customer promise', 'reopen'].includes(e.name)))(
    'AC2 · $name on a closed case gives 409 case_closed and writes nothing',
    async (e) => {
      const c = await closedCase(tomas);
      const body = e.name === 'handover' ? { operatorId: adam.id } : e.body;
      const response = await writesNothing(() => post(e.path(c.caseId), eva, body));
      expect(response.status).toBe(409);
      expect((await response.json()).error.code).toBe('case_closed');
    },
  );
});

describe('AC3 · responses match the read model, allowed flags match the endpoints', () => {
  it('returned case equals the customer read after each action', async () => {
    const c = await missedCall();
    const check = async (response: Response, key: 'openCase' | 'lastClosedCase' = 'openCase') => {
      const { case: returned } = await response.json();
      expect((await customerOf(c.customerId))[key]).toEqual(returned);
    };
    await check(await post(`/cases/${c.caseId}/take`, eva));
    await check(await post(`/cases/${c.caseId}/promises`, eva, { text: 'p' }));
    await check(await post(`/cases/${c.caseId}/notes`, eva, { text: 'n' }));
    await check(await post(`/cases/${c.caseId}/handover`, eva, { operatorId: tomas.id }));
    await check(await post(`/cases/${c.caseId}/close`, eva), 'lastClosedCase');
    await check(await post(`/cases/${c.caseId}/reopen`, eva));
    // The customer has no open case after the close above; log a promise for it (R8).
    await post(`/cases/${c.caseId}/close`, eva);
    await check(await post(`/customers/${c.customerId}/promises`, eva, { text: 'new case' }));
  });

  const STATES = ['open unowned', 'open owned', 'closed last', 'closed with another open'] as const;
  const ACTIONS = [
    ['take', 'take', (id: string) => `/cases/${id}/take`, () => undefined],
    [
      'handOver',
      'handover',
      (id: string) => `/cases/${id}/handover`,
      () => ({ operatorId: tomas.id }),
    ],
    ['close', 'close', (id: string) => `/cases/${id}/close`, () => undefined],
    ['addNote', 'note', (id: string) => `/cases/${id}/notes`, () => ({ text: 'n' })],
    ['logPromise', 'promise', (id: string) => `/cases/${id}/promises`, () => ({ text: 'p' })],
    ['reopen', 'reopen', (id: string) => `/cases/${id}/reopen`, () => undefined],
  ] as const;

  async function build(state: (typeof STATES)[number]) {
    if (state === 'open unowned') return missedCall();
    if (state === 'open owned') return ownedCase(adam);
    const c = await closedCase(adam);
    if (state === 'closed with another open') {
      advance();
      await post(`/customers/${c.customerId}/promises`, eva, { text: 'new' });
    }
    return c;
  }

  for (const state of STATES) {
    it.each(ACTIONS)(`${state} · flag %s matches %s`, async (flag, _name, path, body) => {
      const c = await build(state);
      const detail = (await customerOf(c.customerId)) as {
        openCase: { id: string; allowedActions: Record<string, boolean> } | null;
        lastClosedCase: { id: string; allowedActions: Record<string, boolean> } | null;
      };
      const target = state.startsWith('closed') ? detail.lastClosedCase! : detail.openCase!;
      const response = await post(path(target.id), eva, body());
      const accepted = response.status < 300;
      expect(accepted).toBe(target.allowedActions[flag]);
    });
  }
});

describe('promise with no open case (R8, AC5-AC7)', () => {
  it('AC5 · opens a promise case owned by the operator', async () => {
    const c = await closedCase(null);
    advance(3_600_000);
    // A customer with no open case: the one closed above.
    const response = await post(`/customers/${c.customerId}/promises`, eva, {
      text: '  call back by 3 pm  ',
    });
    expect(response.status).toBe(201);
    const { case: opened } = await response.json();
    expect(opened).toMatchObject({
      status: 'open',
      openReason: 'promise',
      owner: { id: eva.id },
      openedAt: iso(Date.now()),
      latestPromise: { text: 'call back by 3 pm', operator: { id: eva.id } },
    });
    expect(opened.allowedActions).toMatchObject({ take: false, handOver: true });
    const events = eventsOf(opened.id);
    expect(events.map((e) => [e.type, e.operatorId, e.callId, e.text])).toEqual([
      ['opened', eva.id, null, null],
      ['promise', eva.id, null, 'call back by 3 pm'],
    ]);
    expect(events[0]!.seq).toBeLessThan(events[1]!.seq);
    expect(events.every((e) => e.createdAt === Date.now())).toBe(true);
  });

  it('AC6 · an open case gives 409 case_already_open with its id', async () => {
    const c = await missedCall();
    const response = await writesNothing(() =>
      post(`/customers/${c.customerId}/promises`, eva, { text: 'x' }),
    );
    expect(response.status).toBe(409);
    const body = await response.json();
    expect(body.error.code).toBe('case_already_open');
    expect(body.error.details.caseId).toBe(c.caseId);
  });

  it('AC7 · a closed last case stays unchanged', async () => {
    const c = await closedCase(tomas, eva, 'done');
    const before = caseRow(c.caseId);
    advance();
    const response = await post(`/customers/${c.customerId}/promises`, adam, { text: 'again' });
    expect(response.status).toBe(201);
    expect((await response.json()).case.id).not.toBe(c.caseId);
    expect(caseRow(c.caseId)).toEqual(before);
  });
});

describe('promise on an open case (R9, AC9, AC10)', () => {
  it('AC9 · an unowned case is taken first', async () => {
    const c = await missedCall();
    const response = await post(`/cases/${c.caseId}/promises`, eva, { text: 'soon' });
    expect(response.status).toBe(201);
    expect((await response.json()).case.owner.id).toBe(eva.id);
    expect(eventsOf(c.caseId).map((e) => [e.type, e.operatorId])).toEqual([
      ['opened', null],
      ['taken', eva.id],
      ['promise', eva.id],
    ]);
  });

  it('AC10 · an owned case keeps its owner', async () => {
    for (const owner of [tomas, eva]) {
      const c = await ownedCase(owner);
      const response = await post(`/cases/${c.caseId}/promises`, eva, { text: 'soon' });
      expect(response.status).toBe(201);
      expect((await response.json()).case.owner.id).toBe(owner.id);
      expect(eventsOf(c.caseId).map((e) => e.type)).toEqual(['opened', 'taken', 'promise']);
      expect(eventsOf(c.caseId).at(-1)).toMatchObject({ type: 'promise', operatorId: eva.id });
    }
  });
});

describe('take (R10, AC11-AC14)', () => {
  it('AC11 · takes with no body, an empty body and {}', async () => {
    const bodies: Array<Record<string, unknown>> = [{}, { rawBody: '' }, { body: {} }];
    for (const extra of bodies) {
      const c = await missedCall();
      const response = await request('POST', `/api/v1/cases/${c.caseId}/take`, {
        cookie: eva.cookie,
        ...extra,
      });
      expect(response.status).toBe(200);
      expect((await response.json()).case.owner.id).toBe(eva.id);
      expect(eventsOf(c.caseId).filter((e) => e.type === 'taken')).toHaveLength(1);
    }
  });

  it('AC12 · an owned case gives 409 case_already_owned', async () => {
    for (const owner of [tomas, eva]) {
      const c = await ownedCase(owner);
      const response = await writesNothing(() => post(`/cases/${c.caseId}/take`, eva));
      expect(response.status).toBe(409);
      expect((await response.json()).error.code).toBe('case_already_owned');
      expect(caseRow(c.caseId).ownerId).toBe(owner.id);
    }
  });

  it('AC13 · a closed, owned case gives case_closed', async () => {
    const c = await closedCase(tomas);
    const response = await post(`/cases/${c.caseId}/take`, eva);
    expect((await response.json()).error.code).toBe('case_closed');
  });

  it('AC14 · two simultaneous takes: one wins', async () => {
    const c = await missedCall();
    const [a, b] = await Promise.all([
      post(`/cases/${c.caseId}/take`, eva),
      post(`/cases/${c.caseId}/take`, tomas),
    ]);
    expect([a.status, b.status].sort()).toEqual([200, 409]);
    const loser = a.status === 409 ? a : b;
    expect((await loser.json()).error.code).toBe('case_already_owned');
    expect(eventsOf(c.caseId).filter((e) => e.type === 'taken')).toHaveLength(1);
  });
});

describe('note (R11, AC15)', () => {
  it('AC15 · adds a trimmed note and keeps the owner', async () => {
    const c = await ownedCase(tomas);
    const response = await post(`/cases/${c.caseId}/notes`, eva, { text: '  left a voicemail  ' });
    expect(response.status).toBe(201);
    expect((await response.json()).case.owner.id).toBe(tomas.id);
    expect(eventsOf(c.caseId).at(-1)).toMatchObject({
      type: 'note',
      operatorId: eva.id,
      text: 'left a voicemail',
      createdAt: Date.now(),
    });
  });
});

describe('texts (R15, AC16, AC17)', () => {
  const rule = [
    ['customer promise', 500],
    ['case promise', 500],
    ['note', 2000],
  ] as const;

  it.each(rule)('AC16 · %s: length limits', async (name, max) => {
    const target = ENDPOINTS.find((e) => e.name === name)!;
    for (const [text, status] of [
      ['   ', 400],
      ['a'.repeat(max + 1), 400],
      [`  ${'a'.repeat(max)}  `, 201],
    ] as const) {
      const c = await (name === 'customer promise' ? closedCase(null) : missedCall());
      const id = name === 'customer promise' ? c.customerId : c.caseId;
      const send = () => post(target.path(id), eva, { text });
      const response = status === 400 ? await writesNothing(send) : await send();
      expect(response.status).toBe(status);
      if (status === 400) expect((await response.json()).error.code).toBe('validation_error');
    }
    const c = await (name === 'customer promise' ? closedCase(null) : missedCall());
    const id = name === 'customer promise' ? c.customerId : c.caseId;
    const response = await writesNothing(() => post(target.path(id), eva, {}));
    expect(response.status).toBe(400);
  });

  it.each(['/promises', '/notes', '/handover', '/close'])(
    'AC17 · %s with a body that is not JSON gives invalid_json',
    async (suffix) => {
      const c = await missedCall();
      const response = await request('POST', `/api/v1/cases/${c.caseId}${suffix}`, {
        cookie: eva.cookie,
        rawBody: '{not json',
      });
      expect(response.status).toBe(400);
      expect((await response.json()).error.code).toBe('invalid_json');
    },
  );
});

describe('hand over (R12, AC18-AC21)', () => {
  it('AC18 · a non-owner hands the case on', async () => {
    const c = await ownedCase(tomas);
    const response = await post(`/cases/${c.caseId}/handover`, adam, { operatorId: eva.id });
    expect(response.status).toBe(200);
    expect((await response.json()).case.owner.id).toBe(eva.id);
    expect(eventsOf(c.caseId).at(-1)).toMatchObject({
      type: 'handed_over',
      operatorId: adam.id,
      targetOperatorId: eva.id,
    });
  });

  it('AC19 · the owner hands the case on', async () => {
    const c = await ownedCase(eva);
    const response = await post(`/cases/${c.caseId}/handover`, eva, { operatorId: tomas.id });
    expect(response.status).toBe(200);
    expect((await response.json()).case.owner.id).toBe(tomas.id);
  });

  it('AC20 · each check alone', async () => {
    const owned = await ownedCase(tomas);
    const unowned = await missedCall();
    const closed = await closedCase(tomas);
    const handover = (id: string, body: unknown) => post(`/cases/${id}/handover`, eva, body);
    const cases: Array<[() => Promise<Response>, number, string]> = [
      [() => handover(owned.caseId, {}), 400, 'validation_error'],
      [() => handover(owned.caseId, { operatorId: 5 }), 400, 'validation_error'],
      [() => handover('nope', { operatorId: adam.id }), 404, 'not_found'],
      [() => handover(closed.caseId, { operatorId: adam.id }), 409, 'case_closed'],
      [() => handover(unowned.caseId, { operatorId: adam.id }), 409, 'case_unowned'],
      [() => handover(owned.caseId, { operatorId: 'ghost' }), 422, 'unknown_operator'],
      [() => handover(owned.caseId, { operatorId: eva.id }), 422, 'handover_to_self'],
      [() => handover(owned.caseId, { operatorId: tomas.id }), 422, 'already_owner'],
    ];
    for (const [call, status, code] of cases) {
      const response = await writesNothing(call);
      expect([response.status, (await response.json()).error.code]).toEqual([status, code]);
    }
  });

  it('AC21 · when two checks fail, the earlier answers', async () => {
    const eAdam = { operatorId: adam.id };
    const handover = (id: string, body: unknown) => post(`/cases/${id}/handover`, eva, body);
    const codeOf = async (r: Response) => (await r.json()).error.code;

    expect(await codeOf(await handover('nope', {}))).toBe('validation_error');

    const closedUnowned = await closedCase(null);
    expect(await codeOf(await handover(closedUnowned.caseId, eAdam))).toBe('case_closed');

    const unowned = await missedCall();
    expect(await codeOf(await handover(unowned.caseId, { operatorId: 'ghost' }))).toBe(
      'case_unowned',
    );

    const closedOwned = await closedCase(tomas);
    expect(await codeOf(await handover(closedOwned.caseId, { operatorId: 'ghost' }))).toBe(
      'case_closed',
    );

    const evas = await ownedCase(eva);
    expect(await codeOf(await handover(evas.caseId, { operatorId: eva.id }))).toBe(
      'handover_to_self',
    );
  });
});

describe('close (R13, AC22-AC25)', () => {
  it('AC22 · closes with a trimmed outcome, the owner stays', async () => {
    const c = await ownedCase(tomas);
    advance();
    const response = await post(`/cases/${c.caseId}/close`, eva, {
      outcome: '  delivery date sent  ',
    });
    expect(response.status).toBe(200);
    const { case: closed } = await response.json();
    expect(closed).toMatchObject({
      status: 'closed',
      closedAt: iso(Date.now()),
      closedBy: { id: eva.id },
      outcome: 'delivery date sent',
      owner: { id: tomas.id },
      allowedActions: {
        take: false,
        handOver: false,
        close: false,
        addNote: false,
        logPromise: false,
        reopen: true,
      },
    });
    expect(eventsOf(c.caseId).at(-1)).toMatchObject({
      type: 'closed',
      operatorId: eva.id,
      text: 'delivery date sent',
    });
  });

  it('AC23 · no outcome stores null', async () => {
    const variants: Array<Record<string, unknown>> = [
      {},
      { rawBody: '' },
      { body: { outcome: '   ' } },
      { body: {} },
    ];
    for (const extra of variants) {
      const c = await missedCall();
      const response = await request('POST', `/api/v1/cases/${c.caseId}/close`, {
        cookie: eva.cookie,
        ...extra,
      });
      expect(response.status).toBe(200);
      const { case: closed } = await response.json();
      expect(closed.outcome).toBeNull();
      expect(closed.owner).toBeNull();
      expect(eventsOf(c.caseId).at(-1)!.text).toBeNull();
    }
  });

  it('AC24 · outcome length limit is 1000 after trimming', async () => {
    const a = await missedCall();
    const tooLong = await writesNothing(() =>
      post(`/cases/${a.caseId}/close`, eva, { outcome: 'a'.repeat(1001) }),
    );
    expect(tooLong.status).toBe(400);
    const ok = await post(`/cases/${a.caseId}/close`, eva, { outcome: ` ${'a'.repeat(1000)} ` });
    expect(ok.status).toBe(200);
  });

  it('AC25 · closing twice gives case_closed', async () => {
    const c = await closedCase(null);
    const response = await post(`/cases/${c.caseId}/close`, eva);
    expect([response.status, (await response.json()).error.code]).toEqual([409, 'case_closed']);
  });
});

describe('reopen (R14, AC26-AC31)', () => {
  it('AC26 · keeps owner and openedAt, clears the closing fields', async () => {
    for (const extra of [{}, { rawBody: '' }, { body: {} }] as Array<Record<string, unknown>>) {
      const c = await closedCase(tomas, eva, 'sent');
      const openedAt = caseRow(c.caseId).openedAt;
      advance();
      const response = await request('POST', `/api/v1/cases/${c.caseId}/reopen`, {
        cookie: eva.cookie,
        ...extra,
      });
      expect(response.status).toBe(200);
      expect((await response.json()).case).toMatchObject({
        status: 'open',
        closedAt: null,
        closedBy: null,
        outcome: null,
        owner: { id: tomas.id },
        openedAt: iso(openedAt),
      });
      const events = eventsOf(c.caseId);
      expect(events.filter((e) => e.type === 'reopened')).toHaveLength(1);
      expect(events.at(-1)).toMatchObject({ type: 'reopened', operatorId: eva.id });
      expect(events.find((e) => e.type === 'closed')!.text).toBe('sent');
    }
  });

  it('AC27 · an unowned closed case reopens unowned', async () => {
    const c = await closedCase(null);
    const response = await post(`/cases/${c.caseId}/reopen`, eva);
    expect(response.status).toBe(200);
    const { case: reopened } = await response.json();
    expect(reopened.owner).toBeNull();
    expect(reopened.allowedActions.take).toBe(true);
  });

  it('AC28 · an open case gives case_not_closed', async () => {
    const c = await missedCall();
    const response = await post(`/cases/${c.caseId}/reopen`, eva);
    expect([response.status, (await response.json()).error.code]).toEqual([409, 'case_not_closed']);
  });

  it('AC29 · another open case gives other_case_open', async () => {
    const c = await closedCase(null);
    advance();
    await post(`/customers/${c.customerId}/promises`, eva, { text: 'new' });
    const response = await writesNothing(() => post(`/cases/${c.caseId}/reopen`, eva));
    expect([response.status, (await response.json()).error.code]).toEqual([409, 'other_case_open']);
  });

  async function twoClosed() {
    const first = await closedCase(null);
    advance();
    const second = await (async () => {
      const r = await post(`/customers/${first.customerId}/promises`, eva, { text: 'again' });
      const id = (await r.json()).case.id as string;
      advance();
      expect((await post(`/cases/${id}/close`, eva)).status).toBe(200);
      return id;
    })();
    return { customerId: first.customerId, older: first.caseId, newer: second };
  }

  it('AC30 · only the last closed case reopens', async () => {
    const { older, newer } = await twoClosed();
    const refused = await writesNothing(() => post(`/cases/${older}/reopen`, eva));
    expect([refused.status, (await refused.json()).error.code]).toEqual([
      409,
      'not_last_closed_case',
    ]);
    expect((await post(`/cases/${newer}/reopen`, eva)).status).toBe(200);
  });

  it('AC31 · other_case_open wins over not_last_closed_case', async () => {
    const { customerId, older } = await twoClosed();
    advance();
    await post(`/customers/${customerId}/promises`, eva, { text: 'open again' });
    const response = await post(`/cases/${older}/reopen`, eva);
    expect((await response.json()).error.code).toBe('other_case_open');
  });
});

describe('journey (AC32)', () => {
  it('missed call, take, promise, hand over, close, reopen', async () => {
    const startedAt = '2026-12-21T07:15:00.000Z';
    const c = await missedCall(startedAt);
    advance();
    expect((await post(`/cases/${c.caseId}/take`, eva)).status).toBe(200);
    advance();
    expect((await post(`/cases/${c.caseId}/promises`, eva, { text: 'by 3 pm' })).status).toBe(201);
    advance();
    expect((await post(`/cases/${c.caseId}/handover`, eva, { operatorId: tomas.id })).status).toBe(
      200,
    );
    advance();
    expect((await post(`/cases/${c.caseId}/close`, tomas, { outcome: 'sent' })).status).toBe(200);
    advance();
    const reopened = await post(`/cases/${c.caseId}/reopen`, eva);
    expect(reopened.status).toBe(200);
    expect((await reopened.json()).case).toMatchObject({
      status: 'open',
      owner: { id: tomas.id },
      openedAt: startedAt,
    });
    expect(eventsOf(c.caseId).map((e) => e.type)).toEqual([
      'opened',
      'taken',
      'promise',
      'handed_over',
      'closed',
      'reopened',
    ]);
  });
});
