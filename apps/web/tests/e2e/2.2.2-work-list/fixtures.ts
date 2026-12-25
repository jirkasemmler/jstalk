import {
  CaseResponseSchema,
  CasesResponseSchema,
  ErrorResponseSchema,
  SummaryResponseSchema,
  type CaseListItem,
  type SummaryResponse,
} from '@jstalk/contract';
import type { Page } from '@playwright/test';

export type BlockKey = 'none' | 'me' | 'others';
type Part = 'summary' | BlockKey | 'take';

const MIN = 60_000;
export const ago = (minutes: number) => new Date(Date.now() - minutes * MIN).toISOString();

const NO_ACTIONS = {
  take: false,
  handOver: false,
  close: false,
  addNote: false,
  logPromise: false,
  reopen: false,
  callBack: false,
};

export function item(
  over: Partial<CaseListItem> & { id: string; customer: CaseListItem['customer'] },
): CaseListItem {
  return {
    waitingSince: ago(10),
    callCount: 1,
    latestPromise: null,
    openReason: 'missed',
    owner: null,
    latestVoicemail: null,
    allowedActions: { ...NO_ACTIONS, take: over.owner == null },
    ...over,
  };
}

export const anna = { id: 'cus_anna', phoneNumber: '+420601000001', name: 'Anna Kowalska' };
export const petr = { id: 'cus_petr', phoneNumber: '+420601000002', name: 'Petr Dvořák' };
export const ola = { id: 'cus_ola', phoneNumber: '+420601000003', name: 'Ola Wiśniewska' };
export const tomas = { id: 'op_tomas', name: 'Tomáš Svoboda' };

export const SUMMARY: SummaryResponse = {
  date: '2026-12-21',
  timeZone: 'Europe/Prague',
  callLog: { answeredCalls: 3, missedCalls: 4, resolvedMissedCalls: 1 },
  reality: { waitingCustomers: 3, unownedCustomers: 1 },
};

export function error(code: string, message: string) {
  return { error: { code, message } };
}

/**
 * Serves the four work list reads and the take request from a mutable store. Bodies are parsed
 * with the contract schemas, so a fixture that breaks the contract fails the test.
 */
export interface Mock {
  summary: SummaryResponse;
  cases: Record<BlockKey, CaseListItem[]>;
  /** Status to answer a part with; 401 and 409 get the matching error body. */
  fail: Partial<Record<Part, number>>;
  /** A part answers only after its promise resolves. */
  hold: Partial<Record<Part, Promise<void>>>;
  /** What `take` answers with on success. */
  onTake?: () => void;
  requests: string[];
  takes: string[];
}

export function newMock(init: Partial<Pick<Mock, 'summary' | 'cases'>> = {}): Mock {
  return {
    summary: SUMMARY,
    cases: { none: [], me: [], others: [] },
    fail: {},
    hold: {},
    requests: [],
    takes: [],
    ...init,
  };
}

export function gate() {
  let open!: () => void;
  const promise = new Promise<void>((resolve) => (open = resolve));
  return { promise, open };
}

export async function serve(page: Page, mock: Mock) {
  await page.route(
    (url) => url.pathname.startsWith('/api/v1/'),
    async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      const take = /^\/api\/v1\/cases\/([^/]+)\/take$/.exec(url.pathname);
      let part: Part;
      if (take && request.method() === 'POST') part = 'take';
      else if (url.pathname === '/api/v1/summary') part = 'summary';
      else if (url.pathname === '/api/v1/cases') part = url.searchParams.get('owner') as BlockKey;
      else return route.fallback();

      mock.requests.push(part === 'take' ? `take ${take![1]}` : `${part}`);
      if (part === 'take') mock.takes.push(take![1]!);
      await mock.hold[part];

      const status = mock.fail[part];
      if (status) {
        const body = error(
          status === 401
            ? 'unauthenticated'
            : status === 409
              ? 'case_already_owned'
              : 'internal_error',
          status === 409 ? 'Petr Dvořák took this case a moment ago.' : `Part ${part} failed.`,
        );
        ErrorResponseSchema.parse(body);
        return route.fulfill({
          status,
          contentType: 'application/json',
          body: JSON.stringify(body),
        });
      }
      let body: unknown;
      if (part === 'summary') body = SummaryResponseSchema.parse(mock.summary);
      else if (part === 'take') {
        mock.onTake?.();
        body = CaseResponseSchema.parse({
          case: {
            id: take![1],
            customerId: anna.id,
            status: 'open',
            openReason: 'missed',
            openedAt: ago(125),
            owner: { id: 'op_eva', name: 'Eva Nováková' },
            closedAt: null,
            closedBy: null,
            outcome: null,
            callCount: 3,
            latestPromise: null,
            allowedActions: { ...NO_ACTIONS, handOver: true, close: true },
          },
        });
      } else body = CasesResponseSchema.parse({ cases: mock.cases[part] });
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    },
  );
}
