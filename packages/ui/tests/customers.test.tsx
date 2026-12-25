import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppHeader, CustomerTable, TimeProvider } from '../src';

describe('AppHeader navigation', () => {
  it('marks only the current page', () => {
    render(
      <AppHeader
        nav={[
          { label: 'Work list', href: '/' },
          { label: 'Customers', href: '/customers', current: true },
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: 'Customers' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Work list' })).not.toHaveAttribute('aria-current');
  });
  it('has no navigation without nav, as in the control center', () => {
    render(<AppHeader variant="demo" />);
    expect(screen.queryByRole('navigation')).toBeNull();
  });
});

describe('CustomerTable', () => {
  it('shows the number as the title without a name, No calls and Waiting', () => {
    render(
      <TimeProvider now="2026-12-20T10:00:00+01:00">
        <CustomerTable
          label="Customers"
          hrefFor={(c) => `/customers/${c.id}`}
          customers={[
            {
              id: 'a',
              name: null,
              phoneNumber: '+48512987654',
              lastCallAt: null,
              hasOpenCase: true,
            },
            {
              id: 'b',
              name: 'Marek Novák',
              phoneNumber: '+48698111222',
              lastCallAt: '2026-12-20T09:12:00+01:00',
              hasOpenCase: false,
            },
          ]}
        />
      </TimeProvider>,
    );
    const [, unnamed, marek] = screen.getAllByRole('row');
    expect(screen.getByRole('link', { name: '+48512987654' })).toHaveAttribute(
      'href',
      '/customers/a',
    );
    expect(unnamed).toHaveTextContent('No calls');
    expect(unnamed).toHaveTextContent('Waiting');
    expect(marek).toHaveTextContent('09:12');
    expect(marek).not.toHaveTextContent('Waiting');
  });
});
