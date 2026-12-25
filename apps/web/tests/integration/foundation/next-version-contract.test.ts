import { beforeAll, describe, expect, it } from 'vitest';
import { apiKeyHeaders, createOperator, request, signIn } from '../../helpers';

let cookie: string;

beforeAll(async () => {
  await createOperator('Eva', 'contract-op@jstalk.test', 'password-1234');
  cookie = await signIn('contract-op@jstalk.test', 'password-1234');
});

const post = (body: unknown) =>
  request('POST', '/api/v1/calls', { headers: apiKeyHeaders(), body });

describe('4.0 AC3 · calls the first version refused', () => {
  it('stores an answered call without an operator', async () => {
    const response = await post({ type: 'answered', from: '+48601000001', durationSeconds: 7 });
    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.call).toMatchObject({ direction: 'incoming', operator: null, durationSeconds: 7 });
    expect(body.caseEffect).toBe('none');
  });

  it('returns a voicemail message trimmed', async () => {
    const response = await post({
      type: 'voicemail',
      from: '+48601000002',
      note: '  Where is my order?  ',
    });
    expect(response.status).toBe(201);
    const { call, customer } = await response.json();
    expect(call.note).toBe('Where is my order?');

    const timeline = await request('GET', `/api/v1/customers/${customer.id}/timeline`, { cookie });
    const { items } = await timeline.json();
    expect(items).toContainEqual(
      expect.objectContaining({
        kind: 'call',
        call: expect.objectContaining({ direction: 'incoming', note: 'Where is my order?' }),
      }),
    );
  });
});
