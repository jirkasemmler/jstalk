import type { ZodType } from 'zod';
import type { z } from 'zod';
import { requireOperator, requireOperatorOrApiKey, type Actor } from '../auth/guards';
import { applyCors } from './cors';
import { ApiError, errorResponse } from './errors';

type RouteContext = { params?: Promise<Record<string, string | string[] | undefined>> };

type Body<S extends ZodType | undefined> = S extends ZodType ? z.output<S> : undefined;

export interface RouteOptions<
  P extends ZodType | undefined,
  Q extends ZodType | undefined,
  B extends ZodType | undefined,
> {
  /** `session`: operators only. `sessionOrApiKey`: also the control center key (feed endpoints). */
  auth: 'session' | 'sessionOrApiKey';
  /** CORS for the control center. Only the two feed endpoints set it. */
  cors?: boolean;
  params?: P;
  query?: Q;
  /** The JSON body. With `optionalBody`, a missing or empty body counts as `{}`. */
  body?: B;
  optionalBody?: boolean;
  handler: (ctx: {
    request: Request;
    actor: Actor;
    params: Body<P>;
    query: Body<Q>;
    body: Body<B>;
  }) => Promise<Response> | Response;
}

function validationError(where: string, error: z.ZodError): ApiError {
  return new ApiError('validation_error', `The ${where} is not valid.`, { issues: error.issues });
}

async function readBody(request: Request, optional: boolean): Promise<unknown> {
  const text = await request.text();
  if (text.trim() === '') {
    if (optional) return {};
    throw new ApiError('invalid_json', 'The request body must be JSON.');
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError('invalid_json', 'The request body is not valid JSON.');
  }
}

/**
 * The shared wrapper of every `/api/v1` route: authentication first, then Zod parsing of the path,
 * the query and the body, then the handler. Errors become `ErrorResponse`; CORS is added for the
 * feed endpoints on every response.
 */
export function apiRoute<
  P extends ZodType | undefined = undefined,
  Q extends ZodType | undefined = undefined,
  B extends ZodType | undefined = undefined,
>(options: RouteOptions<P, Q, B>) {
  return async (request: Request, context: RouteContext = {}): Promise<Response> => {
    let response: Response;
    try {
      const actor: Actor =
        options.auth === 'session'
          ? { kind: 'operator', operator: await requireOperator(request) }
          : await requireOperatorOrApiKey(request);

      let params: unknown;
      if (options.params) {
        const parsed = options.params.safeParse(await context.params);
        if (!parsed.success) throw validationError('path', parsed.error);
        params = parsed.data;
      }
      let query: unknown;
      if (options.query) {
        const raw = Object.fromEntries(new URL(request.url).searchParams);
        const parsed = options.query.safeParse(raw);
        if (!parsed.success) throw validationError('query', parsed.error);
        query = parsed.data;
      }
      let body: unknown;
      if (options.body) {
        const parsed = options.body.safeParse(
          await readBody(request, options.optionalBody ?? false),
        );
        if (!parsed.success) throw validationError('body', parsed.error);
        body = parsed.data;
      }

      response = await options.handler({
        request,
        actor,
        params: params as Body<P>,
        query: query as Body<Q>,
        body: body as Body<B>,
      });
    } catch (error) {
      if (error instanceof ApiError) {
        response = errorResponse(error);
      } else {
        console.error('Unhandled error in an API route:', error);
        response = errorResponse(new ApiError('internal_error', 'Something went wrong.'));
      }
    }
    return options.cors ? applyCors(request, response) : response;
  };
}

/** A route not built yet: authenticates, then answers `501 not_implemented`. */
export function stubRoute(options: { auth: 'session' | 'sessionOrApiKey'; cors?: boolean }) {
  return apiRoute({
    ...options,
    handler: () => {
      throw new ApiError('not_implemented', 'This endpoint is not implemented yet.');
    },
  });
}

export function json(body: unknown, status = 200): Response {
  return Response.json(body, { status });
}
