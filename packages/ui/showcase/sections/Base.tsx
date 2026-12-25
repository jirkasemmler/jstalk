import { useState } from 'react';
import {
  Alert,
  AppHeader,
  AuthCard,
  Avatar,
  Badge,
  Button,
  Cluster,
  DemoBand,
  DemoPanel,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTrigger,
  EmptyState,
  Field,
  Icon,
  Input,
  PageHeader,
  PageShell,
  SectionHeading,
  Select,
  Skeleton,
  Spinner,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
  toast,
  TextLink,
  Tooltip,
  TooltipProvider,
  type IconName,
} from '../../src';
import { ComponentDoc } from '../ComponentDoc';
import { eva, headerNav, operators } from '../fixtures';
import { Group, State } from '../State';

const manyOperators = Array.from({ length: 40 }, (_, i) => ({
  value: `op-${i + 1}`,
  label: `Operator ${i + 1}`,
}));
const opts = operators.map((o) => ({ value: o.id, label: o.name }));

/** Typed by `IconName`, so a new icon has to be added here. */
const iconMeanings: Record<IconName, string> = {
  answered: 'Answered call',
  missed: 'Missed call',
  voicemail: 'Voicemail',
  outgoing: 'Call back, answered',
  noAnswer: 'Call back, no answer',
  unowned: 'Nobody owns the case',
  user: 'An operator',
  alert: 'Error',
  success: 'Success',
  info: 'Information',
  check: 'Selected option',
  close: 'Close',
  back: 'Back',
  chevronDown: 'Opens a list',
  spinner: 'In progress',
};

/** Makes the edges of a layout component visible. */
const frame = 'rounded-md border border-dashed border-border-strong p-3';

export function Base() {
  const [text, setText] = useState('');
  return (
    <Group id="base" title="Base components">
      <ComponentDoc name="Button">
        <State
          id="button--variants"
          label="Button: primary, secondary, ghost, call tones, sizes"
          components="Button"
          wide
        >
          <Stack gap={3}>
            <Cluster>
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button tone="missed" icon="missed">
                Missed call
              </Button>
              <Button tone="answered" icon="answered">
                Answered call
              </Button>
              <Button tone="voicemail" icon="voicemail">
                Voicemail
              </Button>
            </Cluster>
            <Cluster>
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
              <Button disabled>Disabled</Button>
              <Button variant="secondary" disabled>
                Disabled
              </Button>
              <Button loading>Saving</Button>
              <Button tone="missed" icon="missed" disabled>
                Missed call
              </Button>
              <Button tone="answered" icon="answered" loading>
                Answered call
              </Button>
              <Button tone="voicemail" icon="voicemail" disabled>
                Voicemail
              </Button>
              <Button data-force-focus>Focus visible</Button>
            </Cluster>
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="TextLink">
        <State
          id="textlink--states"
          label="TextLink: in a sentence, size base, keyboard focus"
          components="TextLink"
        >
          <Stack gap={3}>
            <p className="text-base">
              No account yet? <TextLink href="#textlink--states">Create an account</TextLink>
            </p>
            <TextLink href="#textlink--states" size="base">
              Back to the work list
            </TextLink>
            <p className="text-base">
              <TextLink href="#textlink--states" data-force-focus>
                Focus visible
              </TextLink>
            </p>
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Field">
        <State id="field--states" label="Field: hint, required, counter, error" components="Field">
          <Stack gap={3}>
            <Field label="Field with a hint" hint="With the country code">
              <Input type="tel" placeholder="+48..." />
            </Field>
            <Field label="Field that is required" required>
              <Input />
            </Field>
            <Field label="Field with a counter" counter="12 / 500">
              <Input defaultValue="Oak or beech" />
            </Field>
            <Field label="Field with an error" error="Enter a phone number.">
              <Input defaultValue="12" />
            </Field>
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Input">
        <State
          id="input--states"
          label="Input: empty, filled, disabled, read-only, invalid"
          components="Input"
        >
          <Stack gap={3}>
            <Field label="From number" hint="With the country code, for example +48601234567">
              <Input type="tel" placeholder="+48..." />
            </Field>
            <Field label="Customer name" required>
              <Input />
            </Field>
            <Field label="Email">
              <Input type="email" defaultValue="eva@jstalk.test" />
            </Field>
            <Field label="Disabled">
              <Input disabled defaultValue="Locked" />
            </Field>
            <Field label="Read-only">
              <Input readOnly defaultValue="Read only" />
            </Field>
            <Field label="Duration (s)" error="Enter a whole number of seconds, from 0 to 86400.">
              <Input type="number" defaultValue="-4" />
            </Field>
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Textarea">
        <State
          id="textarea--states"
          label="Textarea: empty, filled with counter, invalid, compact"
          components="Textarea"
        >
          <Stack gap={3}>
            <Field label="Note" counter={`${text.length} / 500`}>
              <Textarea maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
            </Field>
            <Field label="Outcome" error="The outcome is too long.">
              <Textarea defaultValue="Delivery date confirmed" />
            </Field>
            <Field label="Disabled">
              <Textarea disabled defaultValue="Locked" />
            </Field>
            <Field label="Compact">
              <Textarea size="compact" />
            </Field>
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Select">
        <State
          id="select--states"
          label="Select: closed, with value, disabled, invalid (click to open)"
          components="Select"
        >
          <Stack gap={3}>
            <Field label="Operator">
              <Select options={opts} />
            </Field>
            <Field label="With value">
              <Select options={opts} value={opts[0]!.value} />
            </Field>
            <Field label="Disabled">
              <Select options={opts} disabled />
            </Field>
            <Field label="Invalid" error="Choose an operator.">
              <Select options={opts} />
            </Field>
            <Field label="No options">
              <Select options={[]} emptyMessage="No operators yet." />
            </Field>
          </Stack>
        </State>
        <State
          id="select--long"
          label="Select with 40 options: the list stays inside the window and scrolls"
          components="Select"
        >
          <Field label="Operator (40 to choose from)">
            <Select options={manyOperators} />
          </Field>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Table">
        <State
          id="table--states"
          label="Table: header, rows, selected"
          components="Table TableHeader TableBody TableRow TableHead TableCell"
        >
          <div className="overflow-hidden rounded-lg border border-border-subtle">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Calls</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>Anna Kowalska</TableCell>
                  <TableCell className="num">3</TableCell>
                </TableRow>
                <TableRow aria-selected="true">
                  <TableCell>Petr Dvořák (selected)</TableCell>
                  <TableCell className="num">2</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Badge">
        <State
          id="badge--variants"
          label="Badge: neutral, accent, call types, demo"
          components="Badge"
        >
          <Cluster>
            <Badge>Neutral</Badge>
            <Badge variant="accent">Accent</Badge>
            <Badge variant="answered" icon="answered">
              Answered
            </Badge>
            <Badge variant="missed" icon="missed">
              Missed
            </Badge>
            <Badge variant="voicemail" icon="voicemail">
              Voicemail
            </Badge>
            <Badge variant="demo">Demo</Badge>
          </Cluster>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Avatar">
        <State id="avatar--sizes" label="Avatar: 24 and 28 px, one name" components="Avatar">
          <Cluster>
            <Avatar name="Eva Nováková" />
            <Avatar name="Tomáš Svoboda" size={28} />
            <Avatar name="Marta" size={28} />
          </Cluster>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Icon">
        <State id="icon--names" label="Icon: every name and what it means" components="Icon" wide>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Object.entries(iconMeanings).map(([name, meaning]) => (
              <li key={name} className="flex items-start gap-3">
                <Icon name={name as IconName} size={20} className="shrink-0" />
                <span className="flex min-w-0 flex-col">
                  <span className="text-sm font-semibold">{name}</span>
                  <span className="text-xs text-text-muted">{meaning}</span>
                </span>
              </li>
            ))}
          </ul>
        </State>
        <State id="icon--sizes" label="Icon: 12, 16, 20 and 24 px" components="Icon">
          <Cluster>
            {[12, 16, 20, 24].map((size) => (
              <Icon key={size} name="answered" size={size} label={`Answered, ${size} pixels`} />
            ))}
          </Cluster>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Alert">
        <State id="alert--variants" label="Alert: error and info, with action" components="Alert">
          <Stack gap={3}>
            <Alert
              title="The work list did not load"
              action={
                <Button variant="secondary" size="sm">
                  Try again
                </Button>
              }
            >
              Check your connection, then try again.
            </Alert>
            <Alert variant="info">Calls come from the control center.</Alert>
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Toaster">
        <State id="toast--variants" label="Toast: success, info, error" components="Toaster">
          <Cluster>
            <Button variant="secondary" onClick={() => toast.success('Case closed.')}>
              Success
            </Button>
            <Button
              variant="secondary"
              onClick={() => toast.info('Missed call from +48601234567 recorded.')}
            >
              Info
            </Button>
            <Button
              variant="secondary"
              onClick={() => toast.error('Could not save the note. Try again.')}
            >
              Error
            </Button>
          </Cluster>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Spinner">
        <State id="spinner--sizes" label="Spinner: 16, 20 and 24 px" components="Spinner">
          <Cluster>
            <Spinner />
            <Spinner size={20} />
            <Spinner size={24} />
          </Cluster>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Skeleton">
        <State
          id="skeleton--states"
          label="Skeleton: a line of text and a block"
          components="Skeleton"
        >
          <Stack gap={3}>
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-16 w-full" />
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Dialog">
        <State
          id="dialog--trigger"
          label="Dialog: opened by its trigger, over the page"
          components="Dialog DialogTrigger DialogContent DialogFooter DialogClose"
        >
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary">Show an example</Button>
            </DialogTrigger>
            <DialogContent title="Example" description="Press Escape or a button to close it.">
              <p className="text-base">Any content goes here.</p>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary">Cancel</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button>Done</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </State>
        <State
          id="dialog--inline"
          label="Dialog: the panel drawn in place"
          components="DialogContent"
        >
          <Dialog open>
            <DialogContent inline title="Example" description="One line that explains the task.">
              <p className="text-base">Any content goes here.</p>
              <DialogFooter>
                <Button variant="secondary">Cancel</Button>
                <Button>Done</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Tooltip">
        <State
          id="tooltip--states"
          label="Tooltip: hover over the buttons or focus them"
          components="Tooltip TooltipProvider"
        >
          <TooltipProvider>
            <Cluster>
              <Tooltip content="Open the timeline">
                <Button variant="secondary">Short text</Button>
              </Tooltip>
              <Tooltip content="A longer text wraps inside the bubble, for example a voicemail message that did not fit in the row.">
                <Button variant="secondary">Long text</Button>
              </Tooltip>
            </Cluster>
          </TooltipProvider>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Stack">
        <State id="stack--gaps" label="Stack: gap 1, 4 and 8" components="Stack">
          <div className="flex gap-8">
            {([1, 4, 8] as const).map((gap) => (
              <Stack key={gap} gap={gap}>
                <Badge>gap {gap}</Badge>
                <Badge>two</Badge>
                <Badge>three</Badge>
              </Stack>
            ))}
          </div>
        </State>
      </ComponentDoc>
      <ComponentDoc name="Cluster">
        <State
          id="cluster--positions"
          label="Cluster: justify start, between, end; align baseline; wrapping"
          components="Cluster"
        >
          <Stack gap={3}>
            {(['start', 'between', 'end'] as const).map((justify) => (
              <Cluster key={justify} justify={justify} className={frame}>
                <Badge>{justify}</Badge>
                <Badge>two</Badge>
                <Badge>three</Badge>
              </Cluster>
            ))}
            <Cluster align="baseline" className={frame}>
              <span className="font-display text-lg font-semibold">baseline</span>
              <Badge>two</Badge>
            </Cluster>
            <Cluster gap={2} className={frame}>
              {operators.concat(operators, operators).map((o, i) => (
                <Badge key={i}>{o.name}</Badge>
              ))}
            </Cluster>
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="PageShell">
        <State
          id="pageshell--column"
          label="PageShell: padding and gap"
          components="PageShell"
          wide
        >
          <div className="rounded-lg border border-border-strong">
            <PageShell>
              <div className={frame}>First block</div>
              <div className={frame}>Second block</div>
            </PageShell>
          </div>
        </State>
      </ComponentDoc>
      <ComponentDoc name="SectionHeading">
        <State
          id="sectionheading--states"
          label="SectionHeading: with count and remark, plain, level 3"
          components="SectionHeading"
        >
          <Stack gap={4}>
            <SectionHeading title="Nobody owns" count={1} aside="longest wait first" />
            <SectionHeading title="Timeline" />
            <SectionHeading title="Colleagues" count={0} as="h3" />
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="EmptyState">
        <State
          id="emptystate--states"
          label="EmptyState: as a card, with an action"
          components="EmptyState"
        >
          <Stack gap={3}>
            <EmptyState
              card
              title="Nobody owns a waiting customer."
              description="New missed calls appear here."
            />
            <EmptyState
              title="Customer not found."
              action={<TextLink href="#component-EmptyState">Back to the work list</TextLink>}
            />
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="AuthCard">
        <State id="authcard--states" label="AuthCard: with a footer" components="AuthCard">
          <AuthCard
            title="Create an account"
            description="For operators of the store."
            footer={<TextLink href="#component-AuthCard">I have an account</TextLink>}
          >
            <Field label="Your name">
              <Input />
            </Field>
            <Button>Create account</Button>
          </AuthCard>
        </State>
      </ComponentDoc>
      <ComponentDoc name="AppHeader">
        <State
          id="appheader--navigation"
          label="App header navigation: on the work list, on Customers, on a timeline (none marked)"
          components="AppHeader"
          wide
          laptop
        >
          <Stack gap={2}>
            {(['worklist', 'customers', undefined] as const).map((current) => (
              // Each header is its own landmark in the app; here they are wrapped so they are not.
              <section key={current ?? 'none'} aria-label={`Header, ${current ?? 'timeline'}`}>
                <AppHeader nav={headerNav(current)} operatorName={eva.name} />
              </section>
            ))}
          </Stack>
        </State>
        <State
          id="appheader--variants"
          label="AppHeader: signed in with Sign out, and the control center"
          components="AppHeader"
          wide
          laptop
        >
          <Stack gap={2}>
            <section aria-label="Header, signed in">
              <AppHeader
                nav={headerNav('worklist')}
                operatorName={eva.name}
                onSignOut={() => undefined}
              />
            </section>
            <section aria-label="Header, control center">
              <AppHeader variant="demo" />
            </section>
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="PageHeader">
        <State
          id="chrome--parts"
          label="PageHeader: title only, with meta and a way back, with a badge"
          components="PageHeader"
          wide
        >
          <Stack gap={6}>
            <PageHeader title="Customers" />
            <PageHeader
              title="Anna Kowalska"
              meta="+48601234567"
              backHref="#component-PageHeader"
            />
            <PageHeader title="JSTalk control center" badge={<Badge variant="demo">Demo</Badge>} />
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="DemoBand">
        <State id="demoband--text" label="DemoBand" components="DemoBand" wide>
          <div className="overflow-hidden rounded-lg border border-border-subtle">
            <DemoBand>Demo tool: plays the phone system, not part of the operator app</DemoBand>
          </div>
        </State>
      </ComponentDoc>
      <ComponentDoc name="DemoPanel">
        <State id="demopanel--content" label="DemoPanel" components="DemoPanel">
          <DemoPanel>
            <Field label="Demo number">
              <Input type="tel" defaultValue="+48601234567" />
            </Field>
            <Button tone="missed" icon="missed">
              Missed call
            </Button>
          </DemoPanel>
        </State>
      </ComponentDoc>
    </Group>
  );
}
