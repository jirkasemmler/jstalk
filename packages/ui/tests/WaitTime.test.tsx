import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TimeProvider, WaitTime } from '../src';

describe('AC3 WaitTime clock', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T11:20:00+01:00'));
  });
  afterEach(() => vi.useRealTimers());

  it('renders from the given now, then ticks from the browser clock', () => {
    render(<WaitTime since="2026-12-20T10:40:00+01:00" now="2026-12-20T11:20:00+01:00" />);
    expect(screen.getByText('40 min')).toBeInTheDocument();
    // Move the clock without letting a tick fire, so the next tick sees 11:21:30.
    act(() => {
      vi.setSystemTime(new Date('2026-12-20T11:21:00+01:00'));
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.getByText('41 min')).toBeInTheDocument();
  });

  it('never reads the clock when live is false', () => {
    render(
      <WaitTime since="2026-12-20T10:40:00+01:00" now="2026-12-20T11:20:00+01:00" live={false} />,
    );
    act(() => {
      vi.setSystemTime(new Date('2026-12-20T12:00:00+01:00'));
      vi.advanceTimersByTime(120_000);
    });
    expect(screen.getByText('40 min')).toBeInTheDocument();
  });

  it('takes now from the provider and exposes level and spoken text', () => {
    render(
      <TimeProvider now="2026-12-20T10:00:00+01:00">
        <WaitTime since="2026-12-20T07:55:00+01:00" live={false} />
      </TimeProvider>,
    );
    expect(screen.getByText('2 h 05 min')).toBeInTheDocument();
    expect(screen.getByText('Waiting 2 hours 5 minutes, urgent')).toBeInTheDocument();
    expect(document.querySelector('[data-level="urgent"]')).not.toBeNull();
  });
});
