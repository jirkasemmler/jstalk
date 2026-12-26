'use client';

import { useId, useRef, type MouseEvent, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { AppLink } from '../../lib/link';
import { Button } from '../base/Button';
import { Table, TableBody, TableCell, TableRow } from '../base/Table';
import { Tooltip } from '../base/Tooltip';
import { OwnerBadge } from './OwnerBadge';
import { WaitTime } from './WaitTime';
import type {
  AllowedActions,
  CasePromise,
  CustomerRef,
  OpenReason,
  OperatorRef,
} from '../../types';

const reasonText: Record<OpenReason, string> = {
  missed: 'Missed call',
  voicemail: 'Voicemail',
  promise: 'Promise logged',
};

export function callCountText(n: number): string {
  return n === 0 ? 'No calls' : n === 1 ? '1 call' : `${n} calls`;
}

/**
 * Bordered table for one block of cases. Fixed columns keep the wait column aligned. In a narrow
 * window (`compact` is the table's own width) the detail moves under the customer.
 */
export function CaseTable({
  children,
  label,
  className,
}: {
  children: ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        '@container/cases overflow-hidden rounded-lg border border-border-subtle bg-surface-raised',
        className,
      )}
    >
      <Table aria-label={label} className="table-fixed">
        <colgroup>
          {/* Fits the widest wait text, "under 1 min", next to the bars. */}
          <col className="w-44" />
          <col />
          <col className="hidden w-20 @wide/page:table-column" />
          <col className="w-44" />
        </colgroup>
        <TableBody>{children}</TableBody>
      </Table>
    </div>
  );
}

export function CaseRow({
  customer,
  waitingSince,
  callCount,
  latestPromise,
  latestVoicemail,
  openReason,
  owner,
  viewerId,
  allowedActions,
  href,
  onOpen,
  onTake,
  taking,
  now,
  live,
}: {
  customer: CustomerRef;
  waitingSince: string;
  callCount: number;
  latestPromise: CasePromise | null;
  /** The newest voicemail message of the case. A promise wins over it. */
  latestVoicemail?: { text: string; at: string } | null;
  openReason: OpenReason;
  owner: OperatorRef | null;
  viewerId: string;
  /** Only `take` is read. */
  allowedActions: AllowedActions;
  href?: string;
  onOpen?: () => void;
  onTake?: () => void;
  taking?: boolean;
  now?: string;
  live?: boolean;
}) {
  const detailId = useId();
  const title = customer.name ?? customer.phoneNumber;
  const detail = latestPromise
    ? `Promised: ${latestPromise.text}`
    : latestVoicemail
      ? `Voicemail: “${latestVoicemail.text}”`
      : reasonText[openReason];
  // Where the mouse went down on the text, to tell a click from a drag that selects it.
  const pressedAt = useRef({ x: 0, y: 0 });
  // The text lies above the row's stretched link, so that hovering it opens the tooltip. A click
  // on it is passed on to that link, and a modified click opens a new tab as on the link itself.
  const openFromText = (event: MouseEvent<HTMLElement>) => {
    if (href && (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1)) {
      window.open(href, '_blank', 'noopener');
      return;
    }
    const { x, y } = pressedAt.current;
    // A click from the keyboard or a script has no `detail` and no press to compare with.
    if (event.detail > 0 && Math.hypot(event.clientX - x, event.clientY - y) > 4) return;
    event.currentTarget.closest('tr')?.querySelector<HTMLElement>('[data-row-open]')?.click();
  };
  const stretch = 'rounded-sm text-md font-semibold text-text-primary after:absolute after:inset-0';
  return (
    <TableRow>
      {/* The colour fills the cell, however tall the customer cell makes the row. */}
      <TableCell className="relative h-14 p-0">
        <WaitTime
          since={waitingSince}
          now={now}
          live={live}
          size="row"
          className="absolute inset-0"
        />
      </TableCell>
      {/* 24 px of space from the wait column. */}
      <TableCell className="min-w-0 pl-6">
        <div className="flex flex-col gap-1 @compact/cases:flex-row @compact/cases:items-center @compact/cases:gap-6">
          <div className="min-w-0 @compact/cases:w-44 @compact/cases:shrink-0 @wide/page:w-58">
            <div className="truncate">
              {href ? (
                <AppLink
                  href={href}
                  onClick={onOpen}
                  className={stretch}
                  aria-describedby={detailId}
                  data-row-open=""
                >
                  {title}
                </AppLink>
              ) : (
                <button
                  type="button"
                  onClick={onOpen}
                  className={cn(stretch, 'text-left')}
                  aria-describedby={detailId}
                  data-row-open=""
                >
                  {title}
                </button>
              )}
            </div>
            <div className="num truncate text-sm text-text-muted">
              {customer.name ? customer.phoneNumber : null}
              <span className="@wide/page:hidden">
                {customer.name ? ', ' : ''}
                {callCountText(callCount)}
              </span>
            </div>
          </div>
          <div className="min-w-0 @compact/cases:flex-1">
            {/* Wide enough for a 1000-character message to fit above or below any row. */}
            <Tooltip content={<span className="break-words">{detail}</span>} className="max-w-144">
              <span
                id={detailId}
                className="relative z-10 block cursor-pointer truncate text-base text-text-secondary"
                tabIndex={-1}
                onMouseDown={(event) => {
                  pressedAt.current = { x: event.clientX, y: event.clientY };
                }}
                onClick={openFromText}
                onAuxClick={(event) => {
                  if (event.button === 1) openFromText(event);
                }}
              >
                {detail}
              </span>
            </Tooltip>
          </div>
        </div>
      </TableCell>
      <TableCell className="num hidden text-base text-text-secondary @wide/page:table-cell">
        {callCountText(callCount)}
      </TableCell>
      <TableCell>
        <div className="relative z-10 flex items-center justify-end gap-2">
          <OwnerBadge owner={owner} viewerId={viewerId} />
          {allowedActions.take ? (
            <Button size="sm" loading={taking} onClick={onTake} disabled={!onTake}>
              Take
            </Button>
          ) : null}
        </div>
      </TableCell>
    </TableRow>
  );
}
