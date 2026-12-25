import { beforeAll, describe, expect, it } from 'vitest';
import { request, signIn } from '../../helpers';
import { fixtures } from './fixtures';

// Spec 4.5: `latestVoicemail` on the work list.
const MIN = 60_000;
const NOW = Date.UTC(2026, 11, 22, 11, 0, 0);
let cookie: string;

beforeAll(async () => {
  await fixtures.operator('Eva Nováková', 'eva@x.test');
  cookie = await signIn('eva@x.test', 'operator-pass-1');
});

async function latestVoicemailOf(caseId: string) {
  const { cases } = await (await request('GET', '/api/v1/cases', { cookie })).json();
  return cases.find((c: { id: string }) => c.id === caseId).latestVoicemail;
}

const openCase = (customerId: string) => fixtures.case({ customerId, openedAt: NOW - 60 * MIN });

describe('latestVoicemail (spec 4.5)', () => {
  it('AC3 · is the newest voicemail that has a message, by startedAt', async () => {
    const customerId = fixtures.customer();
    const caseId = openCase(customerId);
    const voicemail = (minutesAgo: number, note?: string) =>
      fixtures.call({
        customerId,
        caseId,
        type: 'voicemail',
        startedAt: NOW - minutesAgo * MIN,
        note,
      });

    voicemail(20, 'second message');
    voicemail(30, 'first message'); // recorded later, started earlier
    voicemail(10); // the newest voicemail has no message

    expect(await latestVoicemailOf(caseId)).toEqual({
      text: 'second message',
      at: new Date(NOW - 20 * MIN).toISOString(),
    });
  });

  it('AC3 · a tie on startedAt goes to the higher seq', async () => {
    const customerId = fixtures.customer();
    const caseId = openCase(customerId);
    for (const note of ['recorded first', 'recorded second']) {
      fixtures.call({ customerId, caseId, type: 'voicemail', startedAt: NOW - MIN, note });
    }
    expect((await latestVoicemailOf(caseId)).text).toBe('recorded second');
  });

  it('AC3 · a message from an earlier, closed case is not returned', async () => {
    const customerId = fixtures.customer();
    const closed = fixtures.case({
      customerId,
      openedAt: NOW - 120 * MIN,
      closedAt: NOW - 90 * MIN,
    });
    fixtures.call({
      customerId,
      caseId: closed,
      type: 'voicemail',
      startedAt: NOW - 120 * MIN,
      note: 'old message',
    });
    const caseId = openCase(customerId);
    fixtures.call({ customerId, caseId, type: 'voicemail', startedAt: NOW - 60 * MIN });

    expect(await latestVoicemailOf(caseId)).toBeNull();
  });
});
