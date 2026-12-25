import { AppLink, LinkProvider, Stack, TextLink, TimeProvider, WaitTime } from '../../src';
import { ComponentDoc } from '../ComponentDoc';
import { waits } from '../fixtures';
import { Group, State } from '../State';

const clocks = [
  ['10:00', '2026-12-20T10:00:00+01:00'],
  ['11:30', '2026-12-20T11:30:00+01:00'],
] as const;

export function Providers() {
  return (
    <Group id="providers" title="Providers">
      <ComponentDoc name="TimeProvider">
        <State
          id="timeprovider--clock"
          label="TimeProvider: the same wait, seen at 10:00 and at 11:30"
          components="TimeProvider"
        >
          <Stack gap={2}>
            {clocks.map(([label, now]) => (
              <TimeProvider key={label} now={now}>
                <div className="flex items-baseline gap-4">
                  <span className="num text-sm text-text-muted">{label}</span>
                  <WaitTime since={waits.m40} live={false} size="box" />
                </div>
              </TimeProvider>
            ))}
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="LinkProvider">
        <State
          id="linkprovider--links"
          label="LinkProvider: a link of the app that adds an arrow, around TextLink and AppLink"
          components="LinkProvider AppLink"
        >
          <LinkProvider component={({ children, ...props }) => <a {...props}>{children} →</a>}>
            <Stack gap={2}>
              <TextLink href="#component-LinkProvider">TextLink</TextLink>
              <AppLink href="#component-LinkProvider">AppLink, no look of its own</AppLink>
            </Stack>
          </LinkProvider>
        </State>
      </ComponentDoc>
    </Group>
  );
}
