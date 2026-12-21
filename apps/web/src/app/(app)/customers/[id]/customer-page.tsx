'use client';

import {
  CaseResponseSchema,
  CustomerResponseSchema,
  TimelineResponseSchema,
  type CaseResponse,
  type CustomerResponse,
  type TimelineResponse,
} from '@jstalk/contract';
import {
  Alert,
  AppLink,
  Button,
  CaseBox,
  EmptyState,
  PageHeader,
  PageShell,
  SectionHeading,
  Skeleton,
  Stack,
  TimelineList,
  type AllowedActions,
} from '@jstalk/ui';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { apiFetch } from '@/lib/api-client';
import { isApiError, type ClientErrorResponse } from '@/features/shell/call-api';
import { toastApiError } from '@/features/shell/toast-api-error';
import { useApi } from '@/features/shell/use-api';
import { useRefreshOnFocus } from '@/features/shell/use-refresh-on-focus';
import { useViewer } from '@/features/shell/viewer';
import { CustomerDialogs, useCaseHandlers, type CustomerSeam } from './seam';

type Remote<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'not_found' }
  | { status: 'error'; message: string };

const LOADING = { status: 'loading' } as const;

export function CustomerPage({ customerId }: { customerId: string }) {
  const { call } = useApi();
  const [customer, setCustomer] = useState<Remote<CustomerResponse>>(LOADING);
  const [timeline, setTimeline] = useState<Remote<TimelineResponse>>(LOADING);
  // Only the newest request of each kind may set state.
  const customerRun = useRef(0);
  const timelineRun = useRef(0);
  // Whether each resource has data on screen. Decided outside state updaters, so a toast shows once.
  const customerReady = useRef(false);
  const timelineReady = useRef(false);

  const loadCustomer = useCallback(async () => {
    const run = ++customerRun.current;
    const result = await call(() =>
      apiFetch(`/api/v1/customers/${encodeURIComponent(customerId)}`, {
        schema: CustomerResponseSchema,
      }),
    );
    if (run !== customerRun.current) return;
    if (!isApiError(result)) {
      customerReady.current = true;
      return setCustomer({ status: 'ready', data: result });
    }
    settle(result, setCustomer, customerReady.current, true);
  }, [call, customerId]);

  const loadTimeline = useCallback(async () => {
    const run = ++timelineRun.current;
    const result = await call(() =>
      apiFetch(`/api/v1/customers/${encodeURIComponent(customerId)}/timeline`, {
        schema: TimelineResponseSchema,
      }),
    );
    if (run !== timelineRun.current) return;
    if (!isApiError(result)) {
      timelineReady.current = true;
      return setTimeline({ status: 'ready', data: result });
    }
    settle(result, setTimeline, timelineReady.current, false);
  }, [call, customerId]);

  const refresh = useCallback(async () => {
    await Promise.all([loadCustomer(), loadTimeline()]);
  }, [loadCustomer, loadTimeline]);

  useEffect(() => {
    // Loading on mount: the state is set after the requests answer, never synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  useRefreshOnFocus(() => void refresh());

  const retryCustomer = () => {
    customerReady.current = false;
    setCustomer(LOADING);
    void loadCustomer();
  };
  const retryTimeline = () => {
    timelineReady.current = false;
    setTimeline(LOADING);
    void loadTimeline();
  };

  const data = customer.status === 'ready' ? customer.data : null;

  if (customer.status === 'not_found') {
    return (
      <PageShell>
        <PageHeader title="Customer" backHref="/" backLabel="Work list" />
        <EmptyState
          title="Customer not found."
          action={
            <AppLink href="/" className="text-base font-semibold text-accent hover:underline">
              Back to the work list
            </AppLink>
          }
        />
      </PageShell>
    );
  }

  if (customer.status === 'error') {
    return (
      <PageShell>
        <PageHeader title="Customer" backHref="/" backLabel="Work list" />
        <Alert
          title="The customer did not load"
          action={
            <Button variant="secondary" size="sm" onClick={retryCustomer}>
              Try again
            </Button>
          }
        >
          {customer.message}
        </Alert>
      </PageShell>
    );
  }

  const c = data?.customer;

  return (
    <PageShell>
      <PageHeader
        title={c ? (c.name ?? c.phoneNumber) : 'Customer'}
        meta={c?.name ? c.phoneNumber : undefined}
        backHref="/"
        backLabel="Work list"
      />
      {data ? (
        <CaseArea data={data} refresh={refresh} />
      ) : (
        <Skeleton aria-label="Loading the case" className="h-40 w-full" />
      )}
      <Stack gap={3} as="section" aria-label="Timeline">
        <SectionHeading title="Timeline" aside="newest first" />
        <TimelineList
          items={timeline.status === 'ready' ? timeline.data.items : []}
          loading={timeline.status === 'loading'}
          error={timeline.status === 'error' ? timeline.message : undefined}
          onRetry={retryTimeline}
        />
      </Stack>
    </PageShell>
  );
}

/**
 * Applies a failed answer. A 401 changes nothing (`useApi` signs out). On a refetch the content
 * stays and a toast says what went wrong; a 404 on the customer always shows "not found".
 */
function settle<T>(
  error: ClientErrorResponse,
  set: Dispatch<SetStateAction<Remote<T>>>,
  hasData: boolean,
  isCustomer: boolean,
): void {
  if (error.error.code === 'unauthenticated') return;
  if (isCustomer && error.error.code === 'not_found') {
    return set({ status: 'not_found' });
  }
  if (hasData) return toastApiError(error);
  set({ status: 'error', message: error.error.message });
}

/** The case box with its handlers, and the seam 2.2.4 uses. Take ownership is built here. */
function CaseArea({ data, refresh }: { data: CustomerResponse; refresh: () => Promise<void> }) {
  const viewer = useViewer();
  const { call } = useApi();
  const [busy, setBusy] = useState<keyof AllowedActions | null>(null);
  const handlers = useCaseHandlers({ data, refresh, setBusy });
  const seam: CustomerSeam = { data, refresh, setBusy, handlers };

  const take = async (caseId: string) => {
    setBusy('take');
    const result = await call(() =>
      apiFetch<CaseResponse>(`/api/v1/cases/${encodeURIComponent(caseId)}/take`, {
        method: 'POST',
        schema: CaseResponseSchema,
      }),
    );
    if (isApiError(result)) toastApiError(result);
    await refresh();
    setBusy(null);
  };

  const { customer, openCase, lastClosedCase } = data;
  return (
    <>
      {openCase ? (
        <CaseBox
          state="open"
          customer={customer}
          owner={openCase.owner}
          viewerId={viewer.id}
          waitingSince={openCase.openedAt}
          latestPromise={openCase.latestPromise}
          allowedActions={openCase.allowedActions}
          busy={busy ?? undefined}
          {...handlers}
          onTake={() => void take(openCase.id)}
        />
      ) : (
        <CaseBox
          state="none"
          customer={customer}
          // Contract rule 6: with no `closedBy` the box shows no closed-case summary.
          lastClosed={
            lastClosedCase?.closedAt && lastClosedCase.closedBy
              ? {
                  closedAt: lastClosedCase.closedAt,
                  closedBy: lastClosedCase.closedBy,
                  outcome: lastClosedCase.outcome,
                }
              : null
          }
          canLogPromise={data.canLogPromise}
          canReopen={data.canReopen}
          busy={busy ?? undefined}
          {...handlers}
        />
      )}
      <CustomerDialogs seam={seam} />
    </>
  );
}
