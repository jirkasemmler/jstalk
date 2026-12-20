import { describe, expect, it } from 'vitest';
import { cn } from '../src';

describe('cn keeps our custom font sizes next to colour classes', () => {
  it('does not drop text-wait-lg when a text colour follows', () => {
    expect(cn('text-wait-lg', 'text-text-secondary')).toBe('text-wait-lg text-text-secondary');
    expect(cn('text-md', 'text-text-primary')).toBe('text-md text-text-primary');
  });
  it('still lets a later size replace an earlier one', () => {
    expect(cn('text-sm', 'text-wait')).toBe('text-wait');
  });
});
