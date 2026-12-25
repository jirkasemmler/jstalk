import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { getConfig } from '@/server/config';
import { calls } from '@/server/db/schema';
import { request } from '../../helpers';
import {
  advance,
  allEventCount,
  caseRow,
  db,
  freeze,
  get,
  makeOperators,
  missedCall,
  post,
  type Who,
} from './helpers';

let eva: Who, tomas: Who;

beforeAll(async () => {
  ({ eva, tomas } = await makeOperators());
});
beforeEach(() => freeze());
afterEach(() => vi.useRealTimers());

const allCalls = () => db.select().from(calls).all().length;
const callBack = (caseId: string, who: Who, body: unknown) =>
  post(`/cases/${caseId}/call-backs`, who, body);
const timelineOf = async (customerId: string) =>
  (await (await get(`/customers/${customerId}/timeline`, eva)).json()).items;

async function ownedCase(owner: Who) {
  const c = await missedCall();
  expect((await post(`/cases/${c.caseId}/take`, owner)).status).toBe(200);
  advance();
  return c;
}

describe('POST /cases/{id}/call-backs (spec 4.3)', () => {
  it.each(['answered', 'no_answer'])(
    'AC1 · %s: 201, the case stays open and unchanged, the call is on the timeline',
    async (result) => {
      const { caseId, customerId } = await ownedCase(eva);
      const before = caseRow(caseId);

      const response = await callBack(caseId, eva, { result, note: '  after lunch  ' });

      expect(response.status).toBe(201);
      const body = await response.json();
      expect(body.case).toMatchObject({ status: 'open', owner: { id: eva.id }, callCount: 1 });
      expect(body.case.openedAt).toBe(new Date(before.openedAt).toISOString());
      expect(caseRow(caseId)).toEqual(before);
      const [first] = await timelineOf(customerId);
      expect(first).toMatchObject({
        kind: 'call',
        section: 'open_case',
        caseId,
        at: new Date(Date.now()).toISOString(),
        call: {
          direction: 'outgoing',
          type: result,
          durationSeconds: null,
          operator: { id: eva.id, name: eva.name },
          note: 'after lunch',
        },
      });
    },
  );

  it('AC1 · without a note the call has none', async () => {
    const { caseId, customerId } = await ownedCase(eva);
    expect((await callBack(caseId, eva, { result: 'answered' })).status).toBe(201);
    expect((await timelineOf(customerId))[0].call.note).toBeNull();
  });

  it('AC2 · an unowned case is taken first, the call shows directly above "taken"', async () => {
    const { caseId, customerId } = await missedCall();
    advance();

    const response = await callBack(caseId, eva, { result: 'no_answer' });

    expect(response.status).toBe(201);
    expect((await response.json()).case.owner).toMatchObject({ id: eva.id });
    const items = await timelineOf(customerId);
    expect(items[0]).toMatchObject({ kind: 'call', call: { direction: 'outgoing' } });
    expect(items[1]).toMatchObject({ kind: 'event', event: { type: 'taken' } });
    expect(items[1].at).toBe(items[0].at);
  });

  it("AC3 · a colleague's case stays theirs, with no new case event", async () => {
    const { caseId } = await ownedCase(tomas);
    const events = allEventCount();

    const response = await callBack(caseId, eva, { result: 'answered' });

    expect(response.status).toBe(201);
    expect((await response.json()).case.owner).toMatchObject({ id: tomas.id });
    expect(allEventCount()).toBe(events);
  });

  it('AC5 · closed 409, unknown 404, bad result 400, no session 401; nothing stored', async () => {
    const closed = await ownedCase(eva);
    expect((await post(`/cases/${closed.caseId}/close`, eva)).status).toBe(200);
    const open = await ownedCase(eva);
    const before = [allCalls(), allEventCount()];

    const onClosed = await callBack(closed.caseId, eva, { result: 'answered' });
    expect(onClosed.status).toBe(409);
    expect((await onClosed.json()).error.code).toBe('case_closed');
    expect((await callBack('does-not-exist', eva, { result: 'answered' })).status).toBe(404);
    for (const body of [{ result: 'missed' }, {}, { result: 'answered', note: '   ' }]) {
      expect((await callBack(open.caseId, eva, body)).status).toBe(400);
    }
    const path = `/api/v1/cases/${open.caseId}/call-backs`;
    const body = { result: 'answered' };
    expect((await request('POST', path, { body })).status).toBe(401);
    const keyOnly = { headers: { 'x-api-key': getConfig().controlCenterApiKey }, body };
    expect((await request('POST', path, keyOnly)).status).toBe(401);

    expect([allCalls(), allEventCount()]).toEqual(before);
  });
});
