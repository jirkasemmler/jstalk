/** Offset of `timeZone` from UTC at the instant `ts`, in milliseconds. */
function zoneOffsetMs(ts: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(new Date(ts));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  return asUtc - Math.floor(ts / 1000) * 1000;
}

/** Local midnight (as a Unix millisecond timestamp) of the calendar day of `now` in `timeZone`. */
export function startOfLocalDay(now: number, timeZone: string): number {
  const local = new Date(now + zoneOffsetMs(now, timeZone));
  const midnightAsUtc = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  let result = midnightAsUtc - zoneOffsetMs(midnightAsUtc, timeZone);
  // The offset can differ at midnight itself (DST change); settle on the offset valid at `result`.
  result = midnightAsUtc - zoneOffsetMs(result, timeZone);
  return result;
}

/** `YYYY-MM-DD` of `now` in `timeZone`. */
export function localDateString(now: number, timeZone: string): string {
  const local = new Date(now + zoneOffsetMs(now, timeZone));
  return local.toISOString().slice(0, 10);
}
