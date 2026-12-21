import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge, EmptyState, PageHeader } from '../src';

describe('PageHeader badge', () => {
  it('shows the badge next to the title inside the same heading row', () => {
    render(<PageHeader title="JSTalk control center" badge={<Badge variant="demo">Demo</Badge>} />);
    const heading = screen.getByRole('heading', { level: 1, name: 'JSTalk control center' });
    expect(screen.getByText('Demo').parentElement).toBe(heading.parentElement);
  });
  it('renders the plain title without a wrapper when there is no badge', () => {
    render(<PageHeader title="Work list" />);
    const heading = screen.getByRole('heading', { level: 1, name: 'Work list' });
    expect(heading.parentElement?.className).not.toContain('gap-3');
  });
});

describe('EmptyState card', () => {
  it('draws a bordered card only with card', () => {
    const { container, rerender } = render(<EmptyState title="Nobody is waiting." />);
    expect(container.querySelector('.border-border-subtle')).toBeNull();
    rerender(<EmptyState card title="Nobody is waiting." />);
    expect(container.querySelector('.rounded-lg.border.border-border-subtle')).not.toBeNull();
    expect(screen.getByText('Nobody is waiting.')).toBeInTheDocument();
  });
});
