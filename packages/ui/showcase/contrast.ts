/** WCAG contrast helpers and the pair list shared by the unit test and the showcase. */

export function parseTokens(css: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    out[m[1]!] = m[2]!.toLowerCase();
  }
  return out;
}

function channel(c: number): number {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return (
    0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
  );
}

export function ratio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export type Pair = { fg: string; bg: string; min: 4.5 | 3; note: string };

const text = (fg: string, bg: string, note = ''): Pair => ({ fg, bg, min: 4.5, note });
const ui = (fg: string, bg: string, note = ''): Pair => ({ fg, bg, min: 3, note });

/** Token names (without the --color- prefix). */
export const PAIRS: Pair[] = [
  text('text-primary', 'surface-raised'),
  text('text-primary', 'surface-canvas'),
  text('text-primary', 'surface-sunken'),
  text('text-primary', 'surface-hover'),
  text('text-primary', 'surface-selected'),
  text('text-secondary', 'surface-raised'),
  text('text-secondary', 'surface-canvas'),
  text('text-secondary', 'surface-sunken'),
  text('text-muted', 'surface-raised'),
  text('text-muted', 'surface-canvas'),
  text('text-muted', 'surface-sunken'),
  text('text-muted', 'surface-hover'),
  text('text-on-accent', 'accent'),
  text('text-on-accent', 'accent-hover'),
  text('accent', 'surface-raised'),
  text('accent', 'surface-canvas'),
  text('accent', 'surface-selected'),
  text('text-inverse', 'surface-inverse'),
  text('text-inverse-muted', 'surface-inverse'),
  text('wait-warning-text', 'wait-warning-bg', 'warning cell'),
  text('text-on-accent', 'wait-urgent-solid', 'urgent cell'),
  text('wait-urgent-tint-text', 'wait-urgent-tint', 'urgent band'),
  text('wait-warning-text', 'surface-raised', 'warning box text on raised'),
  text('call-answered', 'call-answered-bg'),
  text('call-missed', 'call-missed-bg'),
  text('call-voicemail', 'call-voicemail-bg'),
  text('call-answered', 'surface-raised'),
  text('call-missed', 'surface-raised'),
  text('call-voicemail', 'surface-raised'),
  ui('border-strong', 'surface-raised', 'control outline'),
  ui('border-strong', 'surface-canvas', 'control outline'),
  ui('border-strong', 'surface-sunken', 'control outline'),
  ui('wait-neutral-bar', 'surface-raised', 'neutral rail'),
  ui('wait-neutral-bar', 'surface-canvas', 'neutral rail'),
  ui('wait-neutral-bar', 'wait-warning-bg', 'neutral rail'),
  ui('wait-warning-bar', 'surface-raised', 'warning rail'),
  ui('wait-warning-bar', 'surface-canvas', 'warning rail'),
  ui('wait-warning-bar', 'wait-warning-bg', 'warning rail'),
  ui('wait-urgent-solid', 'surface-raised', 'urgent rail'),
  ui('wait-urgent-solid', 'surface-canvas', 'urgent rail'),
  ui('wait-urgent-solid', 'wait-warning-bg', 'urgent rail'),
  ui('focus-ring', 'surface-raised', 'focus ring'),
  ui('focus-ring', 'surface-canvas', 'focus ring'),
  ui('focus-ring', 'surface-sunken', 'focus ring'),
  ui('focus-ring', 'surface-hover', 'focus ring'),
  ui('focus-ring-inverse', 'surface-inverse', 'focus ring in header'),
];
