import tokensCss from '../../src/styles/tokens.css?raw';
import { PAIRS, parseTokens, ratio } from '../contrast';
import { WAIT_THRESHOLDS, WaitTime } from '../../src';
import { waits } from '../fixtures';
import { Group, State } from '../State';

const tokens = parseTokens(tokensCss);

const swatchGroups: [string, string[]][] = [
  [
    'Surface',
    [
      'surface-canvas',
      'surface-raised',
      'surface-sunken',
      'surface-hover',
      'surface-selected',
      'surface-inverse',
    ],
  ],
  [
    'Text',
    [
      'text-primary',
      'text-secondary',
      'text-muted',
      'text-on-accent',
      'text-inverse',
      'text-inverse-muted',
    ],
  ],
  [
    'Lines, action, focus',
    [
      'border-subtle',
      'border-strong',
      'accent',
      'accent-hover',
      'focus-ring',
      'focus-ring-inverse',
    ],
  ],
  [
    'Wait scale',
    [
      'wait-neutral-bar',
      'wait-warning-bg',
      'wait-warning-text',
      'wait-warning-bar',
      'wait-urgent-solid',
      'wait-urgent-tint',
      'wait-urgent-tint-text',
    ],
  ],
  [
    'Call types',
    [
      'call-answered',
      'call-answered-bg',
      'call-missed',
      'call-missed-bg',
      'call-voicemail',
      'call-voicemail-bg',
    ],
  ],
  ['Demo', ['demo-hatch', 'demo-bg']],
];

// Utility classes cannot be built from strings, so the swatch fill is a map of full class names.
const fill: Record<string, string> = {
  'surface-canvas': 'bg-surface-canvas',
  'surface-raised': 'bg-surface-raised',
  'surface-sunken': 'bg-surface-sunken',
  'surface-hover': 'bg-surface-hover',
  'surface-selected': 'bg-surface-selected',
  'surface-inverse': 'bg-surface-inverse',
  'text-primary': 'bg-text-primary',
  'text-secondary': 'bg-text-secondary',
  'text-muted': 'bg-text-muted',
  'text-on-accent': 'bg-text-on-accent',
  'text-inverse': 'bg-text-inverse',
  'text-inverse-muted': 'bg-text-inverse-muted',
  'border-subtle': 'bg-border-subtle',
  'border-strong': 'bg-border-strong',
  accent: 'bg-accent',
  'accent-hover': 'bg-accent-hover',
  'focus-ring': 'bg-focus-ring',
  'focus-ring-inverse': 'bg-focus-ring-inverse',
  'wait-neutral-bar': 'bg-wait-neutral-bar',
  'wait-warning-bg': 'bg-wait-warning-bg',
  'wait-warning-text': 'bg-wait-warning-text',
  'wait-warning-bar': 'bg-wait-warning-bar',
  'wait-urgent-solid': 'bg-wait-urgent-solid',
  'wait-urgent-tint': 'bg-wait-urgent-tint',
  'wait-urgent-tint-text': 'bg-wait-urgent-tint-text',
  'call-answered': 'bg-call-answered',
  'call-answered-bg': 'bg-call-answered-bg',
  'call-missed': 'bg-call-missed',
  'call-missed-bg': 'bg-call-missed-bg',
  'call-voicemail': 'bg-call-voicemail',
  'call-voicemail-bg': 'bg-call-voicemail-bg',
  'demo-hatch': 'bg-demo-hatch',
  'demo-bg': 'bg-demo-bg',
};

const scale = [
  ['text-xs', 'text-xs', '12 / 16'],
  ['text-sm', 'text-sm', '13 / 18'],
  ['text-base', 'text-base', '15 / 22'],
  ['text-md', 'text-md font-semibold', '17 / 24'],
  ['text-lg', 'font-display text-lg font-semibold', '20 / 28, Bricolage'],
  ['text-wait', 'font-display-num text-wait font-bold', '20 / 24, Bricolage'],
  ['text-xl', 'font-display-num text-xl font-semibold', '28 / 32, Bricolage'],
] as const;

/** The steps the components use. One step is `--spacing`, 4 px. */
const spacing = [
  ['1', 'w-1', 'smallest gap, in tight lists'],
  ['2', 'w-2', 'inside a control'],
  ['3', 'w-3', 'cells, between controls'],
  ['4', 'w-4', 'between form fields'],
  ['6', 'w-6', 'page and dialog padding'],
  ['8', 'w-8', 'between blocks of a page'],
] as const;

export function Tokens() {
  return (
    <Group id="tokens" title="Tokens">
      <State id="tokens--colour" label="Colour tokens with hex" components="" wide>
        <div className="flex flex-col gap-4">
          {swatchGroups.map(([group, names]) => (
            <div key={group}>
              <h3 className="mb-2 text-base font-semibold">{group}</h3>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {names.map((n) => (
                  <li key={n} className="flex flex-col gap-1">
                    <span className={`h-10 rounded-md border border-border-subtle ${fill[n]}`} />
                    <span className="text-xs font-semibold">{n}</span>
                    <span className="num text-xs text-text-muted">{tokens[n]}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </State>
      <State
        id="tokens--contrast"
        label="Computed contrast of every pair (text 4.5:1, non-text 3:1)"
        components=""
        wide
      >
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-text-secondary">
              <th className="py-1 pr-4">Pair</th>
              <th className="py-1 pr-4">Use</th>
              <th className="py-1 pr-4">Ratio</th>
              <th className="py-1">Needs</th>
            </tr>
          </thead>
          <tbody>
            {PAIRS.map((p) => {
              const r = ratio(tokens[p.fg]!, tokens[p.bg]!);
              return (
                <tr key={`${p.fg}-${p.bg}`} className="border-t border-border-subtle">
                  <td className="py-1 pr-4">
                    {p.fg} on {p.bg}
                  </td>
                  <td className="py-1 pr-4 text-text-secondary">{p.note}</td>
                  <td className="num py-1 pr-4 font-semibold">{r.toFixed(2)}</td>
                  <td className="num py-1">
                    {p.min}:1 {r >= p.min ? 'pass' : 'fail'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </State>
      <State
        id="tokens--wait-scale"
        label={`Wait scale at 10, 29, 30, 119, 120 min, 9 h 59 min, 27 h, 4 d (thresholds ${WAIT_THRESHOLDS.warningMinutes} and ${WAIT_THRESHOLDS.urgentMinutes} min)`}
        components=""
        wide
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries({
            '10 min': waits.m10,
            '29 min': waits.m29,
            '30 min': waits.m30,
            '119 min': waits.m119,
            '120 min': waits.m120,
            '9 h 59 min': waits.m599,
            '27 h': waits.h27,
            '4 d': waits.d4,
          }).map(([label, since]) => (
            <div
              key={label}
              className="overflow-hidden rounded-md border border-border-subtle bg-surface-raised"
            >
              <WaitTime since={since} live={false} />
              <p className="px-3 pb-2 text-xs text-text-muted">{label}</p>
            </div>
          ))}
        </div>
      </State>
      <State
        id="tokens--type"
        label="Type scale. Atkinson Hyperlegible Next for text, Bricolage Grotesque for display and wait"
        components=""
        wide
      >
        <div className="flex flex-col gap-2">
          {scale.map(([name, cls, spec]) => (
            <p key={name} className="flex flex-wrap items-baseline gap-x-6 lg:flex-nowrap">
              <span className="num w-56 shrink-0 text-sm text-text-muted">
                {name} ({spec})
              </span>
              <span className={cls}>Eva Nováková, Tomáš Svoboda, Ola Wiśniewska +420602345678</span>
            </p>
          ))}
          <p className="flex flex-wrap items-baseline gap-x-6 lg:flex-nowrap">
            <span className="num w-56 shrink-0 text-sm text-text-muted">
              text-wait-lg (32 / 36)
            </span>
            <span className="font-display-num text-wait-lg font-bold">2 h 05 min 9 h 59 min</span>
          </p>
        </div>
      </State>
      <State id="tokens--spacing" label="Spacing: steps of 4 px" components="" wide>
        <ul className="flex flex-col gap-2">
          {spacing.map(([step, width, use]) => (
            <li key={step} className="flex items-center gap-4 text-sm">
              <span className="num w-20 shrink-0 text-text-muted">
                {step} ({Number(step) * 4} px)
              </span>
              <span className="w-8 shrink-0">
                <span className={`block h-4 bg-accent ${width}`} />
              </span>
              <span>{use}</span>
            </li>
          ))}
        </ul>
      </State>
      <State id="tokens--shape" label="Radii 3 / 6 / 10, elevation, motion" components="" wide>
        <div className="flex flex-wrap items-end gap-6">
          <span className="rounded-sm border border-border-strong bg-surface-raised px-4 py-6 text-sm">
            radius-sm 3
          </span>
          <span className="rounded-md border border-border-strong bg-surface-raised px-4 py-6 text-sm">
            radius-md 6
          </span>
          <span className="rounded-lg border border-border-strong bg-surface-raised px-4 py-6 text-sm">
            radius-lg 10
          </span>
          <span className="rounded-md bg-surface-raised px-4 py-6 text-sm shadow-elev-1">
            elev-1 menus, toasts
          </span>
          <span className="rounded-md bg-surface-raised px-4 py-6 text-sm shadow-elev-2">
            elev-2 dialogs
          </span>
        </div>
        <p className="mt-3 text-sm text-text-secondary">
          Motion: fast 100 ms, base 160 ms. Both are 0.01 ms with prefers-reduced-motion.
        </p>
      </State>
    </Group>
  );
}
