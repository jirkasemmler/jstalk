'use client';

import { Select as S } from 'radix-ui';
import { useRef, useState, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from './Icon';

export type SelectOption = { value: string; label: string; disabled?: boolean };

export function Select({
  options,
  value,
  onValueChange,
  placeholder = 'Choose',
  disabled,
  id,
  className,
  emptyMessage,
  defaultOpen,
  reserveSpace,
  ...aria
}: {
  options: SelectOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  emptyMessage?: ReactNode;
  defaultOpen?: boolean;
  /**
   * Keep room for the open list under the trigger, so a list inside a dialog does not cover
   * the buttons below it. The space is only taken while the list is open, and it also caps the
   * list at 10rem (it then scrolls). The spacer sits right after the trigger, so a `Field` hint or
   * error under the control is pushed below it while the list is open.
   */
  reserveSpace?: boolean;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  'aria-required'?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen ?? false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <S.Root
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        open={open}
        onOpenChange={setOpen}
      >
        <S.Trigger
          ref={trigger}
          id={id}
          className={cn(
            'flex h-9 w-full items-center justify-between gap-2 rounded-md border border-border-strong bg-surface-raised px-3 text-left text-base text-text-primary data-placeholder:text-text-muted disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-text-muted aria-invalid:border-2 aria-invalid:border-text-primary',
            className,
          )}
          {...aria}
        >
          <S.Value placeholder={placeholder} />
          <S.Icon>
            <Icon name="chevronDown" />
          </S.Icon>
        </S.Trigger>
        <S.Portal>
          <S.Content
            position="popper"
            sideOffset={4}
            onCloseAutoFocus={(e) => {
              // Keep keyboard focus on the trigger, also inside a dialog.
              e.preventDefault();
              trigger.current?.focus({ preventScroll: true });
            }}
            className="ui-popover z-50 min-w-(--radix-select-trigger-width) max-h-(--radix-select-content-available-height) overflow-hidden rounded-md border border-border-subtle bg-surface-raised shadow-elev-1"
          >
            <S.Viewport className={cn('min-h-0 p-1', reserveSpace && 'max-h-40')}>
              {options.length === 0 ? (
                <div className="px-3 py-2 text-sm text-text-secondary">
                  {emptyMessage ?? 'Nothing to choose.'}
                </div>
              ) : null}
              {options.map((o) => (
                <S.Item
                  key={o.value}
                  value={o.value}
                  disabled={o.disabled}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-sm px-3 py-2 text-base text-text-primary outline-none data-disabled:cursor-not-allowed data-disabled:text-text-muted data-highlighted:bg-surface-hover"
                >
                  <S.ItemText>{o.label}</S.ItemText>
                  <S.ItemIndicator>
                    <Icon name="check" />
                  </S.ItemIndicator>
                </S.Item>
              ))}
            </S.Viewport>
          </S.Content>
        </S.Portal>
      </S.Root>
      {reserveSpace && open ? <div aria-hidden className="h-44" /> : null}
    </>
  );
}
