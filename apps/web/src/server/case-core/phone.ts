const PHONE_PATTERN = /^\+?[0-9]{6,15}$/;

/** R1 · The normalised number, or null when the input is not a valid phone number. */
export function normalisePhone(raw: string): string | null {
  const cleaned = raw.trim().replace(/[ \-./()]/g, '');
  return PHONE_PATTERN.test(cleaned) ? cleaned : null;
}
