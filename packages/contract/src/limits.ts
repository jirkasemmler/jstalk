/** Maximum text lengths after trimming (R15). UI and control center take their input limits from here only. */
export const TEXT_LIMITS = {
  promise: 500,
  note: 2000,
  outcome: 1000,
  callNote: 1000,
} as const;

export const MAX_CALL_DURATION_SECONDS = 86400;

/** Longest `search` of `GET /customers`, after trimming. */
export const MAX_SEARCH_LENGTH = 100;
