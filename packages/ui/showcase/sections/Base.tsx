import { useState } from 'react';
import {
  AppHeader,
  Alert,
  Avatar,
  Badge,
  Button,
  Cluster,
  DemoBand,
  DemoPanel,
  EmptyState,
  Field,
  Icon,
  Input,
  PageHeader,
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
} from '../../src';
import { eva, headerNav, operators } from '../fixtures';
import { Group, State } from '../State';

const manyOperators = Array.from({ length: 40 }, (_, i) => ({
  value: `op-${i + 1}`,
  label: `Operator ${i + 1}`,
}));
const opts = operators.map((o) => ({ value: o.id, label: o.name }));

export function Base() {
  const [text, setText] = useState('');
  return (
    <Group id="base" title="Base components">
      <State
        id="button--variants"
        label="Button: primary, secondary, ghost, call tones, sizes"
        components="Button Icon Spinner"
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
            <Spinner size={20} />
          </Cluster>
        </Stack>
      </State>
      <State
        id="input--states"
        label="Input: empty, filled, disabled, read-only, invalid"
        components="Input Field"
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
      <State
        id="table--states"
        label="Table: header, rows, selected, empty"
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
        <div className="mt-3">
          <EmptyState
            card
            title="Nobody owns a waiting customer."
            description="New missed calls appear here."
          />
        </div>
      </State>
      <State
        id="badge--variants"
        label="Badge: neutral, accent, call types, demo"
        components="Badge Avatar"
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
          <Avatar name="Eva Nováková" />
          <Avatar name="Tomáš Svoboda" size={28} />
        </Cluster>
      </State>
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
      <State
        id="skeleton--states"
        label="Skeleton and tooltip"
        components="Skeleton Tooltip TooltipProvider"
      >
        <Stack gap={3}>
          <Skeleton className="h-6 w-64" />
          <Skeleton className="h-16 w-full" />
          <Tooltip content="Open the timeline" defaultOpen>
            <Button variant="secondary">Hover or focus me</Button>
          </Tooltip>
        </Stack>
      </State>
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
          <TextLink href="#textlink--states" data-force-focus>
            Focus visible
          </TextLink>
        </Stack>
      </State>
      <State
        id="appheader--navigation"
        label="App header navigation: on the work list, on Customers, on a timeline (none marked)"
        components="AppHeader"
        wide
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
        id="chrome--parts"
        label="Page header, section heading, demo band and panel"
        components="PageHeader SectionHeading Stack Cluster DemoBand DemoPanel EmptyState"
        wide
      >
        <Stack gap={4}>
          <PageHeader title="Anna Kowalska" meta="+48601234567" backHref="#base" />
          <SectionHeading title="Nobody owns" count={1} aside="longest wait first" />
          <div className="overflow-hidden rounded-lg border border-border-subtle">
            <DemoBand>Demo tool: plays the phone system, not part of the operator app</DemoBand>
          </div>
          <DemoPanel>
            <p>Panel with a hatched edge</p>
            <Icon name="info" label="Info" />
          </DemoPanel>
        </Stack>
      </State>
    </Group>
  );
}
