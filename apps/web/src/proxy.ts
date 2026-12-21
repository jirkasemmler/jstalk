import { getSessionCookie } from 'better-auth/cookies';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Sends every page request without a session cookie to `/sign-in`. It checks only that the
 * cookie is present; the `(app)` layout validates the session on the server.
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();
  return NextResponse.redirect(new URL('/sign-in', request.url));
}

/** Not `/api/*` (API calls get JSON `401`s), not `/_next/*`, not static files, not the auth pages. */
export const config = {
  matcher: ['/((?!api/|_next/|sign-in$|sign-up$|favicon\\.ico$|.*\\.[^/]+$).*)'],
};
