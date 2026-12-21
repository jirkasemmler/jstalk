'use client';

import {
  CasesResponseSchema,
  CaseResponseSchema,
  SummaryResponseSchema,
  type CaseListItem,
  type SummaryResponse,
} from '@jstalk/contract';
import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api-client';
import { isApiError, type ClientErrorResponse } from '@/features/shell/call-api';
import { toastApiError } from '@/features/shell/toast-api-error';
import { useApi } from '@/features/shell/use-api';
import { useRefreshOnFocus } from '@/features/shell/use-refresh-on-focus';

export type BlockKey = 'none' | 'me' | 'others';
export const BLOCK_KEYS: readonly BlockKey[] = ['none', 'me', 'others'];

/** `data` is null until the first answer. A first-load error sets `error`; a failed refetch keeps the data and shows a toast. */
export interface Part<T> {
  data: T | null;
  error: string | null;
}

const empty = { data: null, error: null } as const;

/** The failures of one refetch, by part. `refresh` turns them into a single toast. */
type Failures = Map<string, ClientErrorResponse>;
const PART_ORDER = ['summary', 'none', 'me', 'others'];

/** Loads the summary and the three case blocks, and runs Take. No business logic. */
export function useWorkList() {
  const { call } = useApi();
  const [summary, setSummary] = useState<Part<SummaryResponse>>(empty);
  const [blocks, setBlocks] = useState<Record<BlockKey, Part<CaseListItem[]>>>({
    none: empty,
    me: empty,
    others: empty,
  });
  const [takingId, setTakingId] = useState<string | null>(null);
  const takeInFlight = useRef(false);
  // A later request for the same part wins; an older answer that arrives after it is dropped.
  const latest = useRef<Record<string, number>>({});
  // Whether a part has data on screen. Decided outside state updaters, so a toast shows once.
  const ready = useRef<Record<string, boolean>>({});

  const guarded = useCallback(
    async <T>(
      part: string,
      request: () => Promise<T>,
      apply: (result: Part<T>) => void,
      failures?: Failures,
    ) => {
      const ticket = (latest.current[part] ?? 0) + 1;
      latest.current[part] = ticket;
      const result = await call(request);
      if (latest.current[part] !== ticket) return;
      if (isApiError(result)) {
        // A 401 is handled by useApi (sign out and redirect); the page shows nothing for it.
        if (result.error.code === 'unauthenticated') return;
        // A refetch keeps what is on screen and says what went wrong; a first load shows the error.
        if (ready.current[part]) {
          if (failures) failures.set(part, result);
          else toastApiError(result);
          return;
        }
        apply({ data: null, error: result.error.message });
      } else {
        ready.current[part] = true;
        apply({ data: result, error: null });
      }
    },
    [call],
  );

  const loadSummary = useCallback(
    (failures?: Failures) =>
      guarded(
        'summary',
        () => apiFetch('/api/v1/summary', { schema: SummaryResponseSchema }),
        setSummary,
        failures,
      ),
    [guarded],
  );

  const loadBlock = useCallback(
    (key: BlockKey, failures?: Failures) =>
      guarded(
        key,
        async () =>
          (await apiFetch(`/api/v1/cases?owner=${key}`, { schema: CasesResponseSchema })).cases,
        (part) => setBlocks((current) => ({ ...current, [key]: part })),
        failures,
      ),
    [guarded],
  );

  // One outage fails every part at once, so a refresh shows one toast, not one per part.
  const refresh = useCallback(async () => {
    const failures: Failures = new Map();
    await Promise.all([
      loadSummary(failures),
      ...BLOCK_KEYS.map((key) => loadBlock(key, failures)),
    ]);
    const first = PART_ORDER.map((part) => failures.get(part)).find((failure) => failure);
    if (first) toastApiError(first);
  }, [loadSummary, loadBlock]);

  useEffect(() => {
    void refresh();
  }, [refresh]);
  useRefreshOnFocus(refresh);

  const take = useCallback(
    async (caseId: string) => {
      if (takeInFlight.current) return;
      takeInFlight.current = true;
      setTakingId(caseId);
      const result = await call(() =>
        apiFetch(`/api/v1/cases/${encodeURIComponent(caseId)}/take`, {
          method: 'POST',
          schema: CaseResponseSchema,
        }),
      );
      if (isApiError(result)) toastApiError(result);
      // The button stays busy until the refetch lands, so the row has moved before Take is live again.
      await refresh();
      takeInFlight.current = false;
      setTakingId(null);
    },
    [call, refresh],
  );

  return { summary, blocks, takingId, take, loadSummary, loadBlock };
}
