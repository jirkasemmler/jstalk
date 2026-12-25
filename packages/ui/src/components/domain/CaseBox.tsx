'use client';

import { cn } from '../../lib/cn';
import { formatWhen, useTime } from '../../lib/time';
import { waitLevel } from '../../lib/wait';
import { Button } from '../base/Button';
import { Skeleton } from '../base/Skeleton';
import { OwnerBadge } from './OwnerBadge';
import { useWaitMinutes, waitStyles, WaitTime } from './WaitTime';
import type { AllowedActions, CasePromise, CustomerRef, OperatorRef } from '../../types';

type Handlers = {
  onTake?: () => void;
  onHandOver?: () => void;
  onClose?: () => void;
  onAddNote?: () => void;
  onLogPromise?: () => void;
  onCallBack?: () => void;
  onReopen?: () => void;
};

type Common = Handlers & {
  customer: CustomerRef;
  busy?: keyof AllowedActions;
  loading?: boolean;
  now?: string;
  live?: boolean;
  className?: string;
};

export type CaseBoxProps = Common &
  (
    | {
        state: 'open';
        owner: OperatorRef | null;
        viewerId: string;
        waitingSince: string;
        latestPromise: CasePromise | null;
        allowedActions: AllowedActions;
      }
    | {
        state: 'none';
        lastClosed: {
          closedAt: string;
          closedBy: OperatorRef | null;
          outcome: string | null;
        } | null;
        canLogPromise: boolean;
        canReopen: boolean;
      }
  );

function Act({
  show,
  busy,
  name,
  onClick,
  variant = 'secondary',
  children,
}: {
  show: boolean;
  busy?: keyof AllowedActions;
  name: keyof AllowedActions;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
  children: string;
}) {
  if (!show) return null;
  return (
    <Button variant={variant} loading={busy === name} disabled={!onClick} onClick={onClick}>
      {children}
    </Button>
  );
}

function OpenBox(p: Extract<CaseBoxProps, { state: 'open' }> & Common) {
  const ctx = useTime();
  const minutes = useWaitMinutes(p.waitingSince, p.now, p.live ?? true);
  const level = waitLevel(minutes);
  const style = waitStyles[level];
  const a = p.allowedActions;
  const reference = p.now ?? ctx.now;
  return (
    <section
      aria-label="Open case"
      className={cn(
        'overflow-hidden rounded-lg border border-border-subtle bg-surface-raised',
        style.rail,
        p.className,
      )}
    >
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-3',
          style.band,
        )}
      >
        <div className="flex items-baseline gap-3">
          <span aria-hidden className="text-base font-semibold text-text-primary">
            Waiting
          </span>
          <WaitTime since={p.waitingSince} now={p.now} live={p.live} size="box" />
        </div>
        <div className="flex items-center gap-3 text-base text-text-primary">
          <span className="text-text-secondary">Owner</span>
          <OwnerBadge owner={p.owner} viewerId={p.viewerId} />
          <span className="text-text-secondary">
            since {formatWhen(p.waitingSince, ctx, reference)}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-4 px-5 py-4">
        {p.latestPromise ? (
          <p className="max-w-prose whitespace-pre-line wrap-break-word text-base text-text-primary">
            <span className="font-semibold">{p.latestPromise.operator.name} promised:</span>{' '}
            {p.latestPromise.text}
          </p>
        ) : (
          <p className="text-base text-text-muted">No promise logged yet.</p>
        )}
        <div className="flex flex-wrap gap-3">
          <Act show={a.take} name="take" busy={p.busy} onClick={p.onTake} variant="primary">
            Take ownership
          </Act>
          <Act
            show={a.close}
            name="close"
            busy={p.busy}
            onClick={p.onClose}
            variant={a.take ? 'secondary' : 'primary'}
          >
            Close case
          </Act>
          <Act show={a.callBack} name="callBack" busy={p.busy} onClick={p.onCallBack}>
            Call back
          </Act>
          <Act show={a.logPromise} name="logPromise" busy={p.busy} onClick={p.onLogPromise}>
            Log a promise
          </Act>
          <Act show={a.addNote} name="addNote" busy={p.busy} onClick={p.onAddNote}>
            Add note
          </Act>
          <Act show={a.handOver} name="handOver" busy={p.busy} onClick={p.onHandOver}>
            Hand over
          </Act>
        </div>
      </div>
    </section>
  );
}

function NoneBox(p: Extract<CaseBoxProps, { state: 'none' }> & Common) {
  const ctx = useTime();
  return (
    <section
      aria-label="No open case"
      className={cn(
        'flex flex-col gap-3 rounded-lg border border-border-strong px-5 py-4',
        p.className,
      )}
    >
      <p className="text-md font-semibold text-text-primary">No open case</p>
      {p.lastClosed ? (
        <p className="max-w-prose whitespace-pre-line wrap-break-word text-base text-text-secondary">
          Last case closed {formatWhen(p.lastClosed.closedAt, ctx, p.now)}
          {p.lastClosed.closedBy ? ` by ${p.lastClosed.closedBy.name}` : ''}
          {p.lastClosed.outcome ? `. Outcome: ${p.lastClosed.outcome}` : '.'}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <Act
          show={p.canLogPromise}
          name="logPromise"
          busy={p.busy}
          onClick={p.onLogPromise}
          variant="primary"
        >
          Log a promise
        </Act>
        <Act show={p.canReopen} name="reopen" busy={p.busy} onClick={p.onReopen}>
          Reopen
        </Act>
      </div>
    </section>
  );
}

export function CaseBox(props: CaseBoxProps) {
  if (props.loading) {
    return (
      <div
        aria-busy
        className={cn(
          'rounded-lg border border-border-subtle bg-surface-raised p-5',
          props.className,
        )}
      >
        <Skeleton className="h-9 w-64" />
        <Skeleton className="mt-4 h-5 w-96" />
        <Skeleton className="mt-4 h-9 w-80" />
      </div>
    );
  }
  return props.state === 'open' ? <OpenBox {...props} /> : <NoneBox {...props} />;
}
