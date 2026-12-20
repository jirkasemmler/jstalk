import { describe, expect, it } from 'vitest';
import type { CaseRow } from '@/server/db/schema';
import { decideCallEffect } from './effect';

const open = { id: 'case_1' } as CaseRow;

describe('decideCallEffect (R3-R5)', () => {
  it('AC6 · missed and voicemail open or join, answered does nothing', () => {
    for (const type of ['missed', 'voicemail'] as const) {
      expect(decideCallEffect(type, null)).toBe('opened');
      expect(decideCallEffect(type, open)).toBe('joined');
    }
    expect(decideCallEffect('answered', null)).toBe('none');
    expect(decideCallEffect('answered', open)).toBe('none');
  });
});
