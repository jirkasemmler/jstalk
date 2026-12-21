import { render, screen } from '@testing-library/react';
import type { AnchorHTMLAttributes } from 'react';
import { describe, expect, it } from 'vitest';
import { LinkProvider, TextLink } from '../src';

describe('TextLink', () => {
  it('renders a plain link styled as text by default', () => {
    render(<TextLink href="/sign-up">Create an account</TextLink>);
    const link = screen.getByRole('link', { name: 'Create an account' });
    expect(link).toHaveAttribute('href', '/sign-up');
    expect(link).toHaveClass('font-semibold', 'text-accent', 'hover:underline');
    expect(link).not.toHaveClass('text-base');
  });

  it('adds text-base for size="base" and keeps a passed class', () => {
    render(
      <TextLink href="/" size="base" className="ml-2">
        Back
      </TextLink>,
    );
    expect(screen.getByRole('link', { name: 'Back' })).toHaveClass('text-base', 'ml-2');
  });

  it('renders through the link registered with LinkProvider', () => {
    function Router(p: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
      return <a data-router="yes" {...p} />;
    }
    render(
      <LinkProvider component={Router}>
        <TextLink href="/x">Go</TextLink>
      </LinkProvider>,
    );
    expect(screen.getByRole('link', { name: 'Go' })).toHaveAttribute('data-router', 'yes');
  });
});
