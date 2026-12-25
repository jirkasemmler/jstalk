'use client';

import { CaseResponseSchema, ERROR_CODES, TEXT_LIMITS, type CaseResponse } from '@jstalk/contract';
import {
  CallBackDialog,
  CloseCaseDialog,
  HandoverDialog,
  NoteDialog,
  PromiseDialog,
  toast,
  type OperatorRef,
} from '@jstalk/ui';
import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState, useSyncExternalStore } from 'react';
import type { CustomerSeam } from '@/app/(app)/customers/[id]/seam';
import { apiFetch } from '@/lib/api-client';
import { isApiError, type ApiResult } from '@/features/shell/call-api';
import { useApi } from '@/features/shell/use-api';
import { useViewer } from '@/features/shell/viewer';
import { storeOf, type DialogState } from './store';

const NONE: DialogState = { kind: 'none' };

/** Mounts the open dialog next to the case box. Its state is the store's, not the page data's. */
export function CustomerDialogs({ seam }: { seam: CustomerSeam }) {
  const store = storeOf.get(seam.handlers);
  const subscribe = useCallback(
    (listener: () => void) => store?.subscribe(listener) ?? (() => undefined),
    [store],
  );
  if (!store && process.env.NODE_ENV !== 'production') {
    console.error('CustomerDialogs: seam.handlers is not the object returned by useCaseHandlers.');
  }
  const state = useSyncExternalStore(
    subscribe,
    () => store?.get() ?? NONE,
    () => NONE,
  );
  if (!store) return null;
  const close = () => store.set(NONE);
  switch (state.kind) {
    case 'promise':
      return <PromiseFlow seam={seam} close={close} />;
    case 'note':
      return <NoteFlow seam={seam} caseId={state.caseId} close={close} />;
    case 'callBack':
      return <CallBackFlow seam={seam} caseId={state.caseId} close={close} />;
    case 'close':
      return <CloseFlow seam={seam} caseId={state.caseId} close={close} />;
    case 'handover':
      return (
        <HandoverFlow
          seam={seam}
          caseId={state.caseId}
          ownerId={state.ownerId}
          operators={state.operators}
          close={close}
        />
      );
    default:
      return null;
  }
}

interface FlowProps {
  seam: CustomerSeam;
  close: () => void;
}

/**
 * Runs one dialog request. Holds `submitting` and `error`; a second press while a request runs
 * sends nothing. On an error the dialog stays open; a 404, 409 or 422 also refreshes the page.
 * Resolves true when the request succeeded.
 */
function useSubmit(seam: CustomerSeam) {
  const { call } = useApi();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const running = useRef(false);

  const submit = async (request: () => Promise<CaseResponse>): Promise<boolean> => {
    if (running.current) return false;
    running.current = true;
    setSubmitting(true);
    setError(undefined);
    const result: ApiResult<CaseResponse> = await call(request);
    running.current = false;
    setSubmitting(false);
    if (!isApiError(result)) return true;
    const code = result.error.code;
    if (code === 'unauthenticated') return false;
    setError(result.error.message);
    const status = code in ERROR_CODES ? ERROR_CODES[code as keyof typeof ERROR_CODES] : 0;
    if (status === 404 || status === 409 || status === 422) void seam.refresh();
    return false;
  };
  return { submit, submitting, error };
}

const post = (path: string, body: unknown) => () =>
  apiFetch<CaseResponse>(path, { method: 'POST', body, schema: CaseResponseSchema });

const label = (seam: CustomerSeam) => seam.data.customer.name ?? seam.data.customer.phoneNumber;

function PromiseFlow({ seam, close }: FlowProps) {
  const { submit, submitting, error } = useSubmit(seam);
  // The endpoint is picked at save time from the latest data, and so is the hint.
  const openCase = seam.data.openCase;
  return (
    <PromiseDialog
      open
      onOpenChange={(open) => !open && !submitting && close()}
      customerLabel={label(seam)}
      submitting={submitting}
      error={error}
      opensCase={!openCase}
      maxLength={TEXT_LIMITS.promise}
      onConfirm={async (text) => {
        const path = openCase
          ? `/api/v1/cases/${encodeURIComponent(openCase.id)}/promises`
          : `/api/v1/customers/${encodeURIComponent(seam.data.customer.id)}/promises`;
        if (await submit(post(path, { text }))) {
          close();
          toast.success('Promise saved');
          await seam.refresh();
        }
      }}
    />
  );
}

function NoteFlow({ seam, caseId, close }: FlowProps & { caseId: string }) {
  const { submit, submitting, error } = useSubmit(seam);
  return (
    <NoteDialog
      open
      onOpenChange={(open) => !open && !submitting && close()}
      customerLabel={label(seam)}
      submitting={submitting}
      error={error}
      maxLength={TEXT_LIMITS.note}
      onConfirm={async (text) => {
        if (await submit(post(`/api/v1/cases/${encodeURIComponent(caseId)}/notes`, { text }))) {
          close();
          toast.success('Note added');
          await seam.refresh();
        }
      }}
    />
  );
}

function CallBackFlow({ seam, caseId, close }: FlowProps & { caseId: string }) {
  const { submit, submitting, error } = useSubmit(seam);
  return (
    <CallBackDialog
      open
      onOpenChange={(open) => !open && !submitting && close()}
      customerLabel={label(seam)}
      phoneNumber={seam.data.customer.phoneNumber}
      submitting={submitting}
      error={error}
      maxLength={TEXT_LIMITS.callNote}
      onConfirm={async (result, note) => {
        const path = `/api/v1/cases/${encodeURIComponent(caseId)}/call-backs`;
        if (await submit(post(path, { result, note }))) {
          close();
          toast.success('Call back recorded');
          await seam.refresh();
        }
      }}
    />
  );
}

function CloseFlow({ seam, caseId, close }: FlowProps & { caseId: string }) {
  const router = useRouter();
  const { submit, submitting, error } = useSubmit(seam);
  return (
    <CloseCaseDialog
      open
      onOpenChange={(open) => !open && !submitting && close()}
      customerLabel={label(seam)}
      submitting={submitting}
      error={error}
      maxLength={TEXT_LIMITS.outcome}
      onConfirm={async (outcome) => {
        const body = outcome === undefined ? {} : { outcome };
        if (await submit(post(`/api/v1/cases/${encodeURIComponent(caseId)}/close`, body))) {
          close();
          toast.success('Case closed');
          router.push('/');
        }
      }}
    />
  );
}

function HandoverFlow({
  seam,
  caseId,
  ownerId,
  operators,
  close,
}: FlowProps & { caseId: string; ownerId: string | null; operators: OperatorRef[] }) {
  const router = useRouter();
  const viewer = useViewer();
  const { submit, submitting, error } = useSubmit(seam);
  return (
    <HandoverDialog
      open
      onOpenChange={(open) => !open && !submitting && close()}
      customerLabel={label(seam)}
      submitting={submitting}
      error={error}
      operators={operators}
      ownerId={ownerId}
      viewerId={viewer.id}
      onConfirm={async (operatorId) => {
        const body = { operatorId };
        if (await submit(post(`/api/v1/cases/${encodeURIComponent(caseId)}/handover`, body))) {
          const name = operators.find((o) => o.id === operatorId)?.name ?? 'a colleague';
          close();
          toast.success(`Handed over to ${name}`);
          router.push('/');
        }
      }}
    />
  );
}
