'use client';

import { Alert, AuthCard, Button, Field, Input } from '@jstalk/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { authClient } from './auth-client';
import { useHydrated } from './use-hydrated';

export function SignUpForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Until hydration the form would submit natively and put the password in the URL.
  const hydrated = useHydrated();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const { error: failure } = await authClient.signUp
      .email({ name, email, password })
      .catch(() => ({ error: { message: 'Could not reach the server. Try again.' } }));
    if (failure) {
      setError(failure.message || 'Could not create the account.');
      setPassword('');
      setSubmitting(false);
      return;
    }
    router.replace('/');
    router.refresh();
  }

  return (
    <AuthCard
      title="Create account"
      description="Each operator has their own account, so ownership and handover show who did what."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/sign-in" className="font-semibold text-accent hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form
        method="post"
        onSubmit={(event) => void onSubmit(event)}
        className="flex flex-col gap-4"
      >
        {error ? <Alert>{error}</Alert> : null}
        <Field label="Name" required>
          <Input
            type="text"
            name="name"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field label="Email" required>
          <Input
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        <Field label="Password" required>
          <Input
            type="password"
            name="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        <Button type="submit" loading={submitting} disabled={!hydrated}>
          Create account
        </Button>
      </form>
    </AuthCard>
  );
}
