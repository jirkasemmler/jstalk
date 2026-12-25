import { Suspense } from 'react';
import { CustomersPage } from '@/features/customers/customers-page';

export default function Page() {
  // `useSearchParams` needs a boundary.
  return (
    <Suspense>
      <CustomersPage />
    </Suspense>
  );
}
