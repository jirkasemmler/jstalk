'use client';

import { OperatorsResponseSchema, CaseResponseSchema, type CaseResponse } from '@jstalk/contract';
import { toast } from '@jstalk/ui';
import { useEffect, useMemo, useState } from 'react';
import type { CaseHandlers, CustomerSeam } from '@/app/(app)/customers/[id]/seam';
import { apiFetch } from '@/lib/api-client';
import { isApiError } from '@/features/shell/call-api';
import { toastApiError } from '@/features/shell/toast-api-error';
import { useApi } from '@/features/shell/use-api';
import { createDialogStore, storeOf, type DialogStore } from './store';

type SeamInput = Omit<CustomerSeam, 'handlers'>;

/**
 * The handlers of the case box. Opening a dialog only sets the store; the dialogs themselves are
 * mounted by `CustomerDialogs`. Hand over loads the operators first, and reopen has no dialog.
 */
export function useDialogHandlers(seam: SeamInput): CaseHandlers {
  const { call } = useApi();
  const [store] = useState(createDialogStore);
  useEffect(() => {
    store.setLatest({ seam, call });
  });
  return useMemo(() => buildHandlers(store), [store]);
}

/** Handlers that read the latest seam and `call` from the store when they run. */
function buildHandlers(store: DialogStore): CaseHandlers {
  // Guards a double click before the busy state has rendered.
  let loadingOperators = false;
  const handlers: CaseHandlers = {
    onLogPromise: () => store.set({ kind: 'promise' }),
    onAddNote: () => {
      const openCase = store.latest.seam.data.openCase;
      if (openCase) store.set({ kind: 'note', caseId: openCase.id });
    },
    onCallBack: () => {
      const openCase = store.latest.seam.data.openCase;
      if (openCase) store.set({ kind: 'callBack', caseId: openCase.id });
    },
    onClose: () => {
      const openCase = store.latest.seam.data.openCase;
      if (openCase) store.set({ kind: 'close', caseId: openCase.id });
    },
    onHandOver: () => {
      const { seam: s, call: run } = store.latest;
      const openCase = s.data.openCase;
      if (!openCase || loadingOperators) return;
      loadingOperators = true;
      void (async () => {
        s.setBusy('handOver');
        const result = await run(() =>
          apiFetch('/api/v1/operators', { schema: OperatorsResponseSchema }),
        );
        s.setBusy(null);
        loadingOperators = false;
        if (isApiError(result)) return toastApiError(result);
        store.set({
          kind: 'handover',
          caseId: openCase.id,
          ownerId: openCase.owner?.id ?? null,
          operators: result.operators,
        });
      })();
    },
    onReopen: () => {
      const { seam: s, call: run } = store.latest;
      const closed = s.data.lastClosedCase;
      if (!closed) return;
      void (async () => {
        s.setBusy('reopen');
        const result = await run(() =>
          apiFetch<CaseResponse>(`/api/v1/cases/${encodeURIComponent(closed.id)}/reopen`, {
            method: 'POST',
            schema: CaseResponseSchema,
          }),
        );
        if (isApiError(result)) toastApiError(result);
        else toast.success('Case reopened');
        await s.refresh();
        s.setBusy(null);
      })();
    },
  };
  storeOf.set(handlers, store);
  return handlers;
}
