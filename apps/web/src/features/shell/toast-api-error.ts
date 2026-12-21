'use client';

import { toast } from '@jstalk/ui';
import type { ClientErrorResponse } from './call-api';

/** Shows an API error as a toast, with the error's own message. */
export function toastApiError(error: ClientErrorResponse): void {
  toast.error(error.error.message);
}
