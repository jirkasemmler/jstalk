'use client';

import {
  Alert,
  Button,
  CallLogVsReality,
  CaseRow,
  CaseTable,
  EmptyState,
  PageHeader,
  PageShell,
  SectionHeading,
  Skeleton,
  Stack,
  TableCell,
  TableRow,
} from '@jstalk/ui';
import { useViewer } from '@/features/shell/viewer';
import { BLOCK_KEYS, useWorkList, type BlockKey } from './use-work-list';

const BLOCKS: Record<BlockKey, { title: string; empty: string }> = {
  none: { title: 'Nobody owns', empty: 'Nobody is waiting without an owner.' },
  me: { title: 'Mine', empty: 'You own no waiting customers.' },
  others: { title: 'Colleagues', empty: 'Colleagues own no waiting customers.' },
};

function SkeletonRows() {
  return (
    <CaseTable label="Loading">
      {[0, 1].map((row) => (
        <TableRow key={row}>
          {[0, 1, 2, 3, 4].map((cell) => (
            <TableCell key={cell} className={cell === 3 ? 'hidden @wide:table-cell' : undefined}>
              <Skeleton className="h-6 w-full" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </CaseTable>
  );
}

export function WorkList() {
  const viewer = useViewer();
  const { summary, blocks, takingId, take, loadSummary, loadBlock } = useWorkList();

  return (
    <main>
      <PageShell>
        <PageHeader title="Work list" />
        {summary.data ? (
          <CallLogVsReality
            {...summary.data.callLog}
            {...summary.data.reality}
            error={summary.error ?? undefined}
            onRetry={() => void loadSummary()}
          />
        ) : (
          <CallLogVsReality
            answeredCalls={0}
            missedCalls={0}
            resolvedMissedCalls={0}
            waitingCustomers={0}
            unownedCustomers={0}
            loading={summary.error === null}
            error={summary.error ?? undefined}
            onRetry={() => void loadSummary()}
          />
        )}
        {BLOCK_KEYS.map((key) => {
          const { title, empty } = BLOCKS[key];
          const part = blocks[key];
          return (
            <Stack key={key} gap={3} as="section" aria-label={title}>
              <SectionHeading title={title} count={part.data?.length} />
              {part.error ? (
                <Alert
                  action={
                    <Button variant="secondary" size="sm" onClick={() => void loadBlock(key)}>
                      Try again
                    </Button>
                  }
                >
                  {part.error}
                </Alert>
              ) : part.data === null ? (
                <SkeletonRows />
              ) : part.data.length === 0 ? (
                <div className="rounded-lg border border-border-subtle bg-surface-raised">
                  <EmptyState title={empty} />
                </div>
              ) : (
                <CaseTable label={title}>
                  {part.data.map((item) => (
                    <CaseRow
                      key={item.id}
                      customer={item.customer}
                      waitingSince={item.waitingSince}
                      callCount={item.callCount}
                      latestPromise={item.latestPromise}
                      openReason={item.openReason}
                      owner={item.owner}
                      viewerId={viewer.id}
                      allowedActions={item.allowedActions}
                      href={`/customers/${item.customer.id}`}
                      onTake={() => void take(item.id)}
                      taking={takingId === item.id}
                    />
                  ))}
                </CaseTable>
              )}
            </Stack>
          );
        })}
      </PageShell>
    </main>
  );
}
