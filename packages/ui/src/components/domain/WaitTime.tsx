'use client';

import { useEffect, useState } from 'react';
import { cn } from '../../lib/cn';
import { useTime } from '../../lib/time';
import { formatWait, minutesBetween, spokenWait, waitLevel } from '../../lib/wait';
import type { WaitLevel } from '../../types';

/** The one place wait-level colours are mapped to classes (red and amber live here). */
export const waitStyles: Record<
  WaitLevel,
  { cell: string; rail: string; gauge: number; box: string; band: string; label: string }
> = {
  neutral: {
    cell: 'text-text-secondary',
    rail: 'border-l-2 border-l-wait-neutral-bar',
    gauge: 1,
    box: 'text-text-secondary',
    band: 'bg-surface-raised',
    label: 'neutral',
  },
  warning: {
    cell: 'bg-wait-warning-bg text-wait-warning-text',
    rail: 'border-l-4 border-l-wait-warning-bar',
    gauge: 2,
    box: 'text-wait-warning-text',
    band: 'bg-wait-warning-bg',
    label: 'warning',
  },
  urgent: {
    cell: 'bg-wait-urgent-solid text-text-on-accent',
    rail: 'border-l-6 border-l-wait-urgent-solid',
    gauge: 3,
    box: 'text-wait-urgent-tint-text',
    band: 'bg-wait-urgent-tint',
    label: 'urgent',
  },
};

/** Whole minutes waited. First render uses `now` (prop, then provider), so server and browser agree. */
export function useWaitMinutes(since: string, now?: string, live = true): number {
  const ctx = useTime();
  const [clock, setClock] = useState<number | null>(null);
  const [mountedAt] = useState(() => Date.now());
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setClock(Date.now()), 30_000);
    return () => clearInterval(id);
  }, [live]);
  const reference = clock ?? now ?? ctx.now ?? mountedAt;
  return minutesBetween(since, reference);
}

function Gauge({ filled }: { filled: number }) {
  return (
    <span aria-hidden data-gauge className="inline-flex items-end gap-0.5">
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className={cn(
            'w-1 rounded-sm bg-current',
            n === 1 ? 'h-2' : n === 2 ? 'h-3' : 'h-4',
            n > filled && 'opacity-25',
          )}
        />
      ))}
    </span>
  );
}

export function WaitTime({
  since,
  now,
  size = 'row',
  live = true,
  className,
}: {
  since: string;
  now?: string;
  size?: 'row' | 'box';
  live?: boolean;
  className?: string;
}) {
  const minutes = useWaitMinutes(since, now, live);
  const level = waitLevel(minutes);
  const style = waitStyles[level];
  return (
    <span
      data-level={level}
      className={cn(
        'font-display-num inline-flex items-center gap-2 whitespace-nowrap font-bold',
        size === 'row'
          ? cn('min-h-14 w-full justify-between px-3 text-wait', style.rail, style.cell)
          : cn('text-wait-lg tracking-tight', style.box),
        className,
      )}
    >
      <span aria-hidden>{formatWait(minutes)}</span>
      <Gauge filled={style.gauge} />
      <span className="sr-only">
        Waiting {spokenWait(minutes)}, {style.label}
      </span>
    </span>
  );
}
