'use client';

import type { AnchorHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { AppLink } from '../../lib/link';

/**
 * A link styled as text. It renders through the router link the screen registered with
 * `LinkProvider`. Size follows the surrounding text unless `size="base"` is set.
 */
export function TextLink({
  size = 'inherit',
  className,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  size?: 'inherit' | 'base';
}) {
  return (
    <AppLink
      className={cn(
        'rounded-sm font-semibold text-accent hover:underline',
        size === 'base' && 'text-base',
        className,
      )}
      {...props}
    />
  );
}
