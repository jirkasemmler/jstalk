import type { Metadata } from 'next';
import { SignUpForm } from '@/features/shell/sign-up-form';

export const metadata: Metadata = { title: 'Create account · JSTalk' };

export default function SignUpPage() {
  return <SignUpForm />;
}
