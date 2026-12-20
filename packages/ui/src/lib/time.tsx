'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';

export type TimeContextValue = {
  /** Instant used for the first render, so server and browser agree. */
  now?: string;
  locale: string;
  timeZone: string;
};

const defaults: TimeContextValue = {
  locale: 'en-GB',
  timeZone: 'Europe/Prague',
};

const TimeContext = createContext<TimeContextValue>(defaults);

export function TimeProvider({
  now,
  locale = defaults.locale,
  timeZone = defaults.timeZone,
  children,
}: {
  now?: string;
  locale?: string;
  timeZone?: string;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ now, locale, timeZone }), [now, locale, timeZone]);
  return <TimeContext.Provider value={value}>{children}</TimeContext.Provider>;
}

export function useTime(): TimeContextValue {
  return useContext(TimeContext);
}

export function formatClock(iso: string, ctx: TimeContextValue): string {
  return new Intl.DateTimeFormat(ctx.locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: ctx.timeZone,
  }).format(new Date(iso));
}

function dayKey(iso: string | number, ctx: TimeContextValue): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ctx.timeZone }).format(new Date(iso));
}

/** "09:49" for today, "3 Dec, 09:49" for another day. */
export function formatWhen(iso: string, ctx: TimeContextValue, nowIso?: string): string {
  const clock = formatClock(iso, ctx);
  const ref = nowIso ?? ctx.now ?? new Date().toISOString();
  if (dayKey(iso, ctx) === dayKey(ref, ctx)) return clock;
  const date = new Intl.DateTimeFormat(ctx.locale, {
    day: 'numeric',
    month: 'short',
    timeZone: ctx.timeZone,
  }).format(new Date(iso));
  return `${date}, ${clock}`;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const m = Math.round(seconds / 60);
  return `${m} min`;
}
