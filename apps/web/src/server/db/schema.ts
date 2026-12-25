import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

// ---- Better Auth tables (operators), as its Drizzle schema generator produces them ----------

export const user = sqliteTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: integer('email_verified', { mode: 'boolean' }).default(false).notNull(),
  image: text('image'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
});

export const session = sqliteTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    token: text('token').notNull().unique(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
  },
  (t) => [index('session_user_id_idx').on(t.userId)],
);

export const account = sqliteTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: integer('access_token_expires_at', { mode: 'timestamp_ms' }),
    refreshTokenExpiresAt: integer('refresh_token_expires_at', { mode: 'timestamp_ms' }),
    scope: text('scope'),
    password: text('password'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [index('account_user_id_idx').on(t.userId)],
);

export const verification = sqliteTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [index('verification_identifier_idx').on(t.identifier)],
);

// ---- Our tables (plural, snake_case in SQL, camelCase in TypeScript) -------------------------

export const customers = sqliteTable('customers', {
  id: text('id').primaryKey(),
  phoneNumber: text('phone_number').notNull().unique(),
  name: text('name'),
  createdAt: integer('created_at').notNull(),
});

export const cases = sqliteTable(
  'cases',
  {
    id: text('id').primaryKey(),
    customerId: text('customer_id')
      .notNull()
      .references(() => customers.id),
    openReason: text('open_reason', { enum: ['missed', 'voicemail', 'promise'] }).notNull(),
    ownerId: text('owner_id').references(() => user.id),
    openedAt: integer('opened_at').notNull(),
    closedAt: integer('closed_at'),
    closedById: text('closed_by_id').references(() => user.id),
    outcome: text('outcome'),
  },
  (t) => [
    // One open case per customer, enforced by the database (R41 handles the race in code).
    uniqueIndex('cases_one_open_per_customer')
      .on(t.customerId)
      .where(sql`${t.closedAt} IS NULL`),
    index('cases_closed_at_idx').on(t.closedAt),
  ],
);

export const calls = sqliteTable(
  'calls',
  {
    id: text('id').primaryKey(),
    seq: integer('seq').notNull().unique(),
    customerId: text('customer_id')
      .notNull()
      .references(() => customers.id),
    direction: text('direction', { enum: ['incoming', 'outgoing'] })
      .notNull()
      .default('incoming'),
    type: text('type', { enum: ['answered', 'missed', 'voicemail', 'no_answer'] }).notNull(),
    startedAt: integer('started_at').notNull(),
    durationSeconds: integer('duration_seconds'),
    operatorId: text('operator_id').references(() => user.id),
    note: text('note'),
    caseId: text('case_id').references(() => cases.id),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [
    index('calls_customer_started_idx').on(t.customerId, t.startedAt),
    check(
      'calls_answered_fields',
      sql`(${t.direction} = 'incoming' AND ${t.type} = 'answered' AND ${t.durationSeconds} IS NOT NULL AND ${t.durationSeconds} >= 0)
        OR (${t.direction} = 'incoming' AND ${t.type} = 'missed' AND ${t.durationSeconds} IS NULL AND ${t.operatorId} IS NULL AND ${t.note} IS NULL)
        OR (${t.direction} = 'incoming' AND ${t.type} = 'voicemail' AND ${t.durationSeconds} IS NULL AND ${t.operatorId} IS NULL)
        OR (${t.direction} = 'outgoing' AND ${t.type} IN ('answered', 'no_answer') AND ${t.durationSeconds} IS NULL AND ${t.operatorId} IS NOT NULL)`,
    ),
  ],
);

export const caseEvents = sqliteTable(
  'case_events',
  {
    id: text('id').primaryKey(),
    seq: integer('seq').notNull().unique(),
    caseId: text('case_id')
      .notNull()
      .references(() => cases.id),
    type: text('type', {
      enum: [
        'opened',
        'call_joined',
        'taken',
        'promise',
        'note',
        'handed_over',
        'closed',
        'reopened',
      ],
    }).notNull(),
    operatorId: text('operator_id').references(() => user.id),
    targetOperatorId: text('target_operator_id').references(() => user.id),
    callId: text('call_id').references(() => calls.id),
    text: text('text'),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [index('case_events_case_created_idx').on(t.caseId, t.createdAt)],
);

/** One row. Feeds `seq` of calls and case events (R40). */
export const sequence = sqliteTable('sequence', {
  value: integer('value').notNull(),
});

export type Customer = typeof customers.$inferSelect;
export type CaseRow = typeof cases.$inferSelect;
export type CallRow = typeof calls.$inferSelect;
export type CaseEventRow = typeof caseEvents.$inferSelect;
