import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { AppChrome } from '@/features/shell/app-chrome';
import { AppProviders } from '@/features/shell/app-providers';
import { getAuth } from '@/server/auth/auth';
import { getConfig } from '@/server/config';

export const dynamic = 'force-dynamic';

/** Everything under `(app)` needs a valid session. The proxy only checks that a cookie exists. */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect('/sign-in');

  return (
    <AppProviders
      viewer={{ id: session.user.id, name: session.user.name }}
      now={new Date().toISOString()}
      timeZone={getConfig().appTimeZone}
    >
      <AppChrome />
      <main>{children}</main>
    </AppProviders>
  );
}
