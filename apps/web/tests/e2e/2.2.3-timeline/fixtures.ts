import type {
  AllowedActions,
  CaseDetail,
  CustomerResponse,
  TimelineItem,
  TimelineResponse,
} from '@jstalk/contract';

/** Fixtures for the customer page. 2.2.4 may import them. Times are relative to the test's clock. */
export const CUSTOMER_ID = 'cus_anna';
export const CASE_ID = 'case_anna';
export const CUSTOMER_PATH = `/api/v1/customers/${CUSTOMER_ID}`;
export const TIMELINE_PATH = `${CUSTOMER_PATH}/timeline`;
export const TAKE_PATH = `/api/v1/cases/${CASE_ID}/take`;

export const TOMAS = { id: 'op_tomas', name: 'Tomáš Svoboda' };
export const EVA = { id: 'op_eva', name: 'Eva Nováková' };

export const ago = (minutes: number): string =>
  new Date(Date.now() - minutes * 60_000).toISOString();

export const NO_ACTIONS: AllowedActions = {
  take: false,
  handOver: false,
  close: false,
  addNote: false,
  logPromise: false,
  reopen: false,
  callBack: false,
};

export const ANNA = { id: CUSTOMER_ID, phoneNumber: '+48601234567', name: 'Anna Kowalska' };

export function openCase(overrides: Partial<CaseDetail> = {}): CaseDetail {
  return {
    id: CASE_ID,
    customerId: CUSTOMER_ID,
    status: 'open',
    openReason: 'missed',
    openedAt: ago(120),
    owner: null,
    closedAt: null,
    closedBy: null,
    outcome: null,
    callCount: 2,
    latestPromise: null,
    allowedActions: { ...NO_ACTIONS, take: true },
    ...overrides,
  };
}

export function closedCase(overrides: Partial<CaseDetail> = {}): CaseDetail {
  return openCase({
    id: 'case_old',
    status: 'closed',
    openedAt: ago(3000),
    owner: EVA,
    closedAt: ago(2900),
    closedBy: EVA,
    outcome: 'Sent the dimensions',
    ...overrides,
  });
}

export function customerResponse(overrides: Partial<CustomerResponse> = {}): CustomerResponse {
  return {
    customer: ANNA,
    openCase: openCase(),
    lastClosedCase: null,
    canLogPromise: false,
    canReopen: false,
    ...overrides,
  };
}

export function timelineResponse(
  items: TimelineItem[],
  openCaseId: string | null = CASE_ID,
): TimelineResponse {
  return { openCaseId, items };
}

export function callItem(
  id: string,
  minutesAgo: number,
  section: 'open_case' | 'earlier',
  call: Partial<Extract<TimelineItem, { kind: 'call' }>['call']> = {},
): TimelineItem {
  return {
    kind: 'call',
    id,
    at: ago(minutesAgo),
    caseId: section === 'open_case' ? CASE_ID : 'case_old',
    section,
    call: {
      direction: 'incoming',
      type: 'missed',
      durationSeconds: null,
      operator: null,
      note: null,
      ...call,
    },
  };
}

export function eventItem(
  id: string,
  minutesAgo: number,
  section: 'open_case' | 'earlier',
  event: Partial<Extract<TimelineItem, { kind: 'event' }>['event']> & {
    type: Extract<TimelineItem, { kind: 'event' }>['event']['type'];
  },
): TimelineItem {
  return {
    kind: 'event',
    id,
    at: ago(minutesAgo),
    caseId: section === 'open_case' ? CASE_ID : 'case_old',
    section,
    event: { operator: null, targetOperator: null, callId: null, text: null, ...event },
  };
}
