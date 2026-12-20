import { getConfig } from '../config';

const ALLOW_METHODS = 'GET, POST, OPTIONS';
const ALLOW_HEADERS = 'Content-Type, X-API-Key';

function allowedOrigin(request: Request): string | null {
  const origin = request.headers.get('origin');
  return origin !== null && origin === getConfig().controlCenterOrigin ? origin : null;
}

/** Adds the CORS headers of the two feed endpoints. Never `Access-Control-Allow-Credentials`. */
export function applyCors(request: Request, response: Response): Response {
  response.headers.append('Vary', 'Origin');
  const origin = allowedOrigin(request);
  if (origin) response.headers.set('Access-Control-Allow-Origin', origin);
  return response;
}

/** `OPTIONS` handler of the feed endpoints. */
export function corsPreflight(request: Request): Response {
  const response = new Response(null, { status: 204 });
  if (allowedOrigin(request)) {
    response.headers.set('Access-Control-Allow-Methods', ALLOW_METHODS);
    response.headers.set('Access-Control-Allow-Headers', ALLOW_HEADERS);
  }
  return applyCors(request, response);
}
