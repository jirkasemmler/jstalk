import { beforeAll, describe, expect, it } from 'vitest';
import { request, signIn } from '../../helpers';
import { fixtures } from './fixtures';

const T0 = Date.UTC(2026, 11, 20, 8, 0, 0);
let cookie: string;
let eva: { id: string };
let tomas: { id: string };

beforeAll(async () => {
  eva = await fixtures.operator('Eva Nováková', 'eva@x.test');
  tomas = await fixtures.operator('Tomáš Svoboda', 'tomas@x.test');
  cookie = await signIn('eva@x.test', 'operator-pass-1');
});

const timeline = async (customerId: string) =>
  (await request('GET', `/api/v1/customers/${customerId}/timeline`, { cookie })).json();

describe('timeline', () => {
  it('AC16 · calls recorded while closed, boundary and older cases', async () => {
    const customerId = fixtures.customer();
    const older = fixtures.case({ customerId, openedAt: T0 - 5000, closedAt: T0 - 4000 });
    const olderCall = fixtures.call({
      customerId,
      type: 'missed',
      startedAt: T0 - 5000,
      caseId: older,
    });
    const openedAt = T0;
    const open = fixtures.case({ customerId, openedAt });
    const during = fixtures.call({
      customerId,
      type: 'answered',
      startedAt: T0 + 1000,
      operatorId: eva.id,
    });
    const exact = fixtures.call({
      customerId,
      type: 'answered',
      startedAt: openedAt,
      operatorId: eva.id,
    });
    const before = fixtures.call({
      customerId,
      type: 'answered',
      startedAt: openedAt - 1,
      operatorId: eva.id,
    });
    const olderClosed = fixtures.event({
      caseId: older,
      type: 'closed',
      createdAt: T0 - 4000,
      operatorId: eva.id,
    });
    const closed = fixtures.event({
      caseId: open,
      type: 'closed',
      createdAt: T0 + 500,
      operatorId: eva.id,
    });
    const reopened = fixtures.event({
      caseId: open,
      type: 'reopened',
      createdAt: T0 + 2000,
      operatorId: eva.id,
    });
    const body = await timeline(customerId);
    const section = (id: string) => body.items.find((i: { id: string }) => i.id === id).section;
    expect(body.openCaseId).toBe(open);
    expect(section(during)).toBe('open_case');
    expect(section(exact)).toBe('open_case');
    expect(section(before)).toBe('earlier');
    expect(section(olderCall)).toBe('earlier');
    expect(section(olderClosed)).toBe('earlier');
    expect(section(closed)).toBe('open_case');
    expect(section(reopened)).toBe('open_case');
  });

  it('AC17 · no open case: everything is earlier', async () => {
    const customerId = fixtures.customer();
    const closed = fixtures.case({ customerId, openedAt: T0, closedAt: T0 + 5 });
    fixtures.call({ customerId, type: 'missed', startedAt: T0, caseId: closed });
    fixtures.event({
      caseId: closed,
      type: 'closed',
      createdAt: T0 + 5,
      operatorId: eva.id,
      text: 'ok',
    });
    const body = await timeline(customerId);
    expect(body.openCaseId).toBeNull();
    expect(body.items).toHaveLength(2);
    expect(body.items.every((i: { section: string }) => i.section === 'earlier')).toBe(true);
  });

  it('AC18 · item fields and times', async () => {
    const customerId = fixtures.customer();
    const caseId = fixtures.case({ customerId, openedAt: T0, ownerId: tomas.id });
    const callId = fixtures.call({
      customerId,
      type: 'answered',
      startedAt: T0 + 1000,
      operatorId: eva.id,
      durationSeconds: 42,
      note: 'called back',
      caseId,
    });
    fixtures.event({
      caseId,
      type: 'handed_over',
      createdAt: T0 + 5000,
      operatorId: eva.id,
      targetOperatorId: tomas.id,
    });
    fixtures.event({
      caseId,
      type: 'note',
      createdAt: T0 + 4000,
      operatorId: eva.id,
      text: 'a note',
    });
    fixtures.event({ caseId, type: 'opened', createdAt: T0, callId });
    const { items } = await timeline(customerId);
    expect(items.map((i: { id: string }) => i.id)).toHaveLength(4);
    const [handed, note, call, opened] = items;
    expect(handed).toMatchObject({
      kind: 'event',
      at: new Date(T0 + 5000).toISOString(),
      caseId,
      event: {
        type: 'handed_over',
        operator: { name: 'Eva Nováková' },
        targetOperator: { name: 'Tomáš Svoboda' },
        callId: null,
        text: null,
      },
    });
    expect(note.event).toMatchObject({ type: 'note', text: 'a note' });
    expect(call).toMatchObject({
      kind: 'call',
      at: new Date(T0 + 1000).toISOString(),
      call: {
        type: 'answered',
        durationSeconds: 42,
        operator: { name: 'Eva Nováková' },
        note: 'called back',
      },
    });
    expect(opened.event).toMatchObject({ type: 'opened', operator: null, callId });
  });
});
