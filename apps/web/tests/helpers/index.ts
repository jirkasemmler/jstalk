import { getAuth } from '@/server/auth/auth';
import { getConfig } from '@/server/config';

type RouteModule = Record<string, unknown>;

const routeModules = import.meta.glob<RouteModule>('../../src/app/api/**/route.ts');

interface Route {
  segments: string[];
  load: () => Promise<RouteModule>;
}

const routes: Route[] = Object.entries(routeModules).map(([file, load]) => ({
  segments: file
    .replace('../../src/app/api/', 'api/')
    .replace(/\/route\.ts$/, '')
    .split('/'),
  load,
}));

function resolveRoute(pathname: string) {
  const actual = pathname.split('/').filter(Boolean);
  for (const route of routes) {
    const params: Record<string, string | string[]> = {};
    let matched = true;
    for (let i = 0; i < route.segments.length; i++) {
      const segment = route.segments[i]!;
      if (segment.startsWith('[...')) {
        params[segment.slice(4, -1)] = actual.slice(i);
        if (actual.length <= i) matched = false;
        break;
      }
      const value = actual[i];
      if (value === undefined) {
        matched = false;
        break;
      }
      if (segment.startsWith('[')) params[segment.slice(1, -1)] = value;
      else if (segment !== value) {
        matched = false;
        break;
      }
      if (i === route.segments.length - 1 && actual.length > route.segments.length) matched = false;
    }
    if (matched) return { route, params };
  }
  return undefined;
}

export interface RequestOptions {
  cookie?: string;
  apiKey?: string;
  origin?: string;
  body?: unknown;
  /** Sent as is, for invalid JSON. */
  rawBody?: string;
  headers?: Record<string, string>;
}

/** Calls the route handlers in-process, as Next.js would. */
export async function request(
  method: string,
  path: string,
  options: RequestOptions = {},
): Promise<Response> {
  const url = new URL(path, getConfig().betterAuthUrl);
  const resolved = resolveRoute(url.pathname);
  if (!resolved) throw new Error(`No route for ${method} ${url.pathname}`);

  const headers = new Headers(options.headers);
  if (options.cookie) headers.set('cookie', options.cookie);
  if (options.apiKey) headers.set('x-api-key', options.apiKey);
  if (options.origin) headers.set('origin', options.origin);
  let body: string | undefined = options.rawBody;
  if (options.body !== undefined) body = JSON.stringify(options.body);
  if (body !== undefined) headers.set('content-type', 'application/json');

  const routeModule = await resolved.route.load();
  const handler = routeModule[method.toUpperCase()];
  if (typeof handler !== 'function') {
    return new Response(null, { status: 405 });
  }
  return handler(new Request(url, { method, headers, body }), {
    params: Promise.resolve(resolved.params),
  });
}

/** Creates an operator the way a real sign-up does (Better Auth), without signing in. */
export async function createOperator(name: string, email: string, password: string) {
  const result = await getAuth().api.signUpEmail({ body: { name, email, password } });
  return result.user;
}

/** Signs in through the real route and returns a `Cookie` header value. */
export async function signIn(email: string, password: string): Promise<string> {
  const response = await request('POST', '/api/auth/sign-in/email', {
    body: { email, password },
    origin: getConfig().betterAuthUrl,
  });
  if (response.status !== 200) throw new Error(`Sign-in failed with ${response.status}`);
  return cookieHeaderFrom(response);
}

/** The `Cookie` header value for the cookies a response sets. */
export function cookieHeaderFrom(response: Response): string {
  return response.headers
    .getSetCookie()
    .map((c) => c.split(';')[0])
    .join('; ');
}

/** Headers carrying the configured control center API key. */
export function apiKeyHeaders(): Record<string, string> {
  return { 'x-api-key': getConfig().controlCenterApiKey };
}
