import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from './Icon';

/** Inline message. Errors use ink, an icon and a heavy edge, never red. */
export function Alert({
  variant = 'error',
  title,
  children,
  action,
  className,
}: {
  variant?: 'error' | 'info';
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-md border bg-surface-raised p-3 text-base text-text-primary',
        variant === 'error'
          ? 'border-2 border-text-primary'
          : 'border-border-strong bg-surface-sunken',
        className,
      )}
    >
      <Icon name={variant === 'error' ? 'alert' : 'info'} size={20} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? (
          <div className={title ? 'text-text-secondary' : undefined}>{children}</div>
        ) : null}
      </div>
      {action}
    </div>
  );
}
