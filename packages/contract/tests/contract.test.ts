import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ErrorResponseExample,
  ErrorResponseSchema,
  HandoverRequestSchema,
  NoteRequestSchema,
  PromiseRequestSchema,
  CloseRequestSchema,
  RecordCallRequestSchema,
  CONTRACT_VERSION,
  TEXT_LIMITS,
  generateOpenApiDocument,
  schemaExamples,
  serializeOpenApiDocument,
} from '../src';

describe('AC20 · every schema example parses with the schema itself', () => {
  it('has examples to check', () => {
    expect(schemaExamples.length).toBeGreaterThan(20);
  });

  it.each(schemaExamples.map((s) => [s.name, s] as const))('%s', (_name, { schema, example }) => {
    expect(schema.safeParse(example).success).toBe(true);
  });

  it('ErrorResponse', () => {
    expect(ErrorResponseSchema.safeParse(ErrorResponseExample).success).toBe(true);
  });
});

describe('AC23 · text limits', () => {
  it('equals the contract values', () => {
    expect(TEXT_LIMITS).toEqual({ promise: 500, note: 2000, outcome: 1000, callNote: 1000 });
  });

  it('accepts the limit and rejects one character more', () => {
    const rejects = (schema: { safeParse: (v: unknown) => { success: boolean } }, v: unknown) =>
      expect(schema.safeParse(v).success).toBe(false);
    const accepts = (schema: { safeParse: (v: unknown) => { success: boolean } }, v: unknown) =>
      expect(schema.safeParse(v).success).toBe(true);

    accepts(PromiseRequestSchema, { text: 'x'.repeat(TEXT_LIMITS.promise) });
    rejects(PromiseRequestSchema, { text: 'x'.repeat(TEXT_LIMITS.promise + 1) });
    accepts(NoteRequestSchema, { text: 'x'.repeat(TEXT_LIMITS.note) });
    rejects(NoteRequestSchema, { text: 'x'.repeat(TEXT_LIMITS.note + 1) });
    accepts(CloseRequestSchema, { outcome: 'x'.repeat(TEXT_LIMITS.outcome) });
    rejects(CloseRequestSchema, { outcome: 'x'.repeat(TEXT_LIMITS.outcome + 1) });
    const answered = {
      type: 'answered',
      from: '+48601234567',
      operatorId: 'op',
      durationSeconds: 1,
    };
    accepts(RecordCallRequestSchema, { ...answered, note: 'x'.repeat(TEXT_LIMITS.callNote) });
    rejects(RecordCallRequestSchema, { ...answered, note: 'x'.repeat(TEXT_LIMITS.callNote + 1) });
  });

  it('trims before measuring and rejects empty texts', () => {
    expect(PromiseRequestSchema.parse({ text: '  hi  ' })).toEqual({ text: 'hi' });
    expect(PromiseRequestSchema.safeParse({ text: '   ' }).success).toBe(false);
    expect(HandoverRequestSchema.safeParse({ operatorId: '' }).success).toBe(false);
  });

  it('rejects extra fields on a call', () => {
    expect(
      RecordCallRequestSchema.safeParse({ type: 'missed', from: '+48601234567', extra: 1 }).success,
    ).toBe(false);
  });
});

describe('OpenAPI document', () => {
  it('takes its version from package.json', () => {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    expect(CONTRACT_VERSION).toBe(pkg.version);
    expect(generateOpenApiDocument().info.version).toBe(pkg.version);
  });

  it('is deterministic', () => {
    expect(serializeOpenApiDocument()).toBe(serializeOpenApiDocument());
  });

  it('lists 400 validation_error on every endpoint that takes a body', () => {
    const doc = generateOpenApiDocument();
    for (const item of Object.values(doc.paths ?? {})) {
      for (const op of Object.values(
        item as Record<string, { requestBody?: unknown; responses: object }>,
      )) {
        if (op.requestBody) expect(Object.keys(op.responses)).toContain('400');
      }
    }
  });

  it('has the 15 operations, no 501 and OpenAPI 3.1', () => {
    const doc = generateOpenApiDocument();
    expect(doc.openapi).toMatch(/^3\.1/);
    const operations = Object.values(doc.paths ?? {}).flatMap((p) => Object.values(p as object));
    expect(operations).toHaveLength(15);
    expect(JSON.stringify(doc)).not.toContain('"501"');
  });
});

describe('4.0 AC4 · a note on a call', () => {
  const call = (type: string, note: string) =>
    RecordCallRequestSchema.safeParse({ type, from: '+48601234567', note });

  it('is rejected on a missed call', () => {
    expect(call('missed', 'Where is my order?').success).toBe(false);
  });

  it('is accepted and trimmed on a voicemail', () => {
    expect(call('voicemail', '  Where is my order?  ').data).toMatchObject({
      note: 'Where is my order?',
    });
  });

  it('is rejected when it is only spaces or too long', () => {
    expect(call('voicemail', '   ').success).toBe(false);
    expect(call('voicemail', 'x'.repeat(TEXT_LIMITS.callNote + 1)).success).toBe(false);
  });
});
