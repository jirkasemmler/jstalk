'use client';

import type { ReactNode } from 'react';
import { AppLink } from '../../lib/link';
import { Badge } from './Badge';
import { Button } from './Button';
import { Icon } from './Icon';

function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="font-display text-lg font-semibold tracking-tight text-text-primary">
      {children}
    </h1>
  );
}

export function PageHeader({
  title,
  backHref,
  backLabel = 'Work list',
  meta,
  badge,
  actions,
}: {
  title: string;
  backHref?: string;
  backLabel?: string;
  meta?: ReactNode;
  /** A badge next to the title, for example the Demo badge of the control center. */
  badge?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    // A plain block, not <header>: outside <main> a header becomes a second banner landmark.
    <div className="flex flex-col gap-2">
      {backHref ? (
        <AppLink
          href={backHref}
          className="inline-flex w-fit items-center gap-1.5 rounded-md text-base font-semibold text-accent hover:underline"
        >
          <Icon name="back" />
          {backLabel}
        </AppLink>
      ) : null}
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <div className="flex flex-wrap items-baseline gap-x-4">
          {badge ? (
            <div className="flex items-baseline gap-3">
              <PageTitle>{title}</PageTitle>
              {badge}
            </div>
          ) : (
            <PageTitle>{title}</PageTitle>
          )}
          {meta ? <div className="text-base text-text-secondary">{meta}</div> : null}
        </div>
        {actions}
      </div>
    </div>
  );
}

export function AppHeader({
  variant = 'operator',
  operatorName,
  onSignOut,
  nav,
}: {
  variant?: 'operator' | 'demo';
  operatorName?: string;
  onSignOut?: () => void;
  nav?: ReactNode;
}) {
  return (
    <header
      data-surface="inverse"
      className="flex h-12 items-center justify-between bg-surface-inverse px-6 text-text-inverse"
    >
      <div className="flex items-center gap-4">
        <span className="font-display text-md font-bold tracking-tight">
          JSTalk{variant === 'demo' ? ' control center' : ''}
        </span>
        {variant === 'demo' ? <Badge variant="demo">Demo</Badge> : null}
        {nav}
      </div>
      {operatorName || onSignOut ? (
        <div className="flex items-center gap-4">
          {operatorName ? (
            <span className="text-base text-text-inverse-muted">{operatorName}</span>
          ) : null}
          {onSignOut ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onSignOut}
              className="text-text-inverse hover:bg-text-secondary active:bg-text-secondary"
            >
              Sign out
            </Button>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
