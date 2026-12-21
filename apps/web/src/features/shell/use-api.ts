'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { authClient } from './auth-client';
import { callApi, type ApiResult } from './call-api';

/**
 * `call(() => apiFetch(path, { schema }))` returns the data or a typed error. A `401` ends the
 * session: the cookie is cleared and the browser goes to `/sign-in`, with no toast.
 */
export function useApi() {
  const router = useRouter();

  const onUnauthenticated = useCallback(() => {
    void authClient
      .signOut()
      .catch(() => undefined)
      .finally(() => router.replace('/sign-in'));
  }, [router]);

  const call = useCallback(
    <T>(request: () => Promise<T>): Promise<ApiResult<T>> => callApi(request, onUnauthenticated),
    [onUnauthenticated],
  );

  return { call };
}
