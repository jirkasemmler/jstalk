'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { Alert } from '../base/Alert';
import { Button } from '../base/Button';
import { Dialog, DialogClose, DialogContent, DialogFooter } from '../base/Dialog';
import { Field } from '../base/Field';
import { Select } from '../base/Select';
import { Textarea } from '../base/Input';
import type { OperatorRef } from '../../types';

type ShellProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerLabel: string;
  submitting?: boolean;
  error?: string;
  /** Render in place without overlay or portal (showcase only). */
  inline?: boolean;
};

/**
 * The dialog frame. The body is a separate component that is mounted only while
 * the dialog is open, so its input state resets every time it opens.
 */
function Shell({
  title,
  description,
  confirmLabel,
  confirmDisabled,
  onSubmit,
  actions,
  children,
  open,
  onOpenChange,
  submitting,
  error,
  inline,
}: Omit<ShellProps, 'customerLabel'> & {
  title: string;
  description: string;
  children: ReactNode;
} & (
    | {
        confirmLabel: string;
        confirmDisabled: boolean;
        onSubmit: () => void;
        actions?: never;
      }
    | {
        /** Own buttons next to Cancel, for a dialog with more than one outcome. */
        actions: ReactNode;
        confirmLabel?: never;
        confirmDisabled?: never;
        onSubmit?: never;
      }
  )) {
  // The button that opened the dialog gets focus back when it closes.
  const [opener] = useState(() =>
    typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null),
  );
  const cancel = (
    <Button variant="secondary" disabled={submitting}>
      Cancel
    </Button>
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={title} description={description} inline={inline} returnFocusTo={opener}>
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            if (!confirmDisabled && !submitting) onSubmit?.();
          }}
          className="flex flex-col gap-4"
        >
          {children}
          {error ? <Alert title="Could not save">{error}</Alert> : null}
          <DialogFooter>
            {inline ? cancel : <DialogClose asChild>{cancel}</DialogClose>}
            {actions ?? (
              <Button type="submit" loading={submitting} disabled={confirmDisabled}>
                {confirmLabel}
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function renderIfOpen(props: ShellProps, body: ReactNode) {
  return props.inline && !props.open ? null : body;
}

function TextBody({
  props,
  title,
  label,
  confirmLabel,
  hint,
  maxLength,
  required,
  onConfirm,
}: {
  props: ShellProps;
  title: string;
  label: string;
  confirmLabel: string;
  hint?: string;
  maxLength: number;
  required: boolean;
  onConfirm: (text: string) => void;
}) {
  const [text, setText] = useState('');
  const trimmed = text.trim();
  return (
    <Shell
      {...props}
      title={title}
      description={props.customerLabel}
      confirmLabel={confirmLabel}
      confirmDisabled={required && trimmed.length === 0}
      onSubmit={() => onConfirm(trimmed)}
    >
      <Field label={label} hint={hint} counter={`${text.length} / ${maxLength}`}>
        <Textarea
          value={text}
          maxLength={maxLength}
          onChange={(e) => setText(e.target.value)}
          disabled={props.submitting}
          autoFocus
        />
      </Field>
    </Shell>
  );
}

export function PromiseDialog(
  props: ShellProps & {
    /** True when the customer has no open case: saving opens one. */
    opensCase?: boolean;
    maxLength: number;
    onConfirm: (text: string) => void;
  },
) {
  if (!props.open && !props.inline) return null;
  return renderIfOpen(
    props,
    <TextBody
      props={props}
      title="Log a promise"
      label="What did you promise?"
      confirmLabel="Save promise"
      hint={
        props.opensCase
          ? 'This customer has no open case. Saving opens one, and you own it.'
          : undefined
      }
      maxLength={props.maxLength}
      required
      onConfirm={props.onConfirm}
    />,
  );
}

export function NoteDialog(
  props: ShellProps & { maxLength: number; onConfirm: (text: string) => void },
) {
  if (!props.open && !props.inline) return null;
  return renderIfOpen(
    props,
    <TextBody
      props={props}
      title="Add note"
      label="Note"
      confirmLabel="Save note"
      maxLength={props.maxLength}
      required
      onConfirm={props.onConfirm}
    />,
  );
}

function CloseBody({
  props,
  maxLength,
  onConfirm,
}: {
  props: ShellProps;
  maxLength: number;
  onConfirm: (outcome?: string) => void;
}) {
  const [text, setText] = useState('');
  return (
    <Shell
      {...props}
      title={`Close case for ${props.customerLabel}`}
      description="Did the customer get their answer?"
      confirmLabel="Yes, close"
      confirmDisabled={false}
      onSubmit={() => onConfirm(text.trim() || undefined)}
    >
      <Field label="Outcome (optional)" counter={`${text.length} / ${maxLength}`}>
        <Textarea
          value={text}
          maxLength={maxLength}
          onChange={(e) => setText(e.target.value)}
          disabled={props.submitting}
          autoFocus
        />
      </Field>
    </Shell>
  );
}

export function CloseCaseDialog(
  props: ShellProps & { maxLength: number; onConfirm: (outcome?: string) => void },
) {
  if (!props.open && !props.inline) return null;
  return renderIfOpen(
    props,
    <CloseBody props={props} maxLength={props.maxLength} onConfirm={props.onConfirm} />,
  );
}

function HandoverBody({
  props,
  operators,
  ownerId,
  viewerId,
  initialOperatorId,
  onConfirm,
}: {
  props: ShellProps;
  operators: OperatorRef[];
  ownerId: string | null;
  viewerId: string;
  initialOperatorId?: string;
  onConfirm: (operatorId: string) => void;
}) {
  const [selected, setSelected] = useState<string>(initialOperatorId ?? '');
  const options = operators.map((o) => {
    const reason = o.id === ownerId ? ' (current owner)' : o.id === viewerId ? ' (you)' : '';
    return { value: o.id, label: o.name + reason, disabled: reason !== '' };
  });
  const available = options.some((o) => !o.disabled);
  return (
    <Shell
      {...props}
      title={`Hand over ${props.customerLabel}`}
      description="Pick the colleague who takes over this case."
      confirmLabel="Hand over"
      confirmDisabled={!selected}
      onSubmit={() => selected && onConfirm(selected)}
    >
      <Field label="Colleague">
        <Select
          options={options}
          value={selected}
          onValueChange={setSelected}
          placeholder="Choose a colleague"
          reserveSpace
          disabled={props.submitting || !available}
        />
      </Field>
      {!available ? <Alert variant="info">There is no one to hand this case to.</Alert> : null}
    </Shell>
  );
}

export function HandoverDialog(
  props: ShellProps & {
    /** All operators. The current owner and the viewer are greyed out. */
    operators: OperatorRef[];
    ownerId: string | null;
    viewerId: string;
    /** Preselect a colleague (the user can still change it). */
    initialOperatorId?: string;
    onConfirm: (operatorId: string) => void;
  },
) {
  if (!props.open && !props.inline) return null;
  return renderIfOpen(
    props,
    <HandoverBody
      props={props}
      operators={props.operators}
      ownerId={props.ownerId}
      viewerId={props.viewerId}
      initialOperatorId={props.initialOperatorId}
      onConfirm={props.onConfirm}
    />,
  );
}

type CallBackResult = 'answered' | 'no_answer';
type CallBackConfirm = (result: CallBackResult, note?: string) => void;

function CallBackBody({
  props,
  phoneNumber,
  maxLength,
  initialResult,
  onConfirm,
}: {
  props: ShellProps;
  phoneNumber: string;
  maxLength: number;
  initialResult?: CallBackResult;
  onConfirm: CallBackConfirm;
}) {
  const [text, setText] = useState('');
  // Only the pressed button shows the spinner.
  const [picked, setPicked] = useState(initialResult);
  const outcome = (result: CallBackResult, label: string, variant: 'primary' | 'secondary') => (
    <Button
      variant={variant}
      loading={props.submitting && picked === result}
      disabled={props.submitting}
      onClick={() => {
        setPicked(result);
        onConfirm(result, text.trim() || undefined);
      }}
    >
      {label}
    </Button>
  );
  return (
    <Shell
      {...props}
      title={`Call back ${props.customerLabel}`}
      description={
        // A customer without a name already has the number in the title.
        (props.customerLabel === phoneNumber ? '' : `Calling ${phoneNumber}. `) +
        'The call is simulated: no phone rings.'
      }
      actions={
        <>
          {outcome('no_answer', 'No answer', 'secondary')}
          {outcome('answered', 'Customer answered', 'primary')}
        </>
      }
    >
      <Field label="Note (optional)" counter={`${text.length} / ${maxLength}`}>
        <Textarea
          value={text}
          maxLength={maxLength}
          onChange={(e) => setText(e.target.value)}
          disabled={props.submitting}
          autoFocus
        />
      </Field>
    </Shell>
  );
}

export function CallBackDialog(
  props: ShellProps & {
    phoneNumber: string;
    maxLength: number;
    /** Show this button as the pressed one, with the spinner while submitting (showcase). */
    initialResult?: CallBackResult;
    onConfirm: CallBackConfirm;
  },
) {
  if (!props.open && !props.inline) return null;
  return renderIfOpen(
    props,
    <CallBackBody
      props={props}
      phoneNumber={props.phoneNumber}
      maxLength={props.maxLength}
      initialResult={props.initialResult}
      onConfirm={props.onConfirm}
    />,
  );
}
