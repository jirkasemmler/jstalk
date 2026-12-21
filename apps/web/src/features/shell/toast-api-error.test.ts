import { toast } from '@jstalk/ui';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toastApiError } from './toast-api-error';

vi.mock('@jstalk/ui', () => ({ toast: { error: vi.fn() } }));

afterEach(() => vi.clearAllMocks());

describe('toastApiError', () => {
  it('shows the error message', () => {
    toastApiError({ error: { code: 'case_already_owned', message: 'Eva was faster.' } });
    expect(toast.error).toHaveBeenCalledWith('Eva was faster.');
  });

  it('shows nothing for unauthenticated', () => {
    toastApiError({ error: { code: 'unauthenticated', message: 'Sign in.' } });
    expect(toast.error).not.toHaveBeenCalled();
  });
});
