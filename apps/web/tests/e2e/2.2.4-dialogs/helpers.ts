import {
  CaseResponseSchema,
  CustomerResponseSchema,
  OperatorsResponseSchema,
  TimelineResponseSchema,
  type CaseDetail,
  type CustomerResponse,
} from '@jstalk/contract';
import type { Page } from '@playwright/test';
import { routeJson } from '../support';
import {
  CASE_ID,
  CUSTOMER_ID,
  CUSTOMER_PATH,
  EVA,
  NO_ACTIONS,
  TIMELINE_PATH,
  TOMAS,
  customerResponse,
  openCase,
  timelineResponse,
} from '../2.2.3-timeline/fixtures';

export { CASE_ID, CUSTOMER_ID, CUSTOMER_PATH, EVA, TOMAS, customerResponse, openCase };

export const OPERATORS_PATH = '/api/v1/operators';
export const caseUrl = (id: string, action: string) => `/api/v1/cases/${id}/${action}`;
export const customerPromisesPath = `${CUSTOMER_PATH}/promises`;

/** An open case owned by `owner` with every action a signed-in operator may take. */
export function ownedCase(owner: { id: string; name: string }, over: Partial<CaseDetail> = {}) {
  return openCase({
    owner,
    allowedActions: { ...NO_ACTIONS, handOver: true, close: true, addNote: true, logPromise: true },
    ...over,
  });
}

/**
 * Answers `GET /customers/{id}` with `bodies[0]`, then with each next body, and with the last one
 * for every later request. Bodies are checked against the contract first.
 */
export async function customerSequence(page: Page, bodies: CustomerResponse[]) {
  bodies.forEach((b) => CustomerResponseSchema.parse(b));
  let n = 0;
  await page.route(
    (url) => url.pathname === CUSTOMER_PATH,
    (route) => {
      const body = bodies[Math.min(n++, bodies.length - 1)];
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    },
  );
}

export const emptyTimeline = (page: Page) =>
  routeJson(page, TIMELINE_PATH, TimelineResponseSchema, timelineResponse([]));

export const operators = (page: Page, list: { id: string; name: string }[], status = 200) =>
  routeJson(
    page,
    OPERATORS_PATH,
    OperatorsResponseSchema,
    status === 200 ? { operators: list } : { error: { code: 'internal_error', message: 'Boom.' } },
    status,
  );

export const caseOk = (c: CaseDetail) => ({ case: c });

/** Answers a POST path with a case (201 or 200) or an error. */
export const postJson = (page: Page, path: string, body: unknown, status: number) =>
  routeJson(page, path, CaseResponseSchema, body, status, 'POST');

export const apiError = (code: string, message: string, details?: Record<string, unknown>) => ({
  error: { code, message, ...(details ? { details } : {}) },
});

/** Records the bodies of every POST by path. */
export function recordPosts(page: Page) {
  const posts: { path: string; body: unknown }[] = [];
  page.on('request', (request) => {
    if (request.method() !== 'POST') return;
    const { pathname } = new URL(request.url());
    if (!pathname.startsWith('/api/v1/')) return;
    posts.push({ path: pathname, body: request.postDataJSON() });
  });
  return posts;
}

/** Counts the GETs of the customer and the timeline. */
export function countGets(page: Page) {
  const counts = { customer: 0, timeline: 0 };
  page.on('request', (request) => {
    if (request.method() !== 'GET') return;
    const { pathname } = new URL(request.url());
    if (pathname === CUSTOMER_PATH) counts.customer++;
    if (pathname === TIMELINE_PATH) counts.timeline++;
  });
  return counts;
}

/** Holds a POST path until `release()` is called. */
export async function holdPost(
  page: Page,
  path: string,
  response: { status: number; body: unknown },
) {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route(
    (url) => url.pathname === path,
    async (route) => {
      if (route.request().method() !== 'POST') return route.fallback();
      await gate;
      return route.fulfill({
        status: response.status,
        contentType: 'application/json',
        body: JSON.stringify(response.body),
      });
    },
  );
  return { release };
}
