'use client';

import { Dialog as D } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from './Icon';

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

export function DialogContent({
  size = 'md',
  title,
  description,
  children,
  inline,
  returnFocusTo,
  className,
}: {
  size?: 'sm' | 'md';
  title: string;
  description?: ReactNode;
  children: ReactNode;
  /** Render without overlay and portal (showcase only). */
  inline?: boolean;
  /** Element to focus when the dialog closes, when it was not opened by a DialogTrigger. */
  returnFocusTo?: HTMLElement | null;
  className?: string;
}) {
  const panel = (
    <>
      <div className="flex items-start justify-between gap-4">
        <D.Title className="text-md font-semibold text-text-primary">{title}</D.Title>
        {inline ? null : (
          <D.Close
            aria-label="Close dialog"
            className="-mr-1 -mt-1 rounded-md p-1.5 text-text-secondary hover:bg-surface-hover"
          >
            <Icon name="close" />
          </D.Close>
        )}
      </div>
      {description ? (
        <D.Description className="mt-1 text-base text-text-secondary">{description}</D.Description>
      ) : (
        <D.Description className="sr-only">{title}</D.Description>
      )}
      <div className="mt-4">{children}</div>
    </>
  );
  const base = cn(
    'ui-dialog-content w-full rounded-lg bg-surface-raised p-6 shadow-elev-2',
    size === 'sm' ? 'max-w-105' : 'max-w-130',
    className,
  );
  if (inline) {
    return (
      <div
        role="group"
        aria-label={title}
        className={cn(base, 'max-w-130 border border-border-subtle')}
      >
        {panel}
      </div>
    );
  }
  return (
    <D.Portal>
      <D.Overlay className="ui-dialog-overlay fixed inset-0 z-40 bg-scrim" />
      <D.Content
        onCloseAutoFocus={(e) => {
          if (returnFocusTo) {
            e.preventDefault();
            returnFocusTo.focus();
          }
        }}
        className={cn(
          base,
          'fixed left-1/2 top-1/2 z-50 max-h-9/10 -translate-x-1/2 -translate-y-1/2 overflow-y-auto',
        )}
      >
        {panel}
      </D.Content>
    </D.Portal>
  );
}

export function DialogFooter({ children }: { children: ReactNode }) {
  return <div className="mt-6 flex justify-end gap-3">{children}</div>;
}
