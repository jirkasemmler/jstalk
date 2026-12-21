'use client';

import { AppHeader } from '@jstalk/ui';
import { useRouter } from 'next/navigation';
import { authClient } from './auth-client';
import { useViewer } from './viewer';

/** The signed-in header: wordmark, the operator's name and **Sign out**. */
export function AppChrome() {
  const viewer = useViewer();
  const router = useRouter();

  async function signOut() {
    await authClient.signOut().catch(() => undefined);
    router.replace('/sign-in');
    router.refresh();
  }

  return <AppHeader operatorName={viewer.name} onSignOut={() => void signOut()} />;
}
