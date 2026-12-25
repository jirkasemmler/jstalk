'use client';

import { AppHeader } from '@jstalk/ui';
import { usePathname, useRouter } from 'next/navigation';
import { authClient } from './auth-client';
import { useViewer } from './viewer';

const PAGES = [
  { label: 'Work list', href: '/' },
  { label: 'Customers', href: '/customers' },
];

/** The signed-in header: wordmark, navigation, the operator's name and **Sign out**. */
export function AppChrome() {
  const viewer = useViewer();
  const router = useRouter();
  const pathname = usePathname();

  async function signOut() {
    await authClient.signOut().catch(() => undefined);
    router.replace('/sign-in');
    router.refresh();
  }

  // Exact paths: a customer timeline is reached from both pages, so it marks neither.
  const nav = PAGES.map((page) => ({ ...page, current: page.href === pathname }));
  return <AppHeader nav={nav} operatorName={viewer.name} onSignOut={() => void signOut()} />;
}
