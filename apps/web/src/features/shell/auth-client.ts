'use client';

import { createAuthClient } from 'better-auth/react';

/** Better Auth's browser client: sign-up, sign-in and sign-out against `/api/auth`. */
export const authClient = createAuthClient();
