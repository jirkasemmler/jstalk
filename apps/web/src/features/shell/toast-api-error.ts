'use client';

import { toast } from '@jstalk/ui';
import type { ClientErrorResponse } from './call-api';

/** Shows an API error as a toast, with the error's own message. A 401 shows none: `useApi` signs out. */
export function toastApiError(error: ClientErrorResponse): void {
  if (error.error.code === 'unauthenticated') return;
  toast.error(error.error.message);
}
