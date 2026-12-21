import {
  OpenAPIRegistry,
  OpenApiGeneratorV31,
  type RouteConfig,
} from '@asteasolutions/zod-to-openapi';
import { CONTRACT_VERSION } from './version';
import { ErrorResponseSchema, type ErrorCode, type ErrorResponse } from './errors';
import {
  CallBackRequestSchema,
  CaseResponseSchema,
  CasesQuerySchema,
  CasesResponseSchema,
  CloseRequestSchema,
  CustomerResponseSchema,
  CustomersQuerySchema,
  CustomersResponseSchema,
  EmptyRequestSchema,
  HandoverRequestSchema,
  IdParamsSchema,
  NoteRequestSchema,
  OperatorsResponseSchema,
  PromiseRequestSchema,
  RecordCallRequestSchema,
  RecordCallResponseSchema,
  SummaryResponseSchema,
  TimelineResponseSchema,
} from './schemas';
import { z } from './zod';

export const SESSION_COOKIE_NAME = 'better-auth.session_token';
export const API_KEY_HEADER = 'X-API-Key';

const registry = new OpenAPIRegistry();

registry.registerComponent('securitySchemes', 'sessionCookie', {
  type: 'apiKey',
  in: 'cookie',
  name: SESSION_COOKIE_NAME,
  description: 'Better Auth session cookie, set by POST /api/auth/sign-in/email.',
});
registry.registerComponent('securitySchemes', 'apiKey', {
  type: 'apiKey',
  in: 'header',
  name: API_KEY_HEADER,
  description: 'Control center API key. Accepted only on POST /calls and GET /operators.',
});

const errorDescriptions: Record<number, string> = {
  400: 'Validation error or invalid JSON',
  401: 'Not authenticated',
  404: 'Not found',
  409: 'The action conflicts with the state of the case',
  422: 'The request is well formed but cannot be applied',
};

const errorExamples: Record<number, ErrorResponse> = {
  400: errorExample('validation_error', 'The body is not valid.'),
  401: errorExample('unauthenticated', 'Sign in to use this endpoint.'),
  404: errorExample('not_found', 'Not found.'),
  409: errorExample('case_closed', 'The case is closed.'),
  422: errorExample('unknown_operator', 'No operator with this id.'),
};

function errorExample(code: ErrorCode, message: string): ErrorResponse {
  return { error: { code, message, details: {} } };
}

type Method = 'get' | 'post';

interface OperationSpec {
  method: Method;
  path: string;
  operationId: string;
  summary: string;
  tag: 'Calls' | 'Cases' | 'Customers' | 'Summary' | 'Operators';
  /** Also accepts the control center API key. */
  apiKey?: boolean;
  params?: boolean;
  query?: z.ZodObject;
  body?: z.ZodType;
  bodyRequired?: boolean;
  success: { status: 200 | 201; schema: z.ZodType; description: string };
  errors: number[];
}

function register(spec: OperationSpec) {
  const request: NonNullable<RouteConfig['request']> = {};
  if (spec.params) request.params = IdParamsSchema;
  if (spec.query) request.query = spec.query;
  if (spec.body) {
    request.body = {
      required: spec.bodyRequired ?? true,
      content: { 'application/json': { schema: spec.body } },
    };
  }

  const responses: RouteConfig['responses'] = {
    [spec.success.status]: {
      description: spec.success.description,
      content: { 'application/json': { schema: spec.success.schema } },
    },
  };
  for (const status of spec.errors) {
    responses[status] = {
      description: errorDescriptions[status] ?? 'Error',
      content: {
        'application/json': { schema: ErrorResponseSchema, example: errorExamples[status] },
      },
    };
  }

  registry.registerPath({
    method: spec.method,
    path: spec.path,
    operationId: spec.operationId,
    summary: spec.summary,
    tags: [spec.tag],
    security: spec.apiKey ? [{ sessionCookie: [] }, { apiKey: [] }] : [{ sessionCookie: [] }],
    request,
    responses,
  });
}

const P = '/api/v1';

register({
  method: 'post',
  path: `${P}/calls`,
  operationId: 'recordCall',
  summary: 'Record a call (R3-R5)',
  tag: 'Calls',
  apiKey: true,
  body: RecordCallRequestSchema,
  success: { status: 201, schema: RecordCallResponseSchema, description: 'The call was recorded' },
  errors: [400, 401, 422],
});
register({
  method: 'get',
  path: `${P}/cases`,
  operationId: 'listCases',
  summary: 'Work list: open cases, longest wait first (R22)',
  tag: 'Cases',
  query: CasesQuerySchema,
  success: { status: 200, schema: CasesResponseSchema, description: 'Open cases' },
  errors: [400, 401],
});
register({
  method: 'get',
  path: `${P}/customers`,
  operationId: 'listCustomers',
  summary: 'All customers, most recent call first, with a search by name or number',
  tag: 'Customers',
  query: CustomersQuerySchema,
  success: { status: 200, schema: CustomersResponseSchema, description: 'The customers' },
  errors: [400, 401],
});
register({
  method: 'get',
  path: `${P}/customers/{id}`,
  operationId: 'getCustomer',
  summary: 'Customer with the open case and the last closed case (R23, R27)',
  tag: 'Customers',
  params: true,
  success: { status: 200, schema: CustomerResponseSchema, description: 'The customer' },
  errors: [401, 404],
});
register({
  method: 'get',
  path: `${P}/customers/{id}/timeline`,
  operationId: 'getCustomerTimeline',
  summary: 'Customer timeline, newest first (R24, R25)',
  tag: 'Customers',
  params: true,
  success: { status: 200, schema: TimelineResponseSchema, description: 'The timeline' },
  errors: [401, 404],
});
register({
  method: 'post',
  path: `${P}/customers/{id}/promises`,
  operationId: 'logCustomerPromise',
  summary: 'Log a promise for a customer with no open case; opens a case (R8)',
  tag: 'Customers',
  params: true,
  body: PromiseRequestSchema,
  success: { status: 201, schema: CaseResponseSchema, description: 'The new case' },
  errors: [400, 401, 404, 409],
});
register({
  method: 'post',
  path: `${P}/cases/{id}/take`,
  operationId: 'takeCase',
  summary: 'Take an unowned case (R10)',
  tag: 'Cases',
  params: true,
  body: EmptyRequestSchema,
  bodyRequired: false,
  success: { status: 200, schema: CaseResponseSchema, description: 'The case, now owned' },
  errors: [400, 401, 404, 409],
});
register({
  method: 'post',
  path: `${P}/cases/{id}/promises`,
  operationId: 'logCasePromise',
  summary: 'Log a promise on an open case (R9)',
  tag: 'Cases',
  params: true,
  body: PromiseRequestSchema,
  success: { status: 201, schema: CaseResponseSchema, description: 'The updated case' },
  errors: [400, 401, 404, 409],
});
register({
  method: 'post',
  path: `${P}/cases/{id}/notes`,
  operationId: 'addCaseNote',
  summary: 'Add a note to an open case (R11)',
  tag: 'Cases',
  params: true,
  body: NoteRequestSchema,
  success: { status: 201, schema: CaseResponseSchema, description: 'The updated case' },
  errors: [400, 401, 404, 409],
});
register({
  method: 'post',
  path: `${P}/cases/{id}/call-backs`,
  operationId: 'recordCallBack',
  summary: 'Record a call back on an open case',
  tag: 'Cases',
  params: true,
  body: CallBackRequestSchema,
  success: { status: 201, schema: CaseResponseSchema, description: 'The updated case' },
  errors: [400, 401, 404, 409],
});
register({
  method: 'post',
  path: `${P}/cases/{id}/handover`,
  operationId: 'handOverCase',
  summary: 'Hand an owned case to another operator (R12)',
  tag: 'Cases',
  params: true,
  body: HandoverRequestSchema,
  success: { status: 200, schema: CaseResponseSchema, description: 'The updated case' },
  errors: [400, 401, 404, 409, 422],
});
register({
  method: 'post',
  path: `${P}/cases/{id}/close`,
  operationId: 'closeCase',
  summary: 'Close a case (R13)',
  tag: 'Cases',
  params: true,
  body: CloseRequestSchema,
  bodyRequired: false,
  success: { status: 200, schema: CaseResponseSchema, description: 'The closed case' },
  errors: [400, 401, 404, 409],
});
register({
  method: 'post',
  path: `${P}/cases/{id}/reopen`,
  operationId: 'reopenCase',
  summary: "Reopen the customer's last closed case (R14)",
  tag: 'Cases',
  params: true,
  body: EmptyRequestSchema,
  bodyRequired: false,
  success: { status: 200, schema: CaseResponseSchema, description: 'The reopened case' },
  errors: [400, 401, 404, 409],
});
register({
  method: 'get',
  path: `${P}/summary`,
  operationId: 'getSummary',
  summary: 'Call log versus reality for today (R30-R32)',
  tag: 'Summary',
  success: { status: 200, schema: SummaryResponseSchema, description: 'Summary for today' },
  errors: [401],
});
register({
  method: 'get',
  path: `${P}/operators`,
  operationId: 'listOperators',
  summary: 'Operators, sorted by name',
  tag: 'Operators',
  apiKey: true,
  success: { status: 200, schema: OperatorsResponseSchema, description: 'Operators' },
  errors: [401],
});

export function generateOpenApiDocument() {
  const generator = new OpenApiGeneratorV31(registry.definitions);
  return generator.generateDocument({
    openapi: '3.1.0',
    info: {
      title: 'JSTalk API',
      version: CONTRACT_VERSION,
      description: 'Who called us and is still waiting for an answer?',
    },
    servers: [{ url: '/' }],
  });
}

/** The document as written to `openapi.json`: 2-space indentation, trailing newline. */
export function serializeOpenApiDocument(): string {
  return `${JSON.stringify(generateOpenApiDocument(), null, 2)}\n`;
}
