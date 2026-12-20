import { describe, expect, it } from 'vitest';
import { WAIT_THRESHOLDS, formatWait, minutesBetween, spokenWait, waitLevel } from '../src';

describe('AC2 wait scale and format', () => {
  it('exports the thresholds', () => {
    expect(WAIT_THRESHOLDS).toEqual({ warningMinutes: 30, urgentMinutes: 120 });
  });

  const cases: [number, string, string][] = [
    [0, 'neutral', 'under 1 min'],
    [29, 'neutral', '29 min'],
    [30, 'warning', '30 min'],
    [119, 'warning', '1 h 59 min'],
    [120, 'urgent', '2 h 00 min'],
    [72, 'warning', '1 h 12 min'],
    [125, 'urgent', '2 h 05 min'],
    [27 * 60, 'urgent', '27 h'],
    [599, 'urgent', '9 h 59 min'],
    [50 * 60, 'urgent', '2 d'],
  ];
  it.each(cases)('%i minutes is %s and reads %s', (minutes, level, text) => {
    expect(waitLevel(minutes)).toBe(level);
    expect(formatWait(minutes)).toBe(text);
  });

  it('treats a now earlier than since as under a minute, neutral', () => {
    const m = minutesBetween('2026-12-20T10:00:00+01:00', '2026-12-20T09:00:00+01:00');
    expect(m).toBe(0);
    expect(formatWait(m)).toBe('under 1 min');
    expect(waitLevel(m)).toBe('neutral');
  });

  it('speaks the duration in words', () => {
    expect(spokenWait(125)).toBe('2 hours 5 minutes');
    expect(spokenWait(60)).toBe('1 hour');
    expect(spokenWait(1)).toBe('1 minute');
  });

  it('keeps the widest value short enough for the wait column', () => {
    expect(formatWait(599).length).toBe(10);
    for (let m = 0; m < 60 * 24 * 10; m += 7) expect(formatWait(m).length).toBeLessThanOrEqual(11);
  });
});
