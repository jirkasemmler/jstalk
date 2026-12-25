import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CaseBox, CaseRow, TimeProvider } from '../src';
import {
  anna,
  eva,
  noneAllowed,
  ola,
  olaPromise,
  tomas,
  viewerId,
  waits,
} from '../showcase/fixtures';

const all = {
  take: true,
  handOver: true,
  close: true,
  addNote: true,
  logPromise: true,
  reopen: true,
  callBack: true,
};
const h = {
  onTake: vi.fn(),
  onHandOver: vi.fn(),
  onClose: vi.fn(),
  onAddNote: vi.fn(),
  onLogPromise: vi.fn(),
  onReopen: vi.fn(),
  onCallBack: vi.fn(),
};

function open(allowedActions: typeof all, owner = eva) {
  return (
    <TimeProvider now="2026-12-20T10:00:00+01:00">
      <CaseBox
        state="open"
        customer={anna}
        owner={owner}
        viewerId={viewerId}
        waitingSince={waits.m40}
        latestPromise={null}
        allowedActions={allowedActions}
        live={false}
        {...h}
      />
    </TimeProvider>
  );
}
const names = () => screen.getAllByRole('button').map((b) => b.textContent);

describe('AC7 buttons follow allowedActions', () => {
  it('shows nothing when every flag is false', () => {
    render(open(noneAllowed));
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
  it('shows only Take ownership when only take is true, whoever owns', () => {
    render(open({ ...noneAllowed, take: true }, tomas));
    expect(names()).toEqual(['Take ownership']);
  });
  it('shows everything except Take for a colleague case', () => {
    render(open({ ...all, take: false }, tomas));
    expect(names().sort()).toEqual([
      'Add note',
      'Call back',
      'Close case',
      'Hand over',
      'Log a promise',
    ]);
  });
  it('shows all six when all are true', () => {
    render(open(all));
    expect(names()).toHaveLength(6);
  });
  it('renders a true flag without a handler as a disabled button', () => {
    render(
      <CaseBox
        state="open"
        customer={anna}
        owner={null}
        viewerId={viewerId}
        waitingSince={waits.m40}
        latestPromise={null}
        allowedActions={{ ...noneAllowed, take: true }}
        live={false}
      />,
    );
    expect(screen.getByRole('button', { name: 'Take ownership' })).toBeDisabled();
  });
  it('calls the matching handler', async () => {
    render(open({ ...noneAllowed, close: true }));
    await userEvent.click(screen.getByRole('button', { name: 'Close case' }));
    expect(h.onClose).toHaveBeenCalledOnce();
  });
  it('follows canLogPromise and canReopen when no case is open', () => {
    const { rerender } = render(
      <CaseBox
        state="none"
        customer={anna}
        lastClosed={null}
        canLogPromise
        canReopen={false}
        {...h}
      />,
    );
    expect(names()).toEqual(['Log a promise']);
    rerender(
      <CaseBox
        state="none"
        customer={anna}
        lastClosed={null}
        canLogPromise={false}
        canReopen
        {...h}
      />,
    );
    expect(names()).toEqual(['Reopen']);
    rerender(
      <CaseBox
        state="none"
        customer={anna}
        lastClosed={null}
        canLogPromise={false}
        canReopen={false}
      />,
    );
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
  it('CaseRow shows Take from the flag only', () => {
    const row = (take: boolean) => (
      <TimeProvider now="2026-12-20T10:00:00+01:00">
        <table>
          <tbody>
            <CaseRow
              customer={anna}
              waitingSince={waits.m40}
              callCount={1}
              latestPromise={null}
              openReason="missed"
              owner={null}
              viewerId={viewerId}
              allowedActions={{ ...noneAllowed, take }}
              onTake={h.onTake}
              live={false}
            />
          </tbody>
        </table>
      </TimeProvider>
    );
    const { rerender } = render(row(true));
    expect(screen.getByRole('button', { name: 'Take' })).toBeInTheDocument();
    rerender(row(false));
    expect(screen.queryByRole('button', { name: 'Take' })).toBeNull();
  });
});

describe('AC7b CaseRow call count', () => {
  it.each([
    [0, 'No calls'],
    [1, '1 call'],
    [3, '3 calls'],
  ])('%i calls reads %s', (n, text) => {
    render(
      <TimeProvider now="2026-12-20T10:00:00+01:00">
        <table>
          <tbody>
            <CaseRow
              customer={ola}
              waitingSince={waits.m11}
              callCount={n}
              latestPromise={n === 0 ? olaPromise : null}
              openReason={n === 0 ? 'promise' : 'missed'}
              owner={tomas}
              viewerId={viewerId}
              allowedActions={noneAllowed}
              live={false}
            />
          </tbody>
        </table>
      </TimeProvider>,
    );
    expect(screen.getAllByText(new RegExp(text)).length).toBeGreaterThan(0);
  });
  it('shows the promise text, else the reason', () => {
    render(
      <TimeProvider now="2026-12-20T10:00:00+01:00">
        <table>
          <tbody>
            <CaseRow
              customer={ola}
              waitingSince={waits.m11}
              callCount={0}
              latestPromise={olaPromise}
              openReason="promise"
              owner={tomas}
              viewerId={viewerId}
              allowedActions={noneAllowed}
              live={false}
            />
            <CaseRow
              customer={anna}
              waitingSince={waits.m40}
              callCount={1}
              latestPromise={null}
              openReason="voicemail"
              owner={null}
              viewerId={viewerId}
              allowedActions={noneAllowed}
              live={false}
            />
          </tbody>
        </table>
      </TimeProvider>,
    );
    expect(screen.getAllByText(`Promised: ${olaPromise.text}`).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Voicemail').length).toBeGreaterThan(0);
  });
});

describe('CaseBox last closed summary', () => {
  const closed = (closedBy: typeof eva | null) => (
    <TimeProvider now="2026-12-20T10:00:00+01:00">
      <CaseBox
        state="none"
        customer={anna}
        lastClosed={{ closedAt: '2026-12-20T09:00:00+01:00', closedBy, outcome: null }}
        canLogPromise
        canReopen
        {...h}
      />
    </TimeProvider>
  );
  it('names who closed it', () => {
    render(closed(eva));
    expect(screen.getByText(/Last case closed 09:00 by Eva Nováková\./)).toBeInTheDocument();
  });
  it('leaves out "by" when closedBy is null', () => {
    render(closed(null));
    expect(screen.getByText('Last case closed 09:00.')).toBeInTheDocument();
  });
});

describe('CaseRow keyboard access to the full promise', () => {
  it('describes the row link with the reason or promise text', () => {
    render(
      <TimeProvider now="2026-12-20T10:00:00+01:00">
        <table>
          <tbody>
            <CaseRow
              customer={ola}
              waitingSince={waits.m11}
              callCount={0}
              latestPromise={olaPromise}
              openReason="promise"
              owner={tomas}
              viewerId={viewerId}
              allowedActions={noneAllowed}
              href="#x"
              live={false}
            />
          </tbody>
        </table>
      </TimeProvider>,
    );
    expect(screen.getByRole('link', { name: ola.name! })).toHaveAccessibleDescription(
      `Promised: ${olaPromise.text}`,
    );
  });
});
