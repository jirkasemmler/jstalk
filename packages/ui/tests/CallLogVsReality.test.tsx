import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CallLogVsReality } from '../src';

const base = {
  answeredCalls: 3,
  missedCalls: 4,
  resolvedMissedCalls: 1,
  waitingCustomers: 3,
  unownedCustomers: 1,
};

describe('AC5 CallLogVsReality', () => {
  it('shows both halves with the contract numbers', () => {
    render(<CallLogVsReality {...base} />);
    expect(screen.getByText('3 answered')).toBeInTheDocument();
    expect(screen.getByText('4 missed or voicemail')).toBeInTheDocument();
    expect(screen.getByText('1 counted as resolved')).toBeInTheDocument();
    expect(screen.getByText('customers still waiting')).toBeInTheDocument();
    expect(screen.getByText('nobody owns')).toBeInTheDocument();
  });
  it('uses the singular for one customer', () => {
    render(<CallLogVsReality {...base} waitingCustomers={1} />);
    expect(screen.getByText('customer still waiting')).toBeInTheDocument();
  });
  it('says nobody is waiting at zero', () => {
    render(<CallLogVsReality {...base} waitingCustomers={0} unownedCustomers={0} />);
    expect(screen.getByText('Nobody is waiting.')).toBeInTheDocument();
  });
  it('shows skeletons while loading', () => {
    const { container } = render(<CallLogVsReality {...base} loading />);
    expect(container.querySelectorAll('.ui-skeleton').length).toBeGreaterThan(0);
    expect(screen.queryByText('3 answered')).toBeNull();
  });
  it('shows the error with a retry button', async () => {
    const onRetry = vi.fn();
    render(<CallLogVsReality {...base} error="The server did not answer." onRetry={onRetry} />);
    expect(screen.getByText('The server did not answer.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
