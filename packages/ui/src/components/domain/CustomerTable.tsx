'use client';

import { AppLink } from '../../lib/link';
import { formatWhen, useTime } from '../../lib/time';
import { Badge } from '../base/Badge';
import { Skeleton } from '../base/Skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../base/Table';
import type { CustomerRef } from '../../types';

/** All customers: name and number, last call, open case. The whole row opens the customer. */
export function CustomerTable({
  customers,
  label,
  hrefFor,
  loading,
}: {
  customers: ReadonlyArray<CustomerRef & { lastCallAt: string | null; hasOpenCase: boolean }>;
  label: string;
  hrefFor: (customer: CustomerRef) => string;
  /** Placeholder rows instead of the customers. */
  loading?: boolean;
}) {
  const time = useTime();
  return (
    <div className="overflow-hidden rounded-lg border border-border-subtle bg-surface-raised">
      <Table aria-label={label} aria-busy={loading || undefined} className="table-fixed">
        <colgroup>
          <col />
          <col className="w-53" />
          <col className="w-44" />
        </colgroup>
        <TableHeader>
          <tr>
            <TableHead className="px-4">Customer</TableHead>
            <TableHead>Last call</TableHead>
            <TableHead>Open case</TableHead>
          </tr>
        </TableHeader>
        <TableBody className="border-t border-border-subtle">
          {loading
            ? [0, 1, 2].map((row) => (
                <TableRow key={row}>
                  {[0, 1, 2].map((cell) => (
                    <TableCell key={cell} className="first:px-4">
                      <Skeleton className="h-10 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : customers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="px-4">
                    <div className="truncate">
                      <AppLink
                        href={hrefFor(customer)}
                        className="rounded-sm text-md font-semibold text-text-primary after:absolute after:inset-0"
                      >
                        {customer.name ?? customer.phoneNumber}
                      </AppLink>
                    </div>
                    {customer.name ? (
                      <div className="num truncate text-sm text-text-muted">
                        {customer.phoneNumber}
                      </div>
                    ) : null}
                  </TableCell>
                  <TableCell className="num text-base text-text-secondary">
                    {customer.lastCallAt ? formatWhen(customer.lastCallAt, time) : 'No calls'}
                  </TableCell>
                  <TableCell>
                    {customer.hasOpenCase ? <Badge variant="accent">Waiting</Badge> : null}
                  </TableCell>
                </TableRow>
              ))}
        </TableBody>
      </Table>
    </div>
  );
}
