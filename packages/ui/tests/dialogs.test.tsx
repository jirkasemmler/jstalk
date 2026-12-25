import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CallBackDialog, CloseCaseDialog, HandoverDialog, NoteDialog, PromiseDialog } from '../src';
import { eva, operators, tomas } from '../showcase/fixtures';

const common = { open: true, onOpenChange: vi.fn(), customerLabel: 'Anna Kowalska' };

describe('AC8 dialogs', () => {
  it('PromiseDialog confirm is disabled while the trimmed text is empty', async () => {
    const onConfirm = vi.fn();
    render(<PromiseDialog {...common} maxLength={500} onConfirm={onConfirm} />);
    const save = screen.getByRole('button', { name: 'Save promise' });
    expect(save).toBeDisabled();
    await userEvent.type(screen.getByRole('textbox'), '   ');
    expect(save).toBeDisabled();
    await userEvent.type(screen.getByRole('textbox'), ' check the chairs ');
    expect(save).toBeEnabled();
    await userEvent.click(save);
    expect(onConfirm).toHaveBeenCalledWith('check the chairs');
  });

  it('shows the new-case hint only when opensCase', () => {
    const { rerender } = render(<PromiseDialog {...common} maxLength={500} onConfirm={vi.fn()} />);
    expect(screen.queryByText(/opens one/)).toBeNull();
    rerender(<PromiseDialog {...common} opensCase maxLength={500} onConfirm={vi.fn()} />);
    expect(screen.getByText(/Saving opens one, and you own it/)).toBeInTheDocument();
  });

  it.each([
    [
      'PromiseDialog',
      500,
      (n: number) => <PromiseDialog {...common} maxLength={n} onConfirm={vi.fn()} />,
    ],
    [
      'NoteDialog',
      2000,
      (n: number) => <NoteDialog {...common} maxLength={n} onConfirm={vi.fn()} />,
    ],
    [
      'CloseCaseDialog',
      1000,
      (n: number) => <CloseCaseDialog {...common} maxLength={n} onConfirm={vi.fn()} />,
    ],
  ])('%s textarea stops at the maxLength it is given (%i and 5)', (_n, limit, make) => {
    const { unmount } = render(make(limit));
    expect(screen.getByRole('textbox')).toHaveAttribute('maxlength', String(limit));
    unmount();
    render(make(5));
    expect(screen.getByRole('textbox')).toHaveAttribute('maxlength', '5');
  });

  it('typing past a small maxLength is cut off', async () => {
    render(<NoteDialog {...common} maxLength={5} onConfirm={vi.fn()} />);
    await userEvent.type(screen.getByRole('textbox'), 'abcdefgh');
    expect(screen.getByRole('textbox')).toHaveValue('abcde');
    expect(screen.getByText('5 / 5')).toBeInTheDocument();
  });

  it('CloseCaseDialog confirm is enabled with an empty outcome and passes undefined', async () => {
    const onConfirm = vi.fn();
    render(<CloseCaseDialog {...common} maxLength={1000} onConfirm={onConfirm} />);
    const yes = screen.getByRole('button', { name: 'Yes, close' });
    expect(yes).toBeEnabled();
    await userEvent.click(yes);
    expect(onConfirm).toHaveBeenCalledWith(undefined);
  });

  it('HandoverDialog disables exactly the owner and the viewer and the confirm until one is picked', async () => {
    const onConfirm = vi.fn();
    const marta = { id: 'u3', name: 'Marta Horáková' };
    render(
      <HandoverDialog
        {...common}
        operators={[...operators, marta]}
        ownerId={tomas.id}
        viewerId={eva.id}
        onConfirm={onConfirm}
      />,
    );
    expect(screen.getByRole('button', { name: 'Hand over' })).toBeDisabled();
    await userEvent.click(screen.getByRole('combobox'));
    const items = await screen.findAllByRole('option');
    expect(items.map((i) => [i.textContent, i.getAttribute('aria-disabled')])).toEqual([
      ['Eva Nováková (you)', 'true'],
      ['Tomáš Svoboda (current owner)', 'true'],
      ['Marta Horáková', null],
    ]);
    await userEvent.click(items[2]!);
    await userEvent.click(screen.getByRole('button', { name: 'Hand over' }));
    expect(onConfirm).toHaveBeenCalledWith('u3');
  });

  it('HandoverDialog with no available operator says so and keeps confirm disabled', () => {
    render(
      <HandoverDialog
        {...common}
        operators={[eva]}
        ownerId={null}
        viewerId={eva.id}
        onConfirm={vi.fn()}
      />,
    );
    expect(screen.getByText('There is no one to hand this case to.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hand over' })).toBeDisabled();
  });

  it('submitting disables confirm and cancel', () => {
    render(<CloseCaseDialog {...common} maxLength={1000} onConfirm={vi.fn()} submitting />);
    expect(screen.getByRole('button', { name: /Yes, close/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
  });

  it('shows an error message', () => {
    render(
      <NoteDialog {...common} maxLength={10} onConfirm={vi.fn()} error="The case is closed." />,
    );
    expect(screen.getByText('The case is closed.')).toBeInTheDocument();
  });
});

describe('CallBackDialog (spec 4.3)', () => {
  const make = (onConfirm: (result: string, note?: string) => void) => (
    <CallBackDialog {...common} phoneNumber="+48601234567" maxLength={1000} onConfirm={onConfirm} />
  );

  it('names the number once when it is the title', () => {
    render(
      <CallBackDialog
        {...common}
        customerLabel="+48601234567"
        phoneNumber="+48601234567"
        maxLength={1000}
        onConfirm={vi.fn()}
      />,
    );
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Call back +48601234567');
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription(
      'The call is simulated: no phone rings.',
    );
  });

  it('says who is called and that the call is simulated', () => {
    render(make(vi.fn()));
    expect(
      screen.getByRole('dialog', { name: 'Call back Anna Kowalska' }),
    ).toHaveAccessibleDescription('Calling +48601234567. The call is simulated: no phone rings.');
  });

  it.each([
    ['No answer', 'no_answer'],
    ['Customer answered', 'answered'],
  ])('%s reports %s with the trimmed note, or none', async (button, result) => {
    const onConfirm = vi.fn();
    render(make(onConfirm));
    await userEvent.click(screen.getByRole('button', { name: button }));
    await userEvent.type(screen.getByRole('textbox'), '  later  ');
    await userEvent.click(screen.getByRole('button', { name: button }));
    expect(onConfirm.mock.calls).toEqual([
      [result, undefined],
      [result, 'later'],
    ]);
  });
});
