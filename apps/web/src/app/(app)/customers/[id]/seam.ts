import type { CustomerResponse } from '@jstalk/contract';
import type { AllowedActions } from '@jstalk/ui';
import { CustomerDialogs } from '@/features/dialogs/customer-dialogs';
import { useDialogHandlers } from '@/features/dialogs/use-dialog-handlers';

/** What 2.2.4 gets from the customer page. Created once in `customer-page.tsx`. */
export interface CustomerSeam {
  /** The latest customer data, replaced after every refetch. */
  data: CustomerResponse;
  /** Refetches the customer and the timeline. Resolves when both have answered. */
  refresh: () => Promise<void>;
  /** Sets the `busy` button of the case box to a key of `AllowedActions`, or clears it. */
  setBusy: (action: keyof AllowedActions | null) => void;
  handlers: CaseHandlers;
}

/** The case box handlers other than Take ownership. A missing handler leaves its button disabled. */
export interface CaseHandlers {
  onAddNote?: () => void;
  onLogPromise?: () => void;
  onCallBack?: () => void;
  onHandOver?: () => void;
  onClose?: () => void;
  onReopen?: () => void;
}

/**
 * The handlers of the case box. `seam.handlers` must be the very object this returns: `CustomerDialogs`
 * finds its dialog state through it. The handlers open the dialogs of 2.2.4 (`features/dialogs`).
 */
export function useCaseHandlers(seam: Omit<CustomerSeam, 'handlers'>): CaseHandlers {
  return useDialogHandlers(seam);
}

export { CustomerDialogs };
