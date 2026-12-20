import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OwnerBadge } from '../src';

const eva = { id: 'u1', name: 'Eva Nováková' };
const tomas = { id: 'u2', name: 'Tomáš Svoboda' };

describe('AC4 OwnerBadge', () => {
  it('says Nobody for no owner', () => {
    render(<OwnerBadge owner={null} viewerId="u1" />);
    expect(screen.getByText('Nobody')).toBeInTheDocument();
    expect(document.querySelector('[data-owner="unowned"]')).not.toBeNull();
  });
  it('says You when the viewer owns the case', () => {
    render(<OwnerBadge owner={eva} viewerId="u1" />);
    expect(screen.getByText('You')).toBeInTheDocument();
    expect(document.querySelector('[data-owner="mine"]')).not.toBeNull();
  });
  it('shows a colleague by name with initials', () => {
    render(<OwnerBadge owner={tomas} viewerId="u1" />);
    expect(screen.getByText('Tomáš Svoboda')).toBeInTheDocument();
    expect(screen.getByText('TS')).toBeInTheDocument();
    expect(document.querySelector('[data-owner="colleague"]')).not.toBeNull();
  });
});
