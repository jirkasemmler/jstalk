import { Label as RadixLabel } from 'radix-ui';
import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from './Icon';

/** Label, hint and error around one control. Wires ids and aria attributes. */
export function Field({
  label,
  hint,
  error,
  required,
  counter,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  /** For example "12 / 500". */
  counter?: string;
  children: ReactElement<Record<string, unknown>>;
  className?: string;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');
  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy || undefined,
        'aria-required': required || undefined,
      })
    : children;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <RadixLabel.Root htmlFor={id} className="text-base font-semibold text-text-primary">
          {label}
          {required ? <span className="text-text-secondary font-normal"> (required)</span> : null}
        </RadixLabel.Root>
        {counter ? <span className="num text-sm text-text-muted">{counter}</span> : null}
      </div>
      {control}
      {hint ? (
        <p id={hintId} className="text-sm text-text-secondary">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          className="flex items-start gap-1.5 text-sm font-semibold text-text-primary"
        >
          <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
