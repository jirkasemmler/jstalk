import { LinkProvider, PageShell } from '@jstalk/ui';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { NextLink } from '@/features/shell/next-link';
import { getAuth } from '@/server/auth/auth';

export const dynamic = 'force-dynamic';

/** Auth pages are for signed-out visitors. Only a valid session redirects, never the cookie alone. */
export default async function AuthLayout({ children }: { children: ReactNode }) {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (session) redirect('/');
  return (
    <LinkProvider component={NextLink}>
      <main>
        <PageShell>{children}</PageShell>
      </main>
    </LinkProvider>
  );
}
