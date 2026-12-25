import type { OperatorRef } from '@jstalk/ui';
import type { useApi } from '@/features/shell/use-api';
import type { CaseHandlers, CustomerSeam } from '@/app/(app)/customers/[id]/seam';

/** Which dialog is open. Note, close and handover keep the case id captured when they opened. */
export type DialogState =
  | { kind: 'none' }
  | { kind: 'promise' }
  | { kind: 'note'; caseId: string }
  | { kind: 'callBack'; caseId: string }
  | { kind: 'close'; caseId: string }
  | { kind: 'handover'; caseId: string; ownerId: string | null; operators: OperatorRef[] };

/** The open state of the dialogs. It lives outside the page's data, so a refetch never closes one. */
export interface DialogStore {
  get: () => DialogState;
  set: (next: DialogState) => void;
  subscribe: (listener: () => void) => () => void;
  /** The page's latest seam and API caller, set after every render by the handlers hook. */
  setLatest: (latest: DialogStore['latest']) => void;
  latest: { seam: Omit<CustomerSeam, 'handlers'>; call: ReturnType<typeof useApi>['call'] };
}

export function createDialogStore(): DialogStore {
  // `latest` is filled by the handlers hook before any handler can run.
  let state: DialogState = { kind: 'none' };
  const listeners = new Set<() => void>();
  return {
    latest: undefined as unknown as DialogStore['latest'],
    setLatest(latest) {
      this.latest = latest;
    },
    get: () => state,
    set: (next) => {
      state = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Links the handlers returned by `useCaseHandlers` to the store `CustomerDialogs` reads. */
export const storeOf = new WeakMap<CaseHandlers, DialogStore>();
