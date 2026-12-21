import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Browser, Page } from '@playwright/test';
import Database from 'better-sqlite3';
import { expect, signInAs, type SeededOperator } from '../support';

// End-to-end journeys run against the real API and the seeded database of the `web` project.
// There are no route fixtures here (ADR 0012 covers those for the UI specs).

const API_KEY = process.env.CONTROL_CENTER_API_KEY ?? 'e2e-control-center-key';
const octet = () => Math.floor(Math.random() * 254) + 1;

export type CallType = 'missed' | 'voicemail' | 'answered';

/** A number no other test uses, so every run starts with a customer of its own. */
export function freshNumber(): string {
  return `+4860${Math.floor(1_000_000 + Math.random() * 8_999_999)}`;
}

/**
 * Records a call the way the control center does: `POST /api/v1/calls` with the API key. The
 * control center has its own end-to-end suite for its UI.
 */
export async function recordCall(
  page: Page,
  from: string,
  type: CallType = 'missed',
): Promise<{ customerId: string; caseEffect: string }> {
  const response = await page.request.post('/api/v1/calls', {
    headers: { 'X-API-Key': API_KEY },
    data: { type, from },
  });
  expect(response.ok()).toBeTruthy();
  const body = (await response.json()) as { customer: { id: string }; caseEffect: string };
  return { customerId: body.customer.id, caseEffect: body.caseEffect };
}

/** A signed-in operator in a browser context of their own, with their own client address. */
export async function signedIn(browser: Browser, who: SeededOperator): Promise<Page> {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    baseURL: 'http://localhost:3100',
    extraHTTPHeaders: { 'x-forwarded-for': `10.${octet()}.${octet()}.${octet()}` },
  });
  const page = await context.newPage();
  await signInAs(page, who);
  return page;
}

/** The id of a seeded customer, read from the test database (no endpoint finds one by number). */
export function customerIdByNumber(phoneNumber: string): string {
  const db = new Database(join(tmpdir(), 'jstalk-e2e', 'prod.db'), {
    readonly: true,
    fileMustExist: true,
  });
  try {
    const row = db.prepare('SELECT id FROM customers WHERE phone_number = ?').get(phoneNumber) as
      { id: string } | undefined;
    if (!row) throw new Error(`No customer with number ${phoneNumber}`);
    return row.id;
  } finally {
    db.close();
  }
}

/** The work list rows that link to a customer. */
export const rowsFor = (page: Page, customerId: string) =>
  page.getByRole('row').filter({ has: page.locator(`a[href="/customers/${customerId}"]`) });

export const block = (page: Page, title: string) => page.getByRole('region', { name: title });
