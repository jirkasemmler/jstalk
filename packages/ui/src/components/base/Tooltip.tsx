'use client';

import { Tooltip as T } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export function TooltipProvider({ children }: { children: ReactNode }) {
  return <T.Provider delayDuration={300}>{children}</T.Provider>;
}

/** Wrap a focusable element. `content` is also what the trigger should describe. */
export function Tooltip({
  content,
  children,
  defaultOpen,
  className,
}: {
  content: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  /** For the bubble, such as a wider one for long text. */
  className?: string;
}) {
  return (
    <T.Provider delayDuration={300}>
      <T.Root defaultOpen={defaultOpen}>
        <T.Trigger asChild>{children}</T.Trigger>
        <T.Portal>
          <T.Content
            sideOffset={6}
            className={cn(
              'ui-popover z-50 max-w-80 rounded-md bg-surface-inverse px-3 py-2 text-sm text-text-inverse shadow-elev-1',
              className,
            )}
          >
            {content}
          </T.Content>
        </T.Portal>
      </T.Root>
    </T.Provider>
  );
}
