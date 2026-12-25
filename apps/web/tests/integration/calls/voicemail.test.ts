import { eq } from 'drizzle-orm';
import { beforeAll, describe, expect, it } from 'vitest';
import { getDb } from '@/server/db/client';
import { calls } from '@/server/db/schema';
import { apiKeyHeaders, createOperator, request, signIn } from '../../helpers';

// Spec 4.5, "Voicemail message".
const db = getDb();
let cookie: string;
let n = 0;
const phone = () => `+4207450${String(++n).padStart(5, '0')}`;

const post = (body: unknown) =>
  request('POST', '/api/v1/calls', { headers: apiKeyHeaders(), body });
const timelineOf = async (customerId: string) =>
  (await request('GET', `/api/v1/customers/${customerId}/timeline`, { cookie })).json();

beforeAll(async () => {
  await createOperator('Eva Nováková', 'eva@jstalk.test', 'operator-pass-1');
  cookie = await signIn('eva@jstalk.test', 'operator-pass-1');
});

describe('voicemail with a message', () => {
  it('AC1 · is stored trimmed, opens or joins a case and is returned in full', async () => {
    const from = phone();
    const long = `Where is my order? ${'x'.repeat(981)}`;
    expect(long).toHaveLength(1000);

    const first = await post({
      type: 'voicemail',
      from,
      note: `  ${long}  `,
      startedAt: '2026-12-21T07:00:00.000Z',
    });
    expect(first.status).toBe(201);
    const opened = await first.json();
    expect(opened.caseEffect).toBe('opened');
    expect(opened.call.note).toBe(long);
    const [row] = db.select().from(calls).where(eq(calls.id, opened.call.id)).all();
    expect(row!.note).toBe(long);

    const joined = await (
      await post({
        type: 'voicemail',
        from,
        note: 'Second message',
        startedAt: '2026-12-21T08:00:00.000Z',
      })
    ).json();
    expect(joined).toMatchObject({ caseEffect: 'joined', caseId: opened.caseId });

    const { items } = await timelineOf(opened.customer.id);
    const notes = items.flatMap((i: { kind: string; call?: { note: string | null } }) =>
      i.kind === 'call' ? [i.call!.note] : [],
    );
    expect(notes).toEqual(['Second message', long]);
  });

  it('AC2 · a voicemail without a message still works', async () => {
    const response = await post({ type: 'voicemail', from: phone() });
    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body).toMatchObject({ caseEffect: 'opened', call: { note: null } });
  });

  it.each([
    ['a message over 1000 characters', { type: 'voicemail', note: 'x'.repeat(1001) }],
    ['a message on a missed call', { type: 'missed', note: 'hello' }],
  ])('AC2 · %s is a 400 and writes nothing', async (_name, body) => {
    const before = db.select().from(calls).all().length;
    const response = await post({ ...body, from: phone() });
    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe('validation_error');
    expect(db.select().from(calls).all()).toHaveLength(before);
  });
});
