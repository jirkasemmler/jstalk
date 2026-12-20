'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { Icon, type IconName } from './Icon';
import { Spinner } from './Spinner';

export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-colors duration-(--duration-fast) disabled:cursor-not-allowed disabled:border-border-subtle disabled:bg-surface-sunken disabled:text-text-muted aria-busy:cursor-progress',
  {
    variants: {
      variant: {
        primary:
          'bg-accent text-text-on-accent hover:bg-accent-hover active:bg-accent-hover border border-transparent',
        secondary:
          'border border-border-strong bg-surface-raised text-text-primary hover:bg-surface-hover active:bg-surface-sunken',
        ghost:
          'border border-transparent bg-transparent text-accent hover:bg-surface-selected active:bg-surface-selected',
        call: 'border border-transparent',
      },
      tone: {
        none: '',
        answered:
          'bg-call-answered-bg text-call-answered hover:bg-call-answered hover:text-text-on-accent',
        missed: 'bg-call-missed-bg text-call-missed hover:bg-call-missed hover:text-text-on-accent',
        voicemail:
          'bg-call-voicemail-bg text-call-voicemail hover:bg-call-voicemail hover:text-text-on-accent',
      },
      size: {
        sm: 'h-7.5 px-3 text-sm',
        md: 'h-9 px-4 text-base',
        lg: 'h-11 px-5 text-md',
      },
    },
    defaultVariants: { variant: 'primary', tone: 'none', size: 'md' },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  Omit<VariantProps<typeof buttonVariants>, 'tone'> & {
    tone?: 'answered' | 'missed' | 'voicemail';
    icon?: IconName;
    loading?: boolean;
    asChild?: boolean;
  };

export function Button({
  className,
  variant,
  tone,
  size,
  icon,
  loading,
  asChild,
  disabled,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button';
  const content = (
    <>
      {loading ? <Spinner /> : icon ? <Icon name={icon} /> : null}
      {children}
    </>
  );
  return (
    <Comp
      className={cn(
        buttonVariants({ variant: tone ? 'call' : variant, tone: tone ?? 'none', size }),
        className,
      )}
      type={asChild ? undefined : type}
      disabled={asChild ? undefined : disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {asChild ? children : content}
    </Comp>
  );
}
