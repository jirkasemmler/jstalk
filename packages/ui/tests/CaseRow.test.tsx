import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CaseRow, TimeProvider } from '../src';
import type { CasePromise } from '../src';
import { noneAllowed, ola, olaPromise, tomas, viewerId, waits } from '../showcase/fixtures';

// Spec 4.5 rule 6: the row text is the promise, else the voicemail message, else the reason.
const voicemail = { text: 'Has my order been shipped?', at: '2026-12-20T09:00:00+01:00' };

const row = (latestPromise: CasePromise | null, latestVoicemail: typeof voicemail | null) =>
  render(
    <TimeProvider now="2026-12-20T10:00:00+01:00">
      <table>
        <tbody>
          <CaseRow
            customer={ola}
            waitingSince={waits.m11}
            callCount={1}
            latestPromise={latestPromise}
            latestVoicemail={latestVoicemail}
            openReason="voicemail"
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

describe('AC4 CaseRow text', () => {
  it.each([
    ['the promise, even with a voicemail', olaPromise, voicemail, `Promised: ${olaPromise.text}`],
    ['the voicemail message', null, voicemail, 'Voicemail: “Has my order been shipped?”'],
    ['the open reason', null, null, 'Voicemail'],
  ] as const)('shows %s', (_name, promise, message, text) => {
    row(promise, message);
    expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: ola.name! })).toHaveAccessibleDescription(text);
  });
});
