import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

const control =
  'w-full rounded-md border border-border-strong bg-surface-raised px-3 text-base text-text-primary placeholder:text-text-muted read-only:bg-surface-sunken disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-text-muted aria-invalid:border-2 aria-invalid:border-text-primary';

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, 'h-9', className)} {...props} />;
}

/** `compact` is for a form that has to fit in a 1024x768 window. Both can be dragged taller. */
const textareaSizes = { default: 'min-h-20', compact: 'h-14 min-h-14' };

export function Textarea({
  size = 'default',
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { size?: keyof typeof textareaSizes }) {
  return (
    <textarea className={cn(control, textareaSizes[size], 'resize-y py-2', className)} {...props} />
  );
}
