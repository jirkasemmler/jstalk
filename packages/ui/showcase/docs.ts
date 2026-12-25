import type { LucideProps } from 'lucide-react';
import type {
  AllHTMLAttributes,
  AnchorHTMLAttributes,
  ComponentProps,
  ComponentType,
  InputHTMLAttributes,
  TdHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import type * as ui from '../src';

/*
 * What the showcase says about each component. The types below read the real exports and props of
 * `../src`, so `npm run typecheck` fails when an exported component has no entry here, when a prop
 * is missing or renamed, or when `required` is wrong. e2e/coverage.spec.ts checks that every entry
 * also has a live example.
 */
type Exports = typeof ui;

/** Exports in PascalCase are components. Constants are all upper case, functions start lower case. */
export type ComponentName = {
  [K in keyof Exports]: K extends `${infer First}${infer Rest}`
    ? First extends Lowercase<First>
      ? never
      : Rest extends Uppercase<Rest>
        ? never
        : K
    : never;
}[keyof Exports];

type PropsOf<K extends ComponentName> =
  Exports[K] extends ComponentType<infer P>
    ? P
    : ComponentProps<Extract<Exports[K], ComponentType>>;
type Keys<P> = P extends unknown ? Extract<keyof P, string> : never;
type IsRequired<P, K extends string> = P extends unknown
  ? K extends keyof P
    ? Partial<Pick<P, K>> extends Pick<P, K>
      ? false
      : true
    : never
  : never;

/** Attributes a component passes on to its HTML or SVG element. They need no entry. */
type Native =
  | keyof AllHTMLAttributes<HTMLElement>
  | keyof AnchorHTMLAttributes<HTMLAnchorElement>
  | keyof InputHTMLAttributes<HTMLInputElement>
  | keyof TextareaHTMLAttributes<HTMLTextAreaElement>
  | keyof TdHTMLAttributes<HTMLTableCellElement>
  | keyof LucideProps;
type OwnKeys<P> = 'onCopy' extends Keys<P> ? Exclude<Keys<P>, Native> : Keys<P>;

type PropDoc<Required> = { type: string; about: string; default?: string } & (Required extends true
  ? { required: true }
  : { required?: false });
type PropDocs<P> = { [K in OwnKeys<P>]: PropDoc<IsRequired<P, K>> } & {
  [K in Keys<P>]?: PropDoc<IsRequired<P, K>>;
};

export const groups = {
  base: ['Actions', 'Forms', 'Data display', 'Feedback', 'Overlays', 'Layout', 'Page chrome'],
  domain: ['Waiting cases', 'Customers and timeline', 'Case dialogs'],
  providers: ['Providers'],
} as const;
export type GroupName = (typeof groups)[keyof typeof groups][number];

type Doc<K extends ComponentName> = {
  /** What it is for, in one or two sentences. */
  about: string;
  props: PropDocs<PropsOf<K>>;
  /** The element whose attributes it also takes. */
  passesTo?: string;
} & ({ group: GroupName } | { partOf: ComponentName });

const children = { type: 'ReactNode', required: true, about: 'The content.' } as const;
const className = {
  type: 'string',
  about: 'Extra classes, for example to set a width.',
} as const;
const now = {
  type: 'string',
  default: 'from TimeProvider',
  about: 'ISO time to measure from on the first render.',
} as const;
const live = {
  type: 'boolean',
  default: 'true',
  about: 'Keep counting while the page is open.',
} as const;
const viewerId = {
  type: 'string',
  required: true,
  about: 'Id of the signed-in operator, to tell “You” from a colleague.',
} as const;
const onRetry = {
  type: '() => void',
  about: 'Shows a Try again button in the error state.',
} as const;
const maxLength = {
  type: 'number',
  required: true,
  about: 'Longest text the field accepts. Drives the counter.',
} as const;
const dialogShell = {
  open: { type: 'boolean', required: true, about: 'Whether the dialog is shown.' },
  onOpenChange: {
    type: '(open: boolean) => void',
    required: true,
    about: 'Called when the operator closes it.',
  },
  customerLabel: {
    type: 'string',
    required: true,
    about: 'Name of the customer, or the phone number when there is no name.',
  },
  submitting: { type: 'boolean', about: 'Locks the form and shows a spinner on the button.' },
  error: { type: 'string', about: 'Message from the API, shown above the buttons.' },
  inline: { type: 'boolean', about: 'Render in place without an overlay. Showcase only.' },
} as const;

export const docs: { [K in ComponentName]: Doc<K> } = {
  // Actions
  Button: {
    group: 'Actions',
    about:
      'Starts an action. One primary button per view, secondary for the rest, ghost for quiet actions. The call tones belong to the control center.',
    passesTo: 'button',
    props: {
      variant: {
        type: "'primary' | 'secondary' | 'ghost' | 'call'",
        default: 'primary',
        about: 'How much weight the action has.',
      },
      tone: {
        type: "'answered' | 'missed' | 'voicemail'",
        about: 'Tints the button by call type. Overrides the variant.',
      },
      size: { type: "'sm' | 'md' | 'lg'", default: 'md', about: 'Height: 30, 36 or 44 px.' },
      icon: { type: 'IconName', about: 'Icon before the label.' },
      loading: { type: 'boolean', about: 'Shows a spinner, keeps the label and blocks clicks.' },
      disabled: { type: 'boolean', about: 'Blocks clicks and greys the button out.' },
    },
  },
  TextLink: {
    group: 'Actions',
    about: 'A link inside text or on its own line. Renders through the link set in LinkProvider.',
    passesTo: 'a',
    props: {
      href: { type: 'string', required: true, about: 'Where it goes.' },
      size: {
        type: "'inherit' | 'base'",
        default: 'inherit',
        about: 'Follow the surrounding text, or use the base text size.',
      },
    },
  },

  // Forms
  Field: {
    group: 'Forms',
    about:
      'Label, hint, counter and error around one control. It connects them for screen readers, so put every form control in a Field.',
    props: {
      label: { type: 'string', required: true, about: 'Visible label of the control.' },
      children: { type: 'ReactElement', required: true, about: 'One Input, Textarea or Select.' },
      hint: { type: 'ReactNode', about: 'Help text under the control.' },
      error: { type: 'string', about: 'Error text. Also marks the control as invalid.' },
      required: { type: 'boolean', about: 'Adds “(required)” to the label.' },
      counter: { type: 'string', about: 'Text on the right of the label, such as 12 / 500.' },
      className,
    },
  },
  Input: {
    group: 'Forms',
    about: 'One line of text, a phone number, an e-mail, a password or a number.',
    passesTo: 'input',
    props: {
      type: { type: 'string', default: 'text', about: 'The HTML input type.' },
      disabled: { type: 'boolean', about: 'Cannot be used now.' },
      readOnly: { type: 'boolean', about: 'Can be read and copied, not changed.' },
    },
  },
  Textarea: {
    group: 'Forms',
    about: 'Longer text, such as a note or a promise. It can be dragged taller.',
    passesTo: 'textarea',
    props: {
      size: {
        type: "'default' | 'compact'",
        default: 'default',
        about: 'Compact is for a form that has to fit a small laptop window.',
      },
      disabled: { type: 'boolean', about: 'Cannot be used now.' },
      maxLength: { type: 'number', about: 'Longest text it accepts.' },
    },
  },
  Select: {
    group: 'Forms',
    about: 'Picks one option from a list. A long list scrolls inside the window.',
    props: {
      options: {
        type: 'SelectOption[]',
        required: true,
        about: 'Each has a value, a label and an optional disabled flag.',
      },
      value: { type: 'string', about: 'The selected value.' },
      onValueChange: { type: '(value: string) => void', about: 'Called with the picked value.' },
      placeholder: { type: 'string', default: 'Choose', about: 'Text when nothing is selected.' },
      disabled: { type: 'boolean', about: 'Cannot be used now.' },
      emptyMessage: {
        type: 'ReactNode',
        default: 'Nothing to choose.',
        about: 'Text in the open list when there are no options.',
      },
      defaultOpen: { type: 'boolean', about: 'Open on the first render.' },
      reserveSpace: {
        type: 'boolean',
        about: 'Makes room under the open list, so it does not cover the buttons of a dialog.',
      },
      id: { type: 'string', about: 'Set by Field.' },
      'aria-invalid': { type: 'boolean', about: 'Set by Field.' },
      'aria-describedby': { type: 'string', about: 'Set by Field.' },
      'aria-required': { type: 'boolean', about: 'Set by Field.' },
      className,
    },
  },

  // Data display
  Table: {
    group: 'Data display',
    about: 'A plain table with the row and header look of the app. Build it from the parts below.',
    passesTo: 'table',
    props: {},
  },
  TableHeader: { partOf: 'Table', about: 'Holds the header row.', passesTo: 'thead', props: {} },
  TableBody: {
    partOf: 'Table',
    about: 'Holds the rows and draws the lines between them.',
    passesTo: 'tbody',
    props: {},
  },
  TableRow: {
    partOf: 'Table',
    about: 'One row, with hover, focus and selected (aria-selected) backgrounds.',
    passesTo: 'tr',
    props: {},
  },
  TableHead: { partOf: 'Table', about: 'One header cell.', passesTo: 'th', props: {} },
  TableCell: { partOf: 'Table', about: 'One cell.', passesTo: 'td', props: {} },
  Badge: {
    group: 'Data display',
    about: 'A short label for a type or a status. Call types always come with their icon.',
    passesTo: 'span',
    props: {
      variant: {
        type: "'neutral' | 'accent' | 'answered' | 'missed' | 'voicemail' | 'demo'",
        default: 'neutral',
        about: 'The meaning, which sets the colour.',
      },
      icon: { type: 'IconName', about: 'Icon before the text.' },
    },
  },
  Avatar: {
    group: 'Data display',
    about: 'Initials of an operator. Decorative, so always show the name next to it.',
    props: {
      name: { type: 'string', required: true, about: 'Full name the initials come from.' },
      size: { type: '24 | 28', default: '24', about: 'Diameter in pixels.' },
      className,
    },
  },
  Icon: {
    group: 'Data display',
    about: 'The icons of the app, named by meaning and not by shape.',
    passesTo: 'svg',
    props: {
      name: { type: 'IconName', required: true, about: 'One of the names shown here.' },
      size: { type: 'number', default: '16', about: 'Width and height in pixels.' },
      label: {
        type: 'string',
        about: 'Text for screen readers. Leave it out when the icon is decorative.',
      },
    },
  },

  // Feedback
  Alert: {
    group: 'Feedback',
    about:
      'A message in the page. Errors use ink, an icon and a heavy border, because red is only for long waits.',
    props: {
      variant: {
        type: "'error' | 'info'",
        default: 'error',
        about: 'An error is announced at once.',
      },
      title: { type: 'string', about: 'What happened.' },
      children: { type: 'ReactNode', about: 'Detail, or what to do next.' },
      action: { type: 'ReactNode', about: 'A small button on the right.' },
      className,
    },
  },
  Toaster: {
    group: 'Feedback',
    about:
      'The place where toasts appear. Render it once per app, then call toast.success, toast.info or toast.error for a result that needs no answer.',
    props: {},
  },
  Spinner: {
    group: 'Feedback',
    about: 'Something is in progress. Button shows it by itself when loading.',
    props: {
      size: { type: 'number', default: '16', about: 'Width and height in pixels.' },
      className,
    },
  },
  Skeleton: {
    group: 'Feedback',
    about: 'A grey placeholder while content loads. Set its size with className.',
    passesTo: 'div',
    props: {},
  },

  // Overlays
  Dialog: {
    group: 'Overlays',
    about:
      'A window over the page for one short task. It keeps the focus inside, and Escape closes it. The case dialogs are built on it.',
    props: {
      children: { type: 'ReactNode', about: 'A DialogTrigger and a DialogContent.' },
      open: { type: 'boolean', about: 'Set it to control the dialog yourself.' },
      defaultOpen: { type: 'boolean', about: 'Open on the first render.' },
      onOpenChange: { type: '(open: boolean) => void', about: 'Called when it opens or closes.' },
      modal: { type: 'boolean', default: 'true', about: 'Block the page behind it.' },
    },
  },
  DialogTrigger: {
    partOf: 'Dialog',
    about: 'The button that opens the dialog. Gets the focus back when it closes.',
    passesTo: 'button',
    props: { asChild: { type: 'boolean', about: 'Use the child, such as a Button, as trigger.' } },
  },
  DialogContent: {
    partOf: 'Dialog',
    about: 'The panel with a title, a close button and the content.',
    props: {
      title: { type: 'string', required: true, about: 'Heading and accessible name.' },
      description: { type: 'ReactNode', about: 'One line under the title.' },
      children,
      inline: { type: 'boolean', about: 'Render in place without an overlay. Showcase only.' },
      returnFocusTo: {
        type: 'HTMLElement | null',
        about: 'Element to focus after closing, when there is no DialogTrigger.',
      },
      className,
    },
  },
  DialogFooter: {
    partOf: 'Dialog',
    about: 'The row of buttons at the bottom, main action last.',
    props: { children },
  },
  DialogClose: {
    partOf: 'Dialog',
    about: 'A button that closes the dialog.',
    passesTo: 'button',
    props: { asChild: { type: 'boolean', about: 'Use the child, such as a Button, as button.' } },
  },
  Tooltip: {
    group: 'Overlays',
    about:
      'Extra text on hover or focus, for example a shortened voicemail message in full. Never the only place for something important.',
    props: {
      content: { type: 'ReactNode', required: true, about: 'Text in the bubble.' },
      children: { type: 'ReactNode', required: true, about: 'One element that can get the focus.' },
      defaultOpen: { type: 'boolean', about: 'Open on the first render.' },
      className,
    },
  },
  TooltipProvider: {
    partOf: 'Tooltip',
    about: 'Shares the delay between tooltips. Render it once around the app.',
    props: { children },
  },

  // Layout
  Stack: {
    group: 'Layout',
    about: 'Puts items under each other with an even gap.',
    passesTo: 'div',
    props: {
      gap: { type: '1 | 2 | 3 | 4 | 6 | 8', default: '4', about: 'Space in steps of 4 px.' },
      as: { type: 'ElementType', default: 'div', about: 'The HTML element to render.' },
    },
  },
  Cluster: {
    group: 'Layout',
    about: 'Puts items next to each other and wraps them when there is no room.',
    passesTo: 'div',
    props: {
      gap: { type: '1 | 2 | 3 | 4 | 6 | 8', default: '3', about: 'Space in steps of 4 px.' },
      align: {
        type: "'start' | 'center' | 'end' | 'baseline'",
        default: 'center',
        about: 'Vertical position of the items.',
      },
      justify: {
        type: "'start' | 'between' | 'end'",
        default: 'start',
        about: 'Horizontal position of the items.',
      },
    },
  },
  PageShell: {
    group: 'Layout',
    about:
      'The content column of a page: 1200 px at most, with the page padding. Layouts inside follow its width, not the width of the window. Three components change their layout at 1200 px: CaseRow, CallLogVsReality and AuthCard.',
    props: { children, className },
  },
  SectionHeading: {
    group: 'Layout',
    about: 'Heading of a block, with an optional count and a remark on the right.',
    props: {
      title: { type: 'string', required: true, about: 'Text of the heading.' },
      count: { type: 'number', about: 'How many items the block has.' },
      aside: { type: 'ReactNode', about: 'Quiet text on the right, such as the sort order.' },
      as: { type: "'h2' | 'h3'", default: 'h2', about: 'Heading level.' },
    },
  },
  EmptyState: {
    group: 'Layout',
    about: 'Says that there is nothing to show, and what happens next.',
    props: {
      title: { type: 'string', required: true, about: 'What is empty.' },
      description: { type: 'string', about: 'When something will appear.' },
      action: { type: 'ReactNode', about: 'A link or button to go on.' },
      card: { type: 'boolean', about: 'Draws its own border, when no table is around it.' },
    },
  },
  AuthCard: {
    group: 'Layout',
    about: 'The card of the sign-in and sign-up pages.',
    props: {
      title: { type: 'string', required: true, about: 'Page heading.' },
      description: { type: 'string', about: 'One line under the heading.' },
      children: { type: 'ReactNode', required: true, about: 'The form.' },
      footer: { type: 'ReactNode', about: 'Link to the other page.' },
    },
  },

  // Page chrome
  AppHeader: {
    group: 'Page chrome',
    about: 'The dark bar at the top of both apps.',
    props: {
      variant: {
        type: "'operator' | 'demo'",
        default: 'operator',
        about: 'Demo is for the control center.',
      },
      nav: {
        type: '{ label, href, current? }[]',
        about: 'Main navigation. Mark the page the operator is on with current.',
      },
      operatorName: { type: 'string', about: 'Name of the signed-in operator.' },
      onSignOut: { type: '() => void', about: 'Shows the Sign out button.' },
    },
  },
  PageHeader: {
    group: 'Page chrome',
    about: 'Title of a page, with an optional way back.',
    props: {
      title: { type: 'string', required: true, about: 'Page heading.' },
      meta: { type: 'ReactNode', about: 'Quiet text after the title, such as a phone number.' },
      badge: { type: 'ReactNode', about: 'A Badge next to the title.' },
      backHref: { type: 'string', about: 'Shows a link back above the title.' },
      backLabel: { type: 'string', default: 'Work list', about: 'Text of the link back.' },
    },
  },
  DemoBand: {
    group: 'Page chrome',
    about: 'Hatched tape along the top of the control center, so nobody takes it for the real app.',
    props: { children },
  },
  DemoPanel: {
    group: 'Page chrome',
    about: 'The main panel of the control center, with a hatched left edge.',
    props: { children, className },
  },

  // Waiting cases
  WaitTime: {
    group: 'Waiting cases',
    about:
      'How long a customer has been waiting. Colour and bars change at 30 minutes and at 2 hours. The only place with amber and red.',
    props: {
      since: { type: 'string', required: true, about: 'ISO time the wait started.' },
      size: {
        type: "'row' | 'box'",
        default: 'row',
        about: 'A cell of the work list, or the large number of the case box.',
      },
      now,
      live,
      className,
    },
  },
  OwnerBadge: {
    group: 'Waiting cases',
    about: 'Who takes care of a case: nobody, you or a colleague.',
    props: {
      owner: { type: 'OperatorRef | null', required: true, about: 'Null when nobody owns it.' },
      viewerId,
      size: { type: "'sm' | 'md'", default: 'md', about: 'Size of the badge.' },
      className,
    },
  },
  CallLogVsReality: {
    group: 'Waiting cases',
    about:
      'Compares what the call log says with how many customers still wait. Shows why a missed call is not solved by a later call.',
    props: {
      answeredCalls: { type: 'number', required: true, about: 'Answered calls.' },
      missedCalls: { type: 'number', required: true, about: 'Missed calls and voicemails.' },
      resolvedMissedCalls: {
        type: 'number',
        required: true,
        about: 'Missed calls that the call log counts as resolved.',
      },
      waitingCustomers: { type: 'number', required: true, about: 'Customers still waiting.' },
      unownedCustomers: { type: 'number', required: true, about: 'Of those, nobody owns.' },
      loading: { type: 'boolean', about: 'Shows placeholders.' },
      error: { type: 'string', about: 'Shows an error instead of the numbers.' },
      onRetry,
      className,
    },
  },
  CaseRow: {
    group: 'Waiting cases',
    about:
      'One waiting customer in the work list: wait, customer, newest message, calls and owner. The whole row opens the customer.',
    props: {
      customer: { type: 'CustomerRef', required: true, about: 'Name and phone number.' },
      waitingSince: { type: 'string', required: true, about: 'ISO time the wait started.' },
      callCount: { type: 'number', required: true, about: 'Calls in the case.' },
      latestPromise: {
        type: 'CasePromise | null',
        required: true,
        about: 'Newest promise. Shown instead of a voicemail.',
      },
      latestVoicemail: { type: '{ text, at } | null', about: 'Newest voicemail message.' },
      openReason: {
        type: "'missed' | 'voicemail' | 'promise'",
        required: true,
        about: 'Why the case is open. Shown when there is no message.',
      },
      owner: { type: 'OperatorRef | null', required: true, about: 'Null when nobody owns it.' },
      viewerId,
      allowedActions: {
        type: 'AllowedActions',
        required: true,
        about: 'Flags from the API. Only take is used here.',
      },
      href: { type: 'string', about: 'Link to the customer.' },
      onOpen: { type: '() => void', about: 'Opens the customer when there is no href.' },
      onTake: { type: '() => void', about: 'Called by the Take button.' },
      taking: { type: 'boolean', about: 'Take is being saved.' },
      now,
      live,
    },
  },
  CaseTable: {
    partOf: 'CaseRow',
    about: 'The bordered table around the rows of one block. Keeps the columns in line.',
    props: {
      label: { type: 'string', required: true, about: 'Name of the table for screen readers.' },
      children: { type: 'ReactNode', required: true, about: 'CaseRow items.' },
      className,
    },
  },
  CaseBox: {
    group: 'Waiting cases',
    about:
      'The case at the top of a customer page: wait, owner, promise and actions. With no open case it shows how the last one ended. It shows only the actions that the API allows.',
    props: {
      state: {
        type: "'open' | 'none'",
        required: true,
        about: 'Whether the customer has an open case. Decides which props below apply.',
      },
      customer: { type: 'CustomerRef', required: true, about: 'Name and phone number.' },
      owner: { type: 'OperatorRef | null', required: true, about: 'Open case: who owns it.' },
      viewerId: { ...viewerId, about: 'Open case: id of the signed-in operator.' },
      waitingSince: {
        type: 'string',
        required: true,
        about: 'Open case: ISO time the wait started.',
      },
      latestPromise: {
        type: 'CasePromise | null',
        required: true,
        about: 'Open case: newest promise.',
      },
      allowedActions: {
        type: 'AllowedActions',
        required: true,
        about: 'Open case: flags from the API. Each one shows a button.',
      },
      lastClosed: {
        type: '{ closedAt, closedBy, outcome } | null',
        required: true,
        about: 'No open case: how the last one ended.',
      },
      canLogPromise: {
        type: 'boolean',
        required: true,
        about: 'No open case: shows Log a promise.',
      },
      canReopen: { type: 'boolean', required: true, about: 'No open case: shows Reopen.' },
      onTake: { type: '() => void', about: 'Called by Take ownership.' },
      onHandOver: { type: '() => void', about: 'Called by Hand over.' },
      onClose: { type: '() => void', about: 'Called by Close case.' },
      onAddNote: { type: '() => void', about: 'Called by Add note.' },
      onLogPromise: { type: '() => void', about: 'Called by Log a promise.' },
      onCallBack: { type: '() => void', about: 'Called by Call back.' },
      onReopen: { type: '() => void', about: 'Called by Reopen.' },
      busy: { type: 'keyof AllowedActions', about: 'The action that is being saved.' },
      loading: { type: 'boolean', about: 'Shows placeholders.' },
      now,
      live,
      className,
    },
  },

  // Customers and timeline
  CustomerTable: {
    group: 'Customers and timeline',
    about: 'All customers with their last call and whether a case is open.',
    props: {
      customers: {
        type: '(CustomerRef & { lastCallAt, hasOpenCase })[]',
        required: true,
        about: 'The rows, in the order of the API.',
      },
      label: { type: 'string', required: true, about: 'Name of the table for screen readers.' },
      hrefFor: {
        type: '(customer: CustomerRef) => string',
        required: true,
        about: 'Link to the page of a customer.',
      },
      loading: { type: 'boolean', about: 'Shows placeholder rows.' },
    },
  },
  TimelineItem: {
    group: 'Customers and timeline',
    about: 'One call or one case event with its time. Put it in a list, or use TimelineList.',
    props: {
      item: { type: 'TimelineItemView', required: true, about: 'The call or event.' },
      muted: { type: 'boolean', about: 'Grey background, for items before the open case.' },
      now: { ...now, about: 'ISO time that decides what counts as today.' },
    },
  },
  TimelineList: {
    group: 'Customers and timeline',
    about: 'The history of a customer, newest first. A line separates the open case from earlier.',
    props: {
      items: { type: 'TimelineItemView[]', required: true, about: 'Calls and events.' },
      loading: { type: 'boolean', about: 'Shows placeholders.' },
      error: { type: 'string', about: 'Shows an error instead of the items.' },
      onRetry,
      now: { ...now, about: 'ISO time that decides what counts as today.' },
      className,
    },
  },

  // Case dialogs
  CloseCaseDialog: {
    group: 'Case dialogs',
    about: 'Closes a case. The outcome text is optional.',
    props: {
      ...dialogShell,
      maxLength,
      onConfirm: {
        type: '(outcome?: string) => void',
        required: true,
        about: 'Called with the outcome, when there is one.',
      },
    },
  },
  HandoverDialog: {
    group: 'Case dialogs',
    about: 'Gives a case to a colleague.',
    props: {
      ...dialogShell,
      operators: {
        type: 'OperatorRef[]',
        required: true,
        about: 'All operators. The owner and the viewer are greyed out.',
      },
      ownerId: { type: 'string | null', required: true, about: 'Id of the current owner.' },
      viewerId,
      initialOperatorId: { type: 'string', about: 'Colleague selected at the start.' },
      onConfirm: {
        type: '(operatorId: string) => void',
        required: true,
        about: 'Called with the id of the colleague.',
      },
    },
  },
  PromiseDialog: {
    group: 'Case dialogs',
    about: 'Writes down what the operator promised to the customer.',
    props: {
      ...dialogShell,
      opensCase: { type: 'boolean', about: 'Says that saving opens a new case.' },
      maxLength,
      onConfirm: {
        type: '(text: string) => void',
        required: true,
        about: 'Called with the promise.',
      },
    },
  },
  NoteDialog: {
    group: 'Case dialogs',
    about: 'Adds a note to a case.',
    props: {
      ...dialogShell,
      maxLength,
      onConfirm: { type: '(text: string) => void', required: true, about: 'Called with the note.' },
    },
  },
  CallBackDialog: {
    group: 'Case dialogs',
    about: 'Records a simulated call back: did the customer answer, and what was said.',
    props: {
      ...dialogShell,
      phoneNumber: { type: 'string', required: true, about: 'The number being called.' },
      maxLength,
      initialResult: {
        type: "'answered' | 'no_answer'",
        about: 'The button that shows the spinner. Showcase only.',
      },
      onConfirm: {
        type: '(result, note?) => void',
        required: true,
        about: 'Called with the result and the note.',
      },
    },
  },

  // Providers
  TimeProvider: {
    group: 'Providers',
    about:
      'Sets the clock, language and time zone of every time below it. The server and the browser then show the same text on the first render.',
    props: {
      children,
      now: { type: 'string', about: 'ISO time of the first render.' },
      locale: { type: 'string', default: 'en-GB', about: 'Language of dates.' },
      timeZone: { type: 'string', default: 'Europe/Prague', about: 'Time zone of dates.' },
    },
  },
  LinkProvider: {
    group: 'Providers',
    about:
      'Tells the components which link to render, such as the Next.js Link. Without it they render a plain link.',
    props: {
      children,
      component: { type: 'LinkComponent', required: true, about: 'The router link of the app.' },
    },
  },
  AppLink: {
    partOf: 'LinkProvider',
    about: 'An unstyled link that renders the component from LinkProvider. Screens use TextLink.',
    passesTo: 'a',
    props: { href: { type: 'string', required: true, about: 'Where it goes.' } },
  },
};

type AnyDoc = {
  about: string;
  passesTo?: string;
  group?: GroupName;
  partOf?: ComponentName;
  props: Record<string, PropDoc<boolean>>;
};
export const docOf = (name: ComponentName) => docs[name] as AnyDoc;
export const componentNames = Object.keys(docs) as ComponentName[];
/** The components with a block of their own, in page order. */
export const mainComponents = componentNames.filter((name) => !docOf(name).partOf);
export const partsOf = (name: ComponentName) =>
  componentNames.filter((part) => docOf(part).partOf === name);
export const componentId = (name: ComponentName) => `component-${name}`;
