import type { CasePromise, CustomerRef, OperatorRef, TimelineItemView } from '../src';

/** Fixed clock for every state, so the showcase is the same on every run. */
export const NOW = '2026-12-20T10:00:00+01:00';
export const TIME_ZONE = 'Europe/Prague';

const at = (hhmm: string, date = '2026-12-20') => `${date}T${hhmm}:00+01:00`;

export const eva: OperatorRef = { id: 'u-eva', name: 'Eva Nováková' };
export const tomas: OperatorRef = { id: 'u-tomas', name: 'Tomáš Svoboda' };
export const marta: OperatorRef = { id: 'u-marta', name: 'Marta Horáková' };
export const operators = [eva, tomas];
/** Three operators, so a handover has someone to pick when the viewer and the owner are greyed out. */
export const threeOperators = [eva, tomas, marta];
export const viewerId = eva.id;

export const anna: CustomerRef = {
  id: 'c-anna',
  phoneNumber: '+48601234567',
  name: 'Anna Kowalska',
};
export const petr: CustomerRef = {
  id: 'c-petr',
  phoneNumber: '+420602345678',
  name: 'Petr Dvořák',
};
export const ola: CustomerRef = {
  id: 'c-ola',
  phoneNumber: '+48733444555',
  name: 'Ola Wiśniewska',
};
export const marek: CustomerRef = {
  id: 'c-marek',
  phoneNumber: '+48698111222',
  name: 'Marek Novák',
};
export const unnamed: CustomerRef = { id: 'c-x', phoneNumber: '+48512987654', name: null };

export const olaPromise: CasePromise = {
  text: 'Check whether the fabric sample is in stock, by tomorrow',
  operator: tomas,
  createdAt: at('09:49'),
};
export const longPromise: CasePromise = {
  text: 'Call the supplier about the oak veneer for the dining table, confirm the delivery window with the carrier, and write back to the customer with the new date and the final price including the changed legs',
  operator: eva,
  createdAt: at('09:20'),
};

export const waits = {
  m10: at('09:50'),
  m11: at('09:49'),
  m29: at('09:31'),
  m30: at('09:30'),
  m40: at('09:20'),
  m72: at('08:48'),
  m119: at('08:01'),
  m120: at('08:00'),
  m125: at('07:55'),
  m599: at('00:01', '2026-12-20'),
  h27: '2026-12-19T07:00:00+01:00',
  d4: '2026-12-16T10:00:00+01:00',
  under1: '2026-12-20T09:59:40+01:00',
  m2: at('09:58'),
  m59: at('09:01'),
  h47: new Date(Date.parse(NOW) - 47 * 3_600_000).toISOString(),
  d1000: new Date(Date.parse(NOW) - 1000 * 86_400_000).toISOString(),
};

export const summary = {
  answeredCalls: 3,
  missedCalls: 4,
  resolvedMissedCalls: 1,
  waitingCustomers: 3,
  unownedCustomers: 1,
};

/** Ola: answered call before the promise opened the case (R25: earlier), then opened and promise. */
export const olaTimeline: TimelineItemView[] = [
  {
    kind: 'event',
    id: 'e2',
    at: at('09:49'),
    section: 'open_case',
    event: { type: 'promise', operator: tomas, targetOperator: null, text: olaPromise.text },
  },
  {
    kind: 'event',
    id: 'e1',
    at: at('09:49'),
    section: 'open_case',
    event: { type: 'opened', operator: tomas, targetOperator: null, text: null },
  },
  {
    kind: 'call',
    id: 'k1',
    at: at('09:48'),
    section: 'earlier',
    call: {
      direction: 'incoming',
      type: 'answered',
      durationSeconds: 180,
      operator: tomas,
      note: null,
    },
  },
];

export const petrTimeline: TimelineItemView[] = [
  {
    kind: 'call',
    id: 'p3',
    at: at('09:40'),
    section: 'open_case',
    call: {
      direction: 'incoming',
      type: 'answered',
      durationSeconds: 18,
      operator: eva,
      note: 'call me in 15 min',
    },
  },
  {
    kind: 'event',
    id: 'p2',
    at: at('09:30'),
    section: 'open_case',
    event: { type: 'taken', operator: eva, targetOperator: null, text: null },
  },
  {
    kind: 'call',
    id: 'p1',
    at: at('09:20'),
    section: 'open_case',
    call: {
      direction: 'incoming',
      type: 'missed',
      durationSeconds: null,
      operator: null,
      note: null,
    },
  },
  {
    kind: 'event',
    id: 'p0',
    at: at('09:20'),
    section: 'open_case',
    event: { type: 'opened', operator: null, targetOperator: null, text: null },
  },
  {
    kind: 'call',
    id: 'p-1',
    at: '2026-12-03T11:02:00+01:00',
    section: 'earlier',
    call: {
      direction: 'incoming',
      type: 'answered',
      durationSeconds: 120,
      operator: tomas,
      note: 'delivery date confirmed',
    },
  },
];

/** One of every event type, for the TimelineItem states. */
export const allEvents: TimelineItemView[] = (
  [
    'opened',
    'call_joined',
    'taken',
    'promise',
    'note',
    'handed_over',
    'closed',
    'reopened',
  ] as const
).map((type, i) => ({
  kind: 'event' as const,
  id: `ev-${type}`,
  at: at(`09:${10 + i}`),
  section: 'open_case' as const,
  event: {
    type,
    operator: type === 'opened' || type === 'call_joined' ? null : eva,
    targetOperator: type === 'handed_over' ? tomas : null,
    text:
      type === 'promise'
        ? 'check whether the chairs fit under the table'
        : type === 'note'
          ? 'Customer prefers a call after 14:00'
          : type === 'closed'
            ? 'Delivery date confirmed by phone'
            : null,
  },
}));

export const longVoicemail = {
  text: 'Hello, this is about the order I placed last week. The parcel has not arrived and the tracking page has not changed since Tuesday. Can somebody call me back before Friday, please?',
  at: at('09:12'),
};

/** A message of the longest allowed length. */
export const maxVoicemail = {
  ...longVoicemail,
  text: `${longVoicemail.text} `.repeat(6).slice(0, 1000),
};

export const allCalls: TimelineItemView[] = [
  {
    kind: 'call',
    id: 'c-ans',
    at: at('09:40'),
    section: 'open_case',
    call: {
      direction: 'incoming',
      type: 'answered',
      durationSeconds: 18,
      operator: eva,
      note: 'call me in 15 min',
    },
  },
  {
    kind: 'call',
    id: 'c-mis',
    at: at('09:30'),
    section: 'open_case',
    call: {
      direction: 'incoming',
      type: 'missed',
      durationSeconds: null,
      operator: null,
      note: null,
    },
  },
  {
    kind: 'call',
    id: 'c-voi',
    at: at('09:12'),
    section: 'open_case',
    call: {
      direction: 'incoming',
      type: 'voicemail',
      durationSeconds: null,
      operator: null,
      note: null,
    },
  },
  {
    kind: 'call',
    id: 'c-voi-message',
    at: longVoicemail.at,
    section: 'open_case',
    call: {
      direction: 'incoming',
      type: 'voicemail',
      durationSeconds: null,
      operator: null,
      note: longVoicemail.text,
    },
  },
  {
    kind: 'call',
    id: 'c-any',
    at: at('09:08'),
    section: 'open_case',
    call: {
      direction: 'incoming',
      type: 'answered',
      durationSeconds: 95,
      operator: null,
      note: null,
    },
  },
  {
    kind: 'call',
    id: 'c-back',
    at: at('09:05'),
    section: 'open_case',
    call: {
      direction: 'outgoing',
      type: 'answered',
      durationSeconds: null,
      operator: eva,
      note: 'sent her the price',
    },
  },
  {
    kind: 'call',
    id: 'c-noans',
    at: at('09:01'),
    section: 'open_case',
    call: {
      direction: 'outgoing',
      type: 'no_answer',
      durationSeconds: null,
      operator: tomas,
      note: null,
    },
  },
];

export const noneAllowed = {
  take: false,
  handOver: false,
  close: false,
  addNote: false,
  logPromise: false,
  reopen: false,
  callBack: false,
};
export const unownedAllowed = {
  ...noneAllowed,
  take: true,
  close: true,
  addNote: true,
  logPromise: true,
  callBack: true,
};
export const ownedAllowed = {
  ...noneAllowed,
  handOver: true,
  close: true,
  addNote: true,
  logPromise: true,
  callBack: true,
};

/** Petr's case, closed on 19 Dec at 15:10 by Tomáš: no open case, every item is earlier. */
const d19 = (hhmm: string) => `2026-12-19T${hhmm}:00+01:00`;
export const petrClosedTimeline: TimelineItemView[] = [
  {
    kind: 'event',
    id: 'pc5',
    at: d19('15:10'),
    section: 'earlier',
    event: {
      type: 'closed',
      operator: tomas,
      targetOperator: null,
      text: 'Delivery date confirmed by phone',
    },
  },
  {
    kind: 'call',
    id: 'pc4',
    at: d19('15:00'),
    section: 'earlier',
    call: {
      direction: 'incoming',
      type: 'answered',
      durationSeconds: 120,
      operator: tomas,
      note: 'delivery date confirmed',
    },
  },
  {
    kind: 'event',
    id: 'pc3',
    at: d19('14:50'),
    section: 'earlier',
    event: { type: 'taken', operator: tomas, targetOperator: null, text: null },
  },
  {
    kind: 'call',
    id: 'pc2',
    at: d19('14:40'),
    section: 'earlier',
    call: {
      direction: 'incoming',
      type: 'missed',
      durationSeconds: null,
      operator: null,
      note: null,
    },
  },
  {
    kind: 'event',
    id: 'pc1',
    at: d19('14:40'),
    section: 'earlier',
    event: { type: 'opened', operator: null, targetOperator: null, text: null },
  },
];

const longText =
  'Customer wants the oak table in a darker stain, the legs 4 cm shorter, and delivery to a fourth-floor flat without a lift, so two carriers are needed. She will confirm the date after she has asked the building manager.';
/** A long note and a long call note: they wrap at 68 characters instead of running across the row. */
export const longTexts: TimelineItemView[] = [
  {
    kind: 'event',
    id: 'long-note',
    at: at('09:20'),
    section: 'open_case',
    event: { type: 'note', operator: eva, targetOperator: null, text: longText },
  },
  {
    kind: 'call',
    id: 'long-call',
    at: at('09:10'),
    section: 'open_case',
    call: {
      direction: 'incoming',
      type: 'answered',
      durationSeconds: 240,
      operator: tomas,
      note: longText,
    },
  },
];

/** Most recent call first, as the API orders them: with and without an open case, name and call. */
export const customerList = [
  { ...ola, lastCallAt: at('09:49'), hasOpenCase: true },
  { ...unnamed, lastCallAt: at('09:12'), hasOpenCase: true },
  { ...marek, lastCallAt: at('15:05', '2026-12-18'), hasOpenCase: false },
  { ...petr, lastCallAt: null, hasOpenCase: false },
];

/** The header navigation, with the page the operator is on. None on a customer timeline. */
export const headerNav = (current?: 'worklist' | 'customers') => [
  { label: 'Work list', href: '#appheader--navigation', current: current === 'worklist' },
  { label: 'Customers', href: '#appheader--variants', current: current === 'customers' },
];

/** A link with nothing to break at, as a customer or an operator would paste it. */
export const unbrokenUrl = `https://shop.example/orders/${'a1b2c3d4'.repeat(24)}`;
/** Typed on two lines: the break stays, and the link wraps. */
export const unbrokenText = `See the photo:\n${unbrokenUrl}`;
export const unbrokenPromise: CasePromise = { ...olaPromise, text: unbrokenText };
/** The link in a voicemail message, a note on a call and a note event. */
export const unbrokenTimeline: TimelineItemView[] = [
  {
    kind: 'call',
    id: 'u-voicemail',
    at: at('09:20'),
    section: 'open_case',
    call: {
      direction: 'incoming',
      type: 'voicemail',
      durationSeconds: null,
      operator: null,
      note: unbrokenText,
    },
  },
  {
    kind: 'call',
    id: 'u-answered',
    at: at('09:15'),
    section: 'open_case',
    call: {
      direction: 'incoming',
      type: 'answered',
      durationSeconds: 240,
      operator: tomas,
      note: unbrokenUrl,
    },
  },
  {
    kind: 'event',
    id: 'u-note',
    at: at('09:10'),
    section: 'open_case',
    event: { type: 'note', operator: eva, targetOperator: null, text: unbrokenText },
  },
];
