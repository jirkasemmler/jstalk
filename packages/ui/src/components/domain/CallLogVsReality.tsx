'use client';

import { cn } from '../../lib/cn';
import { Alert } from '../base/Alert';
import { Button } from '../base/Button';
import { Skeleton } from '../base/Skeleton';

function cap(n: number): string {
  return n > 99 ? '99+' : String(n);
}

export function CallLogVsReality({
  answeredCalls,
  missedCalls,
  resolvedMissedCalls,
  waitingCustomers,
  unownedCustomers,
  loading,
  error,
  onRetry,
  className,
}: {
  answeredCalls: number;
  missedCalls: number;
  resolvedMissedCalls: number;
  waitingCustomers: number;
  unownedCustomers: number;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  className?: string;
}) {
  if (error) {
    return (
      <Alert
        title="The call log summary did not load"
        className={className}
        action={
          onRetry ? (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Try again
            </Button>
          ) : undefined
        }
      >
        {error}
      </Alert>
    );
  }
  return (
    <section
      aria-label="Call log versus reality"
      aria-busy={loading || undefined}
      className={cn(
        'grid grid-cols-5 overflow-hidden rounded-lg border border-border-subtle',
        className,
      )}
    >
      <div className="col-span-2 flex flex-col gap-1 bg-surface-sunken px-5 py-4 text-text-secondary">
        <h2 className="text-base font-semibold text-text-secondary">Call log says</h2>
        {loading ? (
          <Skeleton className="mt-1 h-14 w-40" />
        ) : (
          <ul className="num text-base">
            <li>{cap(answeredCalls)} answered</li>
            <li>{cap(missedCalls)} missed or voicemail</li>
            <li>{cap(resolvedMissedCalls)} counted as resolved</li>
          </ul>
        )}
      </div>
      <div className="col-span-3 flex flex-col gap-2 border-l border-border-subtle bg-surface-raised px-5 py-4">
        <h2 className="text-base font-semibold text-text-primary">Reality</h2>
        {loading ? (
          <Skeleton className="h-9 w-72" />
        ) : waitingCustomers === 0 ? (
          <p className="font-display text-lg font-semibold tracking-tight">Nobody is waiting.</p>
        ) : (
          <div className="flex flex-wrap items-baseline gap-x-8 gap-y-1">
            <p className="flex items-baseline gap-2">
              <span className="font-display-num text-lg font-semibold tracking-tight @wide:text-xl">
                {cap(waitingCustomers)}
              </span>
              <span className="text-base">
                {waitingCustomers === 1 ? 'customer still waiting' : 'customers still waiting'}
              </span>
            </p>
            <p className="flex items-baseline gap-2">
              <span className="font-display-num text-lg font-semibold tracking-tight @wide:text-xl">
                {cap(unownedCustomers)}
              </span>
              <span className="text-base">nobody owns</span>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
