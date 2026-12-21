import type { CustomerResponse } from '@jstalk/contract';
import type { AllowedActions } from '@jstalk/ui';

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
  onHandOver?: () => void;
  onClose?: () => void;
  onReopen?: () => void;
}

/**
 * 2.2.4 fills the handlers here (they open its dialogs, then call `seam.refresh()`). Empty in
 * 2.2.3, so those buttons render disabled.
 */
export function useCaseHandlers(seam: Omit<CustomerSeam, 'handlers'>): CaseHandlers {
  void seam; // 2.2.4 uses it.
  return {};
}

/** 2.2.4 mounts its dialogs here. */
export function CustomerDialogs(props: { seam: CustomerSeam }) {
  void props; // 2.2.4 uses it.
  return null;
}
