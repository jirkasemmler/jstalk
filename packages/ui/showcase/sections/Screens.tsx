import { useState } from 'react';
import {
  AppHeader,
  AuthCard,
  Badge,
  Button,
  CallLogVsReality,
  CaseBox,
  CaseRow,
  CaseTable,
  CustomerTable,
  DemoBand,
  DemoPanel,
  EmptyState,
  Field,
  Input,
  PageHeader,
  PageShell,
  SectionHeading,
  Select,
  Stack,
  TimelineList,
  Textarea,
  TextLink,
} from '../../src';
import {
  anna,
  customerList,
  headerNav,
  eva,
  maxVoicemail,
  ola,
  olaPromise,
  olaTimeline,
  operators,
  ownedAllowed,
  petr,
  petrClosedTimeline,
  summary,
  tomas,
  unnamed,
  unownedAllowed,
  viewerId,
  waits,
} from '../fixtures';
import { Group, State } from '../State';

const noop = () => undefined;

export function WorkListScreen() {
  const [takes, setTakes] = useState(0);
  return (
    <>
      <output hidden data-testid="take-count">
        {takes}
      </output>
      <AppHeader nav={headerNav('worklist')} operatorName={eva.name} onSignOut={noop} />
      <PageShell>
        <PageHeader title="Work list" meta="Sun 20 Dec, updated 10:00" />
        <CallLogVsReality {...summary} waitingCustomers={4} />
        <Stack gap={3}>
          <SectionHeading title="Nobody owns" count={1} />
          <CaseTable label="Nobody owns">
            <CaseRow
              customer={anna}
              waitingSince={waits.m125}
              callCount={3}
              latestPromise={null}
              openReason="missed"
              owner={null}
              viewerId={viewerId}
              allowedActions={unownedAllowed}
              href="#/screen/timeline"
              onTake={() => setTakes((n) => n + 1)}
              live={false}
            />
          </CaseTable>
        </Stack>
        <Stack gap={3}>
          <SectionHeading title="Mine" count={2} />
          <CaseTable label="Mine">
            <CaseRow
              customer={petr}
              waitingSince={waits.m40}
              callCount={2}
              latestPromise={null}
              openReason="missed"
              owner={eva}
              viewerId={viewerId}
              allowedActions={ownedAllowed}
              href="#/screen/timeline"
              live={false}
            />
            <CaseRow
              customer={unnamed}
              waitingSince={waits.m599}
              callCount={1}
              latestPromise={null}
              latestVoicemail={maxVoicemail}
              openReason="voicemail"
              owner={eva}
              viewerId={viewerId}
              allowedActions={ownedAllowed}
              href="#/screen/timeline"
              live={false}
            />
          </CaseTable>
        </Stack>
        <Stack gap={3}>
          <SectionHeading title="Colleagues" count={1} />
          <CaseTable label="Colleagues">
            <CaseRow
              customer={ola}
              waitingSince={waits.m11}
              callCount={0}
              latestPromise={olaPromise}
              openReason="promise"
              owner={tomas}
              viewerId={viewerId}
              allowedActions={ownedAllowed}
              href="#/screen/timeline"
              live={false}
            />
          </CaseTable>
        </Stack>
      </PageShell>
    </>
  );
}

export function TimelineScreen({ open = true }: { open?: boolean }) {
  return (
    <>
      <AppHeader nav={headerNav()} operatorName={eva.name} onSignOut={noop} />
      <PageShell>
        <PageHeader
          title={(open ? ola : petr).name!}
          meta={(open ? ola : petr).phoneNumber}
          backHref="#/screen/worklist"
        />
        {open ? (
          <CaseBox
            state="open"
            customer={ola}
            owner={tomas}
            viewerId={viewerId}
            waitingSince={waits.m11}
            latestPromise={olaPromise}
            allowedActions={ownedAllowed}
            onClose={noop}
            onCallBack={noop}
            onLogPromise={noop}
            onAddNote={noop}
            onHandOver={noop}
            live={false}
          />
        ) : (
          <CaseBox
            state="none"
            customer={petr}
            lastClosed={{
              closedAt: '2026-12-19T15:10:00+01:00',
              closedBy: tomas,
              outcome: 'Delivery date confirmed by phone',
            }}
            canLogPromise
            canReopen
            onLogPromise={noop}
            onReopen={noop}
          />
        )}
        <Stack gap={3}>
          <SectionHeading title="Timeline" aside="newest first" />
          <TimelineList items={open ? olaTimeline : petrClosedTimeline} />
        </Stack>
      </PageShell>
    </>
  );
}

export function CustomersScreen() {
  return (
    <>
      <AppHeader nav={headerNav('customers')} operatorName={eva.name} onSignOut={noop} />
      <PageShell>
        <PageHeader title="Customers" />
        <Field label="Search" hint="Name or part of a number" className="max-w-100">
          <Input type="search" />
        </Field>
        <CustomerTable
          label="Customers"
          customers={customerList}
          hrefFor={() => '#/screen/timeline'}
        />
      </PageShell>
    </>
  );
}

export function AuthScreen() {
  return (
    <PageShell>
      <AuthCard
        title="Sign in"
        description="Use your operator account."
        footer={
          <span>
            New here? <TextLink href="#/screen/auth">Create an account</TextLink>
          </span>
        }
      >
        <Field label="Email">
          <Input type="email" defaultValue="eva@jstalk.test" />
        </Field>
        <Field label="Password" error="The email or password is wrong.">
          <Input type="password" />
        </Field>
        <Button>Sign in</Button>
      </AuthCard>
    </PageShell>
  );
}

/** As in the app: "Anyone" is first and selected. */
const ANYONE = '__anyone__';

export function ControlCenterScreen() {
  const [operatorId, setOperatorId] = useState(ANYONE);
  return (
    <>
      <DemoBand>Demo tool: plays the phone system, not part of the operator app</DemoBand>
      <AppHeader variant="demo" />
      <PageShell>
        <PageHeader title="JSTalk control center" badge={<Badge variant="demo">Demo</Badge>} />
        <DemoPanel>
          <Field label="From number" required>
            <Input type="tel" defaultValue="+48601234567" />
          </Field>
          <Field label="Operator" hint="Answered calls only">
            <Select
              options={[
                { value: ANYONE, label: 'Anyone' },
                ...operators.map((o) => ({ value: o.id, label: o.name })),
              ]}
              value={operatorId}
              onValueChange={setOperatorId}
            />
          </Field>
          <Field label="Duration (s)" hint="Answered calls only">
            <Input type="number" defaultValue="45" />
          </Field>
          <Field label="Note" hint="Answered calls only" counter="0 / 1000">
            <Textarea size="compact" />
          </Field>
          <Field label="Voicemail message" hint="Voicemail only" counter="0 / 1000">
            <Textarea size="compact" />
          </Field>
          <div className="flex flex-wrap gap-3">
            <Button tone="missed" icon="missed">
              Missed call
            </Button>
            <Button tone="answered" icon="answered">
              Answered call
            </Button>
            <Button tone="voicemail" icon="voicemail">
              Voicemail
            </Button>
          </div>
        </DemoPanel>
      </PageShell>
    </>
  );
}

const screens = {
  worklist: ['Work list', WorkListScreen],
  timeline: ['Customer timeline, open case', () => <TimelineScreen />],
  'timeline-none': ['Customer timeline, no open case', () => <TimelineScreen open={false} />],
  customers: ['Customers', CustomersScreen],
  auth: ['Sign in', AuthScreen],
  control: ['Control center', ControlCenterScreen],
} as const;

export type ScreenName = keyof typeof screens;
export const screenNames = Object.keys(screens) as ScreenName[];
export function renderScreen(name: ScreenName) {
  const Screen = screens[name][1];
  return <Screen />;
}

export function Screens() {
  const [frame, setFrame] = useState<'w1280' | 'w1024'>('w1280');
  return (
    <Group id="screens" title="Screens assembled from the components">
      <State
        id="screens--toolbar"
        label="Frame width (screens follow the frame, not the window)"
        components=""
        wide
      >
        <div className="flex gap-3">
          <Button
            variant={frame === 'w1280' ? 'primary' : 'secondary'}
            onClick={() => setFrame('w1280')}
          >
            1280 wide
          </Button>
          <Button
            variant={frame === 'w1024' ? 'primary' : 'secondary'}
            onClick={() => setFrame('w1024')}
          >
            1024 wide
          </Button>
        </div>
      </State>
      {screenNames.map((name) => (
        <State
          key={name}
          id={`screen--${name}`}
          label={`${screens[name][0]}, also at #/screen/${name}`}
          components="AppHeader PageShell AuthCard DemoBand DemoPanel"
          wide
        >
          <div className="overflow-x-auto">
            <div
              className={`${frame === 'w1280' ? 'w-320' : 'w-256'} overflow-hidden rounded-lg border border-border-strong bg-surface-canvas`}
            >
              {renderScreen(name)}
            </div>
          </div>
        </State>
      ))}
      <State id="screens--empty" label="Empty block" components="EmptyState" wide>
        <EmptyState
          card
          title="Nobody is waiting without an owner."
          description="New missed calls appear here."
        />
      </State>
      <State
        id="screens--empty-action"
        label="Plain empty state with an action, as on the Customer not found page"
        components="EmptyState TextLink"
        wide
      >
        <EmptyState
          title="Customer not found."
          action={
            <TextLink href="#/screen/worklist" size="base">
              Back to the work list
            </TextLink>
          }
        />
      </State>
    </Group>
  );
}
