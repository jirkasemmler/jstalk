import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { Icon, type IconName } from './Icon';

export const badgeVariants = cva(
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-0.5 text-xs font-semibold',
  {
    variants: {
      variant: {
        neutral: 'bg-surface-sunken text-text-secondary',
        accent: 'bg-surface-selected text-accent',
        answered: 'bg-call-answered-bg text-call-answered',
        missed: 'bg-call-missed-bg text-call-missed',
        voicemail: 'bg-call-voicemail-bg text-call-voicemail',
        demo: 'border border-text-primary bg-surface-raised text-text-primary',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
);

export function Badge({
  className,
  variant,
  icon,
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants> & { icon?: IconName }) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {icon ? <Icon name={icon} size={12} /> : null}
      {children}
    </span>
  );
}
