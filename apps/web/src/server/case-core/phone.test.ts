import { describe, expect, it } from 'vitest';
import { normalisePhone } from './phone';

describe('normalisePhone (R1)', () => {
  it('AC1 · strips spaces, dashes, dots, slashes and brackets', () => {
    expect(normalisePhone(' +420 602-345.678 ')).toBe('+420602345678');
    expect(normalisePhone('(+420)602/345/678')).toBe('+420602345678');
    expect(normalisePhone('0602345678')).toBe('0602345678');
  });

  it('AC2 · rejects invalid numbers, accepts 6 and 15 digits', () => {
    for (const bad of [
      '',
      '   ',
      'abc123456',
      '42+0602345678',
      '++420602345678',
      '+12345',
      '+1234567890123456',
    ]) {
      expect(normalisePhone(bad), bad).toBeNull();
    }
    expect(normalisePhone('123456')).toBe('123456');
    expect(normalisePhone('123456789012345')).toBe('123456789012345');
  });

  it('AC3 · does not rewrite 00 into +', () => {
    expect(normalisePhone('00420602345678')).not.toBe(normalisePhone('+420602345678'));
  });
});
