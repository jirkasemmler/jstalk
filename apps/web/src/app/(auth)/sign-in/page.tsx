import type { Metadata } from 'next';
import { SignInForm } from '@/features/shell/sign-in-form';

export const metadata: Metadata = { title: 'Sign in · JSTalk' };

export default function SignInPage() {
  return <SignInForm />;
}
