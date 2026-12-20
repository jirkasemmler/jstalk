import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PAIRS, parseTokens, ratio } from '../showcase/contrast';

const tokens = parseTokens(readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8'));

describe('AC1 token contrast', () => {
  it('declares every token used in the pair list', () => {
    for (const p of PAIRS) {
      expect(tokens[p.fg], p.fg).toBeDefined();
      expect(tokens[p.bg], p.bg).toBeDefined();
    }
  });

  it.each(PAIRS.map((p) => [`${p.fg} on ${p.bg}`, p] as const))(
    '%s meets its minimum',
    (_name, p) => {
      expect(ratio(tokens[p.fg]!, tokens[p.bg]!)).toBeGreaterThanOrEqual(p.min);
    },
  );

  it('computes known ratios correctly', () => {
    expect(ratio('#ffffff', '#000000')).toBeCloseTo(21, 1);
    expect(ratio(tokens['text-on-accent']!, tokens['wait-urgent-solid']!)).toBeCloseTo(6.65, 1);
  });
});
