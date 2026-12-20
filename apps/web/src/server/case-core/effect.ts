import type { CallRow, CaseRow } from '@/server/db/schema';

export type CaseEffect = 'opened' | 'joined' | 'none';

/** R3-R5 · What a call does to the customer's cases, given whether one is open. */
export function decideCallEffect(type: CallRow['type'], openCase: CaseRow | null): CaseEffect {
  if (type === 'answered') return 'none';
  return openCase ? 'joined' : 'opened';
}
