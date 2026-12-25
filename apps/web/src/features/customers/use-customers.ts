'use client';

import { CustomersResponseSchema, type CustomerListItem } from '@jstalk/contract';
import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api-client';
import { isApiError } from '@/features/shell/call-api';
import { toastApiError } from '@/features/shell/toast-api-error';
import { useApi } from '@/features/shell/use-api';
import { useRefreshOnFocus } from '@/features/shell/use-refresh-on-focus';

/** `search` is the text the customers or the error answer. Both are null until the first answer. */
export interface CustomersState {
  search: string;
  customers: CustomerListItem[] | null;
  error: string | null;
}

export function useCustomers(search: string) {
  const { call } = useApi();
  const [state, setState] = useState<CustomersState>({ search, customers: null, error: null });
  // The latest request wins; an older answer that arrives after it is dropped.
  const latest = useRef(0);
  const shown = useRef<string | null>(null);

  const load = useCallback(() => {
    const ticket = ++latest.current;
    const query = search ? `?${new URLSearchParams({ search })}` : '';
    void call(() =>
      apiFetch(`/api/v1/customers${query}`, { schema: CustomersResponseSchema }),
    ).then((result) => {
      if (latest.current !== ticket) return;
      if (isApiError(result)) {
        // A 401 is handled by useApi (sign out and redirect); the page shows nothing for it.
        if (result.error.code === 'unauthenticated') return;
        // A failed refresh keeps the results of this search on screen.
        if (shown.current === search) return toastApiError(result);
        shown.current = null;
        setState({ search, customers: null, error: result.error.message });
      } else {
        shown.current = search;
        setState({ search, customers: result.customers, error: null });
      }
    });
  }, [call, search]);

  useEffect(() => {
    load();
  }, [load]);
  useRefreshOnFocus(load);

  const retry = useCallback(() => {
    // Back to the loading rows while the request runs.
    setState((current) => ({ ...current, error: null }));
    load();
  }, [load]);

  return { ...state, retry };
}
