import { eq } from 'drizzle-orm';
import { vi } from 'vitest';
import { getDb } from '@/server/db/client';
import { caseEvents, cases } from '@/server/db/schema';
import { apiKeyHeaders, createOperator, request, signIn } from '../../helpers';

export const NOW = Date.parse('2026-12-21T10:00:00.000Z');
export const db = getDb();

export interface Who {
  id: string;
  name: string;
  cookie: string;
}

let n = 0;
/** A fresh phone number per call, so tests do not share customers. */
export const phone = () => `+4207100${String(++n).padStart(5, '0')}`;

export async function makeOperators() {
  const make = async (name: string, email: string): Promise<Who> => {
    const op = await createOperator(name, email, 'operator-pass-1');
    return { id: op.id, name, cookie: await signIn(email, 'operator-pass-1') };
  };
  return {
    eva: await make('Eva Nováková', 'eva@jstalk.test'),
    tomas: await make('Tomáš Dvořák', 'tomas@jstalk.test'),
    adam: await make('Adam Novotný', 'adam@jstalk.test'),
  };
}

/** Only `Date` is faked: the whole file runs at a fixed "now" that tests advance explicitly. */
export function freeze(ms = NOW) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(ms);
}

export function advance(ms = 60_000) {
  vi.setSystemTime(Date.now() + ms);
}

export const post = (path: string, who: Who, body?: unknown, extra: Record<string, unknown> = {}) =>
  request('POST', `/api/v1${path}`, { cookie: who.cookie, body, ...extra });

export const get = (path: string, who: Who) =>
  request('GET', `/api/v1${path}`, { cookie: who.cookie });

/** A missed call from a fresh number; returns the customer and the new open case. */
export async function missedCall(startedAt?: string) {
  const response = await request('POST', '/api/v1/calls', {
    headers: apiKeyHeaders(),
    body: { type: 'missed', from: phone(), ...(startedAt ? { startedAt } : {}) },
  });
  const body = await response.json();
  return { customerId: body.customer.id as string, caseId: body.caseId as string };
}

export const eventsOf = (caseId: string) =>
  db
    .select()
    .from(caseEvents)
    .where(eq(caseEvents.caseId, caseId))
    .all()
    .sort((a, b) => a.seq - b.seq);

export const caseRow = (caseId: string) =>
  db.select().from(cases).where(eq(cases.id, caseId)).get()!;

export const allEventCount = () => db.select().from(caseEvents).all().length;
export const allCaseCount = () => db.select().from(cases).all().length;
