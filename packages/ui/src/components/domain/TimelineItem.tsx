'use client';

import { cn } from '../../lib/cn';
import { formatDuration, formatWhen, useTime } from '../../lib/time';
import { Alert } from '../base/Alert';
import { Badge } from '../base/Badge';
import { Button } from '../base/Button';
import { EmptyState } from '../base/layout';
import { Skeleton } from '../base/Skeleton';
import type { TimelineItemView } from '../../types';

type CallView = Extract<TimelineItemView, { kind: 'call' }>['call'];

/** Typed text: line breaks stay, and a long link wraps instead of being cut off. */
const typedText = 'min-w-0 whitespace-pre-line wrap-break-word';

const incomingLabel = { answered: 'Answered', missed: 'Missed', voicemail: 'Voicemail' } as const;

/**
 * The badge of a call and the line next to it. A call back says so in its text, so it is told apart
 * from an incoming call without colour. `no_answer` exists only for call backs.
 */
function describeCall({ direction, type, durationSeconds, operator }: CallView) {
  if (direction === 'outgoing' || type === 'no_answer') {
    const answered = type === 'answered';
    return {
      variant: answered ? 'answered' : 'neutral',
      icon: answered ? 'outgoing' : 'noAnswer',
      label: answered ? 'Call back, answered' : 'Call back, no answer',
      detail: operator?.name ?? '',
    } as const;
  }
  const duration = durationSeconds !== null ? formatDuration(durationSeconds) : null;
  return {
    variant: type,
    icon: type,
    label: incomingLabel[type],
    detail: type === 'answered' ? [duration, operator?.name].filter(Boolean).join(', ') : '',
  } as const;
}

function CallContent({ call }: { call: CallView }) {
  const { variant, icon, label, detail } = describeCall(call);
  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-1">
      <Badge variant={variant} icon={icon}>
        {label}
      </Badge>
      {detail ? <span className="num text-base text-text-primary">{detail}</span> : null}
      {call.note ? (
        <span className={cn('max-w-prose text-base text-text-secondary', typedText)}>
          “{call.note}”
        </span>
      ) : null}
    </div>
  );
}

export function eventSentence(item: Extract<TimelineItemView, { kind: 'event' }>['event']): string {
  const who = item.operator?.name;
  const text = item.text;
  switch (item.type) {
    case 'opened':
      return 'Case opened';
    case 'call_joined':
      return 'Another call joined the case';
    case 'taken':
      return `${who} took ownership`;
    case 'promise':
      return `${who} promised: ${text}`;
    case 'note':
      return `${who} noted: ${text}`;
    case 'handed_over':
      return `${who} handed over to ${item.targetOperator?.name}`;
    case 'closed':
      return `${who} closed the case${text ? `: ${text}` : ''}`;
    case 'reopened':
      return `${who} reopened the case`;
  }
}

export function TimelineItem({
  item,
  now,
  muted,
}: {
  item: TimelineItemView;
  now?: string;
  muted?: boolean;
}) {
  const ctx = useTime();
  const time = formatWhen(item.at, ctx, now);
  return (
    <li
      data-kind={item.kind}
      className={cn('flex items-baseline gap-3 px-4 py-3', muted && 'bg-surface-canvas')}
    >
      <time dateTime={item.at} className="num w-26 shrink-0 text-sm text-text-muted">
        {time}
      </time>
      {item.kind === 'call' ? (
        <CallContent call={item.call} />
      ) : (
        <p className="flex min-w-0 max-w-prose items-baseline gap-2 text-base text-text-primary">
          <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-text-secondary" />
          <span className={typedText}>{eventSentence(item.event)}</span>
        </p>
      )}
    </li>
  );
}

export function TimelineList({
  items,
  now,
  loading,
  error,
  onRetry,
  className,
}: {
  items: TimelineItemView[];
  now?: string;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  className?: string;
}) {
  const frame = 'overflow-hidden rounded-lg border border-border-subtle bg-surface-raised';
  if (loading) {
    return (
      <div aria-busy className={cn(frame, 'flex flex-col gap-4 p-4', className)}>
        {[0, 1, 2].map((n) => (
          <Skeleton key={n} className="h-6 w-full" />
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <Alert
        title="The timeline did not load"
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
  if (items.length === 0) {
    return (
      <div className={cn(frame, className)}>
        <EmptyState title="No calls yet." description="Calls from this customer appear here." />
      </div>
    );
  }
  const open = items.filter((i) => i.section === 'open_case');
  const earlier = items.filter((i) => i.section === 'earlier');
  const divider = open.length > 0 && earlier.length > 0;
  const list = (group: TimelineItemView[], muted: boolean) =>
    group.length === 0 ? null : (
      <ul className="divide-y divide-border-subtle">
        {group.map((item) => (
          <TimelineItem key={item.id} item={item} now={now} muted={muted} />
        ))}
      </ul>
    );
  return (
    <div className={cn(frame, 'flex flex-col divide-y divide-border-subtle', className)}>
      {list(open, false)}
      {divider ? (
        <div
          role="separator"
          className="bg-surface-sunken px-4 py-1.5 text-sm font-semibold text-text-secondary"
        >
          Earlier
        </div>
      ) : null}
      {list(earlier, divider)}
    </div>
  );
}
