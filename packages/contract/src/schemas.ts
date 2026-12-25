import type { ZodType } from 'zod';
import { MAX_CALL_DURATION_SECONDS, MAX_SEARCH_LENGTH, TEXT_LIMITS } from './limits';
import { z } from './zod';

/** Every named schema with its OpenAPI example. The example must parse with the schema itself (AC20). */
export const schemaExamples: Array<{ name: string; schema: ZodType; example: unknown }> = [];

function named<T extends ZodType>(name: string, schema: T, example: z.input<T>): T {
  schemaExamples.push({ name, schema, example });
  return (schema as T & { openapi: (n: string, m: { example: unknown }) => T }).openapi(name, {
    example,
  });
}

const iso = () => z.iso.datetime();
const trimmed = (max: number) => z.string().trim().min(1).max(max);

// ---- shared building blocks -------------------------------------------------

export const OperatorRefExample = { id: 'op_eva', name: 'Eva Nováková' };
export const OperatorRefSchema = named(
  'OperatorRef',
  z.object({ id: z.string(), name: z.string() }),
  OperatorRefExample,
);
export type OperatorRef = z.infer<typeof OperatorRefSchema>;

export const CustomerRefExample = {
  id: 'cus_anna',
  phoneNumber: '+48601234567',
  name: 'Anna Kowalska' as string | null,
};
export const CustomerRefSchema = named(
  'CustomerRef',
  z.object({ id: z.string(), phoneNumber: z.string(), name: z.string().nullable() }),
  CustomerRefExample,
);
export type CustomerRef = z.infer<typeof CustomerRefSchema>;

export const CasePromiseExample = {
  text: 'Check whether the fabric sample is in stock, by tomorrow',
  operator: { id: 'op_tomas', name: 'Tomáš Svoboda' },
  createdAt: '2026-12-21T09:30:00.000Z',
};
export const CasePromiseSchema = named(
  'CasePromise',
  z.object({ text: z.string(), operator: OperatorRefSchema, createdAt: iso() }),
  CasePromiseExample,
);
export type CasePromise = z.infer<typeof CasePromiseSchema>;

export const AllowedActionsExample = {
  take: false,
  handOver: true,
  close: true,
  addNote: true,
  logPromise: true,
  reopen: false,
  callBack: false,
};
export const AllowedActionsSchema = named(
  'AllowedActions',
  z.object({
    take: z.boolean(),
    handOver: z.boolean(),
    close: z.boolean(),
    addNote: z.boolean(),
    logPromise: z.boolean(),
    reopen: z.boolean(),
    callBack: z.boolean(),
  }),
  AllowedActionsExample,
);
export type AllowedActions = z.infer<typeof AllowedActionsSchema>;

const caseOpenReason = z.enum(['missed', 'voicemail', 'promise']);

export const CaseDetailExample = {
  id: 'case_anna',
  customerId: 'cus_anna',
  status: 'open' as const,
  openReason: 'missed' as const,
  openedAt: '2026-12-21T07:15:00.000Z',
  owner: null as OperatorRef | null,
  closedAt: null as string | null,
  closedBy: null as OperatorRef | null,
  outcome: null as string | null,
  callCount: 3,
  latestPromise: null as CasePromise | null,
  allowedActions: { ...AllowedActionsExample, take: true, handOver: false },
};
export const CaseDetailSchema = named(
  'CaseDetail',
  z.object({
    id: z.string(),
    customerId: z.string(),
    status: z.enum(['open', 'closed']),
    openReason: caseOpenReason,
    openedAt: iso(),
    owner: OperatorRefSchema.nullable(),
    closedAt: iso().nullable(),
    closedBy: OperatorRefSchema.nullable(),
    outcome: z.string().nullable(),
    callCount: z.number().int().min(0),
    latestPromise: CasePromiseSchema.nullable(),
    allowedActions: AllowedActionsSchema,
  }),
  CaseDetailExample,
);
export type CaseDetail = z.infer<typeof CaseDetailSchema>;

const callDirection = z.enum(['incoming', 'outgoing']);
/** `no_answer` is for outgoing calls only. */
const callType = z.enum(['answered', 'missed', 'voicemail', 'no_answer']);

export const CallExample = {
  id: 'call_1',
  customerId: 'cus_anna',
  direction: 'incoming' as const,
  type: 'missed' as const,
  startedAt: '2026-12-21T07:15:00.000Z',
  durationSeconds: null as number | null,
  operator: null as OperatorRef | null,
  note: null as string | null,
  caseId: 'case_anna' as string | null,
};
export const CallSchema = named(
  'Call',
  z.object({
    id: z.string(),
    customerId: z.string(),
    direction: callDirection,
    type: callType,
    startedAt: iso(),
    durationSeconds: z.number().int().min(0).nullable(),
    operator: OperatorRefSchema.nullable(),
    note: z.string().nullable(),
    caseId: z.string().nullable(),
  }),
  CallExample,
);
export type Call = z.infer<typeof CallSchema>;

// ---- requests ---------------------------------------------------------------

const MissedCallRequestSchema = named(
  'MissedCallRequest',
  z.strictObject({
    type: z.literal('missed'),
    from: z.string().min(1),
    startedAt: iso().optional(),
  }),
  { type: 'missed' as const, from: '+48 601 234 567' },
);

const VoicemailRequestSchema = named(
  'VoicemailRequest',
  z.strictObject({
    type: z.literal('voicemail'),
    from: z.string().min(1),
    /** The caller's message. */
    note: trimmed(TEXT_LIMITS.callNote).optional(),
    startedAt: iso().optional(),
  }),
  {
    type: 'voicemail' as const,
    from: '+48 601 234 567',
    note: 'Has my order been shipped?',
  },
);

const AnsweredCallRequestSchema = named(
  'AnsweredCallRequest',
  z.strictObject({
    type: z.literal('answered'),
    from: z.string().min(1),
    /** Left out when nobody knows who picked up. */
    operatorId: z.string().min(1).optional(),
    durationSeconds: z.number().int().min(0).max(MAX_CALL_DURATION_SECONDS),
    note: trimmed(TEXT_LIMITS.callNote).optional(),
    startedAt: iso().optional(),
  }),
  {
    type: 'answered' as const,
    from: '+48 601 234 567',
    operatorId: 'op_eva',
    durationSeconds: 120,
    note: 'Delivery date confirmed',
  },
);

export const RecordCallRequestSchema = named(
  'RecordCallRequest',
  z.discriminatedUnion('type', [
    MissedCallRequestSchema,
    VoicemailRequestSchema,
    AnsweredCallRequestSchema,
  ]),
  { type: 'missed' as const, from: '+48 601 234 567' },
);
export type RecordCallRequest = z.infer<typeof RecordCallRequestSchema>;

export const TextRequestExample = { text: 'Call back before noon' };
export const PromiseRequestSchema = named(
  'PromiseRequest',
  z.strictObject({ text: trimmed(TEXT_LIMITS.promise) }),
  TextRequestExample,
);
export type PromiseRequest = z.infer<typeof PromiseRequestSchema>;

export const NoteRequestSchema = named(
  'NoteRequest',
  z.strictObject({ text: trimmed(TEXT_LIMITS.note) }),
  { text: 'Customer prefers email.' },
);
export type NoteRequest = z.infer<typeof NoteRequestSchema>;

export const HandoverRequestSchema = named(
  'HandoverRequest',
  z.strictObject({ operatorId: z.string().min(1) }),
  { operatorId: 'op_tomas' },
);
export type HandoverRequest = z.infer<typeof HandoverRequestSchema>;

export const CloseRequestSchema = named(
  'CloseRequest',
  z.strictObject({ outcome: z.string().trim().max(TEXT_LIMITS.outcome).optional() }),
  { outcome: 'Sample shipped' },
);
export type CloseRequest = z.infer<typeof CloseRequestSchema>;

export const CallBackRequestSchema = named(
  'CallBackRequest',
  z.strictObject({
    result: z.enum(['answered', 'no_answer']),
    note: trimmed(TEXT_LIMITS.callNote).optional(),
  }),
  { result: 'no_answer' as const, note: 'Try again after lunch' },
);
export type CallBackRequest = z.infer<typeof CallBackRequestSchema>;

/** Body of take and reopen: none, empty or `{}`. */
export const EmptyRequestSchema = named('EmptyRequest', z.strictObject({}), {});

// ---- responses --------------------------------------------------------------

export const RecordCallResponseSchema = named(
  'RecordCallResponse',
  z.object({
    call: CallSchema,
    customer: CustomerRefSchema,
    caseEffect: z.enum(['opened', 'joined', 'none']),
    caseId: z.string().nullable(),
  }),
  {
    call: CallExample,
    customer: CustomerRefExample,
    caseEffect: 'opened' as const,
    caseId: 'case_anna' as string | null,
  },
);
export type RecordCallResponse = z.infer<typeof RecordCallResponseSchema>;

export const CaseResponseSchema = named('CaseResponse', z.object({ case: CaseDetailSchema }), {
  case: CaseDetailExample,
});
export type CaseResponse = z.infer<typeof CaseResponseSchema>;

export const LatestVoicemailExample = {
  text: 'Has my order been shipped?',
  at: '2026-12-21T07:15:00.000Z',
};
export const LatestVoicemailSchema = named(
  'LatestVoicemail',
  z.object({ text: z.string(), at: iso() }),
  LatestVoicemailExample,
);
export type LatestVoicemail = z.infer<typeof LatestVoicemailSchema>;

export const CaseListItemExample = {
  id: 'case_anna',
  customer: CustomerRefExample,
  waitingSince: '2026-12-21T07:15:00.000Z',
  callCount: 3,
  latestPromise: null as CasePromise | null,
  openReason: 'missed' as const,
  owner: null as OperatorRef | null,
  latestVoicemail: null as LatestVoicemail | null,
  allowedActions: CaseDetailExample.allowedActions,
};
export const CaseListItemSchema = named(
  'CaseListItem',
  z.object({
    id: z.string(),
    customer: CustomerRefSchema,
    waitingSince: iso(),
    callCount: z.number().int().min(0),
    latestPromise: CasePromiseSchema.nullable(),
    openReason: caseOpenReason,
    owner: OperatorRefSchema.nullable(),
    latestVoicemail: LatestVoicemailSchema.nullable(),
    allowedActions: AllowedActionsSchema,
  }),
  CaseListItemExample,
);
export type CaseListItem = z.infer<typeof CaseListItemSchema>;

export const CasesResponseSchema = named(
  'CasesResponse',
  z.object({ cases: z.array(CaseListItemSchema) }),
  { cases: [CaseListItemExample] },
);
export type CasesResponse = z.infer<typeof CasesResponseSchema>;

export const CasesQuerySchema = z.object({ owner: z.enum(['me', 'none', 'others']).optional() });

export const CustomerResponseSchema = named(
  'CustomerResponse',
  z.object({
    customer: CustomerRefSchema,
    openCase: CaseDetailSchema.nullable(),
    lastClosedCase: CaseDetailSchema.nullable(),
    canLogPromise: z.boolean(),
    canReopen: z.boolean(),
  }),
  {
    customer: CustomerRefExample,
    openCase: CaseDetailExample as CaseDetail | null,
    lastClosedCase: null as CaseDetail | null,
    canLogPromise: false,
    canReopen: false,
  },
);
export type CustomerResponse = z.infer<typeof CustomerResponseSchema>;

const TimelineCallItemExample = {
  kind: 'call' as const,
  id: 'call_1',
  at: '2026-12-21T07:15:00.000Z',
  caseId: 'case_anna' as string | null,
  section: 'open_case' as const,
  call: {
    direction: 'incoming' as const,
    type: 'missed' as const,
    durationSeconds: null,
    operator: null,
    note: null,
  },
};

const TimelineEventItemExample = {
  kind: 'event' as const,
  id: 'evt_1',
  at: '2026-12-21T07:15:00.000Z',
  caseId: 'case_anna',
  section: 'open_case' as const,
  event: {
    type: 'opened' as const,
    operator: null,
    targetOperator: null,
    callId: 'call_1' as string | null,
    text: null,
  },
};

const TimelineCallItemSchema = named(
  'TimelineCallItem',
  z.object({
    kind: z.literal('call'),
    id: z.string(),
    at: iso(),
    caseId: z.string().nullable(),
    section: z.enum(['open_case', 'earlier']),
    call: z.object({
      direction: callDirection,
      type: callType,
      durationSeconds: z.number().int().min(0).nullable(),
      operator: OperatorRefSchema.nullable(),
      note: z.string().nullable(),
    }),
  }),
  TimelineCallItemExample,
);

const TimelineEventItemSchema = named(
  'TimelineEventItem',
  z.object({
    kind: z.literal('event'),
    id: z.string(),
    at: iso(),
    caseId: z.string(),
    section: z.enum(['open_case', 'earlier']),
    event: z.object({
      type: z.enum([
        'opened',
        'call_joined',
        'taken',
        'promise',
        'note',
        'handed_over',
        'closed',
        'reopened',
      ]),
      operator: OperatorRefSchema.nullable(),
      targetOperator: OperatorRefSchema.nullable(),
      callId: z.string().nullable(),
      text: z.string().nullable(),
    }),
  }),
  TimelineEventItemExample,
);

export const TimelineItemSchema = named(
  'TimelineItem',
  z.discriminatedUnion('kind', [TimelineCallItemSchema, TimelineEventItemSchema]),
  TimelineEventItemExample,
);
export type TimelineItem = z.infer<typeof TimelineItemSchema>;

export const TimelineResponseSchema = named(
  'TimelineResponse',
  z.object({ openCaseId: z.string().nullable(), items: z.array(TimelineItemSchema) }),
  { openCaseId: 'case_anna' as string | null, items: [TimelineCallItemExample] },
);
export type TimelineResponse = z.infer<typeof TimelineResponseSchema>;

export const SummaryResponseSchema = named(
  'SummaryResponse',
  z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    timeZone: z.string(),
    callLog: z.object({
      answeredCalls: z.number().int().min(0),
      missedCalls: z.number().int().min(0),
      resolvedMissedCalls: z.number().int().min(0),
    }),
    reality: z.object({
      waitingCustomers: z.number().int().min(0),
      unownedCustomers: z.number().int().min(0),
    }),
  }),
  {
    date: '2026-12-21',
    timeZone: 'Europe/Prague',
    callLog: { answeredCalls: 3, missedCalls: 4, resolvedMissedCalls: 1 },
    reality: { waitingCustomers: 3, unownedCustomers: 1 },
  },
);
export type SummaryResponse = z.infer<typeof SummaryResponseSchema>;

export const OperatorsResponseSchema = named(
  'OperatorsResponse',
  z.object({ operators: z.array(OperatorRefSchema) }),
  { operators: [OperatorRefExample, { id: 'op_tomas', name: 'Tomáš Svoboda' }] },
);
export type OperatorsResponse = z.infer<typeof OperatorsResponseSchema>;

export const CustomerListItemExample = {
  id: 'cus_anna',
  phoneNumber: '+48601234567',
  name: 'Anna Kowalska' as string | null,
  lastCallAt: '2026-12-21T07:15:00.000Z' as string | null,
  hasOpenCase: true,
};
export const CustomerListItemSchema = named(
  'CustomerListItem',
  z.object({
    id: z.string(),
    phoneNumber: z.string(),
    name: z.string().nullable(),
    lastCallAt: iso().nullable(),
    hasOpenCase: z.boolean(),
  }),
  CustomerListItemExample,
);
export type CustomerListItem = z.infer<typeof CustomerListItemSchema>;

export const CustomersResponseSchema = named(
  'CustomersResponse',
  z.object({ customers: z.array(CustomerListItemSchema) }),
  { customers: [CustomerListItemExample] },
);
export type CustomersResponse = z.infer<typeof CustomersResponseSchema>;

export const CustomersQuerySchema = z.object({
  search: z.string().trim().max(MAX_SEARCH_LENGTH).optional(),
});

export const IdParamsSchema = z.object({ id: z.string().min(1) });
