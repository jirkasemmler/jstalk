import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

const gaps = {
  1: 'gap-1',
  2: 'gap-2',
  3: 'gap-3',
  4: 'gap-4',
  6: 'gap-6',
  8: 'gap-8',
} as const;
type Gap = keyof typeof gaps;

const alignMap = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  baseline: 'items-baseline',
} as const;
const justifyMap = {
  start: 'justify-start',
  between: 'justify-between',
  end: 'justify-end',
} as const;

export function Stack({
  gap = 4,
  as: Tag = 'div',
  className,
  ...props
}: { gap?: Gap; as?: ElementType } & HTMLAttributes<HTMLElement>) {
  return <Tag className={cn('flex flex-col', gaps[gap], className)} {...props} />;
}

export function Cluster({
  gap = 3,
  align = 'center',
  justify = 'start',
  className,
  ...props
}: {
  gap?: Gap;
  align?: keyof typeof alignMap;
  justify?: keyof typeof justifyMap;
} & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-wrap', gaps[gap], alignMap[align], justifyMap[justify], className)}
      {...props}
    />
  );
}

/**
 * Content column. The outer element is a size container, so layouts that depend
 * on width (`@wide:`) follow the width of the frame, not of the window.
 */
export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="@container/page w-full">
      <div
        className={cn(
          'mx-auto flex w-full max-w-300 flex-col gap-8 px-6 py-6 @wide:px-8',
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function SectionHeading({
  title,
  count,
  aside,
  as: Tag = 'h2',
}: {
  title: string;
  count?: number;
  aside?: ReactNode;
  as?: 'h2' | 'h3';
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <Tag className="flex items-baseline gap-2 font-display text-md font-semibold text-text-primary">
        {title}
        {count !== undefined ? (
          <span className="num text-base font-medium text-text-secondary">{count}</span>
        ) : null}
      </Tag>
      {aside ? <div className="text-sm text-text-muted">{aside}</div> : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  card,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  /** Draw it as its own bordered card, for an empty block that has no table around it. */
  card?: boolean;
}) {
  const content = (
    <div className="flex flex-col items-start gap-2 px-4 py-6">
      <p className="text-base font-semibold text-text-primary">{title}</p>
      {description ? <p className="text-base text-text-secondary">{description}</p> : null}
      {action}
    </div>
  );
  return card ? (
    <div className="overflow-hidden rounded-lg border border-border-subtle bg-surface-raised">
      {content}
    </div>
  ) : (
    content
  );
}

export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-100 px-6 py-12 @wide:mx-0 @wide:ml-8">
      <div className="mb-6 font-display text-lg font-bold tracking-tight text-text-primary">
        JSTalk
      </div>
      <section className="rounded-lg border border-border-subtle bg-surface-raised p-6">
        <h1 className="font-display text-lg font-semibold tracking-tight">{title}</h1>
        {description ? <p className="mt-1 text-base text-text-secondary">{description}</p> : null}
        <div className="mt-5 flex flex-col gap-4">{children}</div>
        {footer ? (
          <div className="mt-5 border-t border-border-subtle pt-4 text-base">{footer}</div>
        ) : null}
      </section>
    </div>
  );
}

/** Hatched tape along the top of the control center. */
export function DemoBand({ children }: { children: ReactNode }) {
  return (
    <div className="ui-hatch border-b border-border-strong px-6 py-2">
      <p className="inline-block bg-demo-bg px-2 py-0.5 text-sm font-semibold text-text-primary">
        {children}
      </p>
    </div>
  );
}

/** Main panel of the control center: a hatched left edge marks it as a demo tool. */
export function DemoPanel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'flex max-w-130 overflow-hidden rounded-lg border border-border-strong bg-surface-raised',
        className,
      )}
    >
      <div aria-hidden className="ui-hatch w-1.5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-5">{children}</div>
    </div>
  );
}
