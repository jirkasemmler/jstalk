import type { WaitLevel } from '../types';

/** Display thresholds for the wait-time scale, in minutes (contract R26). */
export const WAIT_THRESHOLDS = { warningMinutes: 30, urgentMinutes: 120 } as const;

/** Whole minutes between two instants, never negative. */
export function minutesBetween(sinceIso: string, nowIso: string | number): number {
  const since = new Date(sinceIso).getTime();
  const now = typeof nowIso === 'number' ? nowIso : new Date(nowIso).getTime();
  return Math.max(0, Math.floor((now - since) / 60000));
}

export function waitLevel(minutes: number): WaitLevel {
  if (minutes >= WAIT_THRESHOLDS.urgentMinutes) return 'urgent';
  if (minutes >= WAIT_THRESHOLDS.warningMinutes) return 'warning';
  return 'neutral';
}

/**
 * One format: `under 1 min`, `N min` (to 59), `H h MM min` (to 9 h 59 min),
 * `N h` (to 47 h), `N d` from 48 h.
 */
export function formatWait(minutes: number): string {
  if (minutes < 1) return 'under 1 min';
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 600) {
    const h = Math.floor(minutes / 60);
    const m = String(minutes % 60).padStart(2, '0');
    return `${h} h ${m} min`;
  }
  if (minutes < 48 * 60) return `${Math.floor(minutes / 60)} h`;
  return `${Math.floor(minutes / 1440)} d`;
}

/** Spoken form for aria-label: "2 hours 5 minutes". */
export function spokenWait(minutes: number): string {
  if (minutes < 1) return 'under a minute';
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  if (minutes < 60) return plural(minutes, 'minute');
  if (minutes < 600) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m === 0 ? plural(h, 'hour') : `${plural(h, 'hour')} ${plural(m, 'minute')}`;
  }
  if (minutes < 48 * 60) return plural(Math.floor(minutes / 60), 'hour');
  return plural(Math.floor(minutes / 1440), 'day');
}
