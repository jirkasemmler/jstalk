import { useState } from 'react';
import {
  Button,
  CallBackDialog,
  CallLogVsReality,
  CaseBox,
  CaseRow,
  CaseTable,
  CloseCaseDialog,
  Cluster,
  CustomerTable,
  HandoverDialog,
  NoteDialog,
  OwnerBadge,
  PromiseDialog,
  Stack,
  TimelineItem,
  TimelineList,
  toast,
  WaitTime,
} from '../../src';
import {
  allCalls,
  allEvents,
  longTexts,
  longVoicemail,
  maxVoicemail,
  anna,
  customerList,
  eva,
  longPromise,
  marek,
  noneAllowed,
  ola,
  olaPromise,
  olaTimeline,
  operators,
  ownedAllowed,
  petr,
  petrClosedTimeline,
  petrTimeline,
  summary,
  threeOperators,
  tomas,
  unbrokenPromise,
  unbrokenText,
  unbrokenTimeline,
  unnamed,
  unownedAllowed,
  viewerId,
  waits,
} from '../fixtures';
import { ComponentDoc } from '../ComponentDoc';
import { Group, PageFrame, State } from '../State';

const noop = () => undefined;
const handlers = {
  onTake: noop,
  onHandOver: noop,
  onClose: noop,
  onAddNote: noop,
  onLogPromise: noop,
  onCallBack: noop,
  onReopen: noop,
};

/** R15 limits, as the screens pass them from TEXT_LIMITS. */
const LIMITS = { promise: 500, note: 2000, outcome: 1000, callNote: 1000 };

function WaitStates() {
  const rows: [string, string][] = [
    ['neutral, 10 min', waits.m10],
    ['warning, 40 min', waits.m40],
    ['warning, 1 h 12 min', waits.m72],
    ['urgent, 2 h 05 min', waits.m125],
    ['urgent, 27 h', waits.h27],
    ['widest value, 9 h 59 min', waits.m599],
    ['under 1 min', waits.under1],
    ['29 min', waits.m29],
    ['30 min', waits.m30],
    ['119 min', waits.m119],
    ['120 min', waits.m120],
    ['4 d', waits.d4],
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {rows.map(([label, since]) => (
        <div
          key={label}
          className="overflow-hidden rounded-md border border-border-subtle bg-surface-raised"
        >
          <WaitTime since={since} live={false} />
          <p className="px-3 pb-2 text-xs text-text-muted">{label}</p>
        </div>
      ))}
      <div className="rounded-md border border-border-subtle bg-surface-raised p-3">
        <WaitTime since={waits.m125} live={false} size="box" />
        <p className="text-xs text-text-muted">box size</p>
      </div>
    </div>
  );
}

/** Every width of wait text, spread over the three blocks of the work list. */
function WaitColumn() {
  const blocks = [
    {
      label: 'Waits: nobody owns',
      owner: null,
      allowed: unownedAllowed,
      rows: [
        { customer: unnamed, since: waits.under1 },
        { customer: anna, since: waits.h47 },
      ],
    },
    {
      label: 'Waits: mine',
      owner: eva,
      allowed: ownedAllowed,
      rows: [
        { customer: petr, since: waits.m2 },
        { customer: marek, since: waits.m599 },
      ],
    },
    {
      label: 'Waits: colleagues',
      owner: tomas,
      allowed: ownedAllowed,
      rows: [
        { customer: ola, since: waits.m59 },
        { customer: unnamed, since: waits.d1000 },
      ],
    },
  ];
  return (
    <Stack gap={3}>
      {blocks.map((block) => (
        <CaseTable key={block.label} label={block.label}>
          {block.rows.map((row) => (
            <CaseRow
              key={row.since}
              customer={row.customer}
              waitingSince={row.since}
              callCount={1}
              latestPromise={null}
              openReason="missed"
              owner={block.owner}
              viewerId={viewerId}
              allowedActions={block.allowed}
              onTake={noop}
              live={false}
            />
          ))}
        </CaseTable>
      ))}
    </Stack>
  );
}

/** Three cases that show what the row does with the space: calls column, long message, promise. */
function WidthRows({ label }: { label: string }) {
  const row = { viewerId, href: '#caserow--states', live: false };
  return (
    <CaseTable label={label}>
      <CaseRow
        {...row}
        customer={anna}
        waitingSince={waits.m599}
        callCount={3}
        latestPromise={null}
        openReason="missed"
        owner={null}
        allowedActions={unownedAllowed}
        onTake={() => toast.info('Take was clicked.')}
      />
      <CaseRow
        {...row}
        customer={unnamed}
        waitingSince={waits.m40}
        callCount={1}
        latestPromise={null}
        latestVoicemail={maxVoicemail}
        openReason="voicemail"
        owner={eva}
        allowedActions={ownedAllowed}
      />
      <CaseRow
        {...row}
        customer={ola}
        waitingSince={waits.m11}
        callCount={0}
        latestPromise={olaPromise}
        openReason="promise"
        owner={tomas}
        allowedActions={ownedAllowed}
      />
    </CaseTable>
  );
}

function DialogDemo({
  name,
  children,
}: {
  name: string;
  children: (p: { open: boolean; onOpenChange: (o: boolean) => void }) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open {name}
      </Button>
      {children({ open, onOpenChange: setOpen })}
    </>
  );
}

export function Domain() {
  const dialogBase = {
    open: true,
    onOpenChange: noop,
    customerLabel: 'Anna Kowalska',
    inline: true,
  };
  return (
    <Group id="domain" title="Domain components">
      <ComponentDoc name="WaitTime">
        <State
          id="waittime--levels"
          label="WaitTime: every level, boundary values, widest value"
          components="WaitTime"
          wide
        >
          <WaitStates />
        </State>
      </ComponentDoc>
      <ComponentDoc name="OwnerBadge">
        <State
          id="ownerbadge--states"
          label="OwnerBadge: unowned, mine, colleague's, long name"
          components="OwnerBadge"
        >
          <Cluster>
            <OwnerBadge owner={null} viewerId={viewerId} />
            <OwnerBadge owner={eva} viewerId={viewerId} />
            <OwnerBadge owner={tomas} viewerId={viewerId} />
            <OwnerBadge
              owner={{ id: 'u-long', name: 'Alexandra Wiśniewska-Dvořáková' }}
              viewerId={viewerId}
              className="w-40"
            />
            <OwnerBadge owner={null} viewerId={viewerId} size="sm" />
            <OwnerBadge owner={eva} viewerId={viewerId} size="sm" />
            <OwnerBadge owner={tomas} viewerId={viewerId} size="sm" />
          </Cluster>
        </State>
      </ComponentDoc>
      <ComponentDoc name="CallLogVsReality">
        <State
          id="calllogvsreality--states"
          label="CallLogVsReality: normal, the gap, all clear, 99+ numbers, loading, error"
          components="CallLogVsReality"
          wide
          laptop
        >
          <Stack gap={4}>
            <CallLogVsReality {...summary} />
            <CallLogVsReality
              answeredCalls={5}
              missedCalls={3}
              resolvedMissedCalls={3}
              waitingCustomers={2}
              unownedCustomers={0}
            />
            <CallLogVsReality
              answeredCalls={2}
              missedCalls={1}
              resolvedMissedCalls={1}
              waitingCustomers={1}
              unownedCustomers={1}
            />
            <CallLogVsReality
              answeredCalls={2}
              missedCalls={0}
              resolvedMissedCalls={0}
              waitingCustomers={0}
              unownedCustomers={0}
            />
            <CallLogVsReality
              answeredCalls={120}
              missedCalls={104}
              resolvedMissedCalls={100}
              waitingCustomers={103}
              unownedCustomers={101}
            />
            <CallLogVsReality {...summary} loading />
            <CallLogVsReality {...summary} error="The server did not answer." onRetry={noop} />
          </Stack>
        </State>
        <State
          id="calllogvsreality--wide"
          label="CallLogVsReality: larger numbers in a page 1280 wide"
          components="CallLogVsReality"
          wide
        >
          <PageFrame width={1280}>
            <CallLogVsReality {...summary} />
          </PageFrame>
        </State>
      </ComponentDoc>
      <ComponentDoc name="CaseRow">
        <State
          id="caserow--states"
          label="CaseRow: unowned urgent with Take, unowned warning, mine, colleague's with promise, voicemail without and with a long message, no name, no calls, long promise, 27 h"
          components="CaseRow CaseTable"
          wide
          laptop
        >
          <CaseTable label="Case row states">
            <CaseRow
              customer={anna}
              waitingSince={waits.m125}
              callCount={3}
              latestPromise={null}
              openReason="missed"
              owner={null}
              viewerId={viewerId}
              allowedActions={unownedAllowed}
              href="#caserow--states"
              onTake={noop}
              live={false}
            />
            <CaseRow
              customer={unnamed}
              waitingSince={waits.m40}
              callCount={1}
              latestPromise={null}
              openReason="voicemail"
              owner={null}
              viewerId={viewerId}
              allowedActions={unownedAllowed}
              href="#caserow--states"
              onTake={noop}
              live={false}
            />
            <CaseRow
              customer={unnamed}
              waitingSince={waits.m40}
              callCount={1}
              latestPromise={null}
              latestVoicemail={longVoicemail}
              openReason="voicemail"
              owner={null}
              viewerId={viewerId}
              allowedActions={unownedAllowed}
              href="#caserow--states"
              onTake={noop}
              live={false}
            />
            <CaseRow
              customer={petr}
              waitingSince={waits.m40}
              callCount={2}
              latestPromise={null}
              openReason="missed"
              owner={eva}
              viewerId={viewerId}
              allowedActions={ownedAllowed}
              href="#caserow--states"
              live={false}
            />
            <CaseRow
              customer={ola}
              waitingSince={waits.m11}
              callCount={0}
              latestPromise={olaPromise}
              openReason="promise"
              owner={tomas}
              viewerId={viewerId}
              allowedActions={ownedAllowed}
              href="#caserow--states"
              live={false}
            />
            <CaseRow
              customer={marek}
              waitingSince={waits.m72}
              callCount={2}
              latestPromise={longPromise}
              openReason="missed"
              owner={eva}
              viewerId={viewerId}
              allowedActions={ownedAllowed}
              href="#caserow--states"
              live={false}
            />
            <CaseRow
              customer={anna}
              waitingSince={waits.h27}
              callCount={4}
              latestPromise={null}
              openReason="missed"
              owner={null}
              viewerId={viewerId}
              allowedActions={unownedAllowed}
              href="#caserow--states"
              onTake={noop}
              taking
              live={false}
            />
          </CaseTable>
        </State>
        <State
          id="caserow--widths"
          label="CaseRow: in a page 1280 wide with a column for the calls, and in a page 1024 wide. Hover over a shortened message to read all of it"
          components="CaseRow CaseTable"
          wide
        >
          <Stack gap={4}>
            <PageFrame width={1280}>
              <WidthRows label="Rows in a wide page" />
            </PageFrame>
            <PageFrame width={1024}>
              <WidthRows label="Rows in a narrow page" />
            </PageFrame>
          </Stack>
        </State>
        <State
          id="caserow--waits"
          label="CaseRow: the waiting time column, shortest to widest text in all three blocks"
          components="CaseRow CaseTable"
          wide
          laptop
        >
          <WaitColumn />
        </State>
      </ComponentDoc>
      <ComponentDoc name="CaseBox">
        <State
          id="casebox--open"
          label="CaseBox open: unowned urgent, mine with promise, colleague's neutral"
          components="CaseBox"
          wide
          laptop
        >
          <Stack gap={4}>
            <CaseBox
              state="open"
              customer={anna}
              owner={null}
              viewerId={viewerId}
              waitingSince={waits.m125}
              latestPromise={null}
              allowedActions={unownedAllowed}
              {...handlers}
              live={false}
            />
            <CaseBox
              state="open"
              customer={petr}
              owner={eva}
              viewerId={viewerId}
              waitingSince={waits.m40}
              latestPromise={longPromise}
              allowedActions={ownedAllowed}
              {...handlers}
              live={false}
            />
            <CaseBox
              state="open"
              customer={ola}
              owner={tomas}
              viewerId={viewerId}
              waitingSince={waits.m11}
              latestPromise={olaPromise}
              allowedActions={ownedAllowed}
              {...handlers}
              live={false}
            />
            <CaseBox
              state="open"
              customer={anna}
              owner={eva}
              viewerId={viewerId}
              waitingSince={waits.h27}
              latestPromise={null}
              allowedActions={ownedAllowed}
              busy="close"
              {...handlers}
              live={false}
            />
          </Stack>
        </State>
        <State
          id="casebox--none"
          label="CaseBox with no open case: last closed with Reopen, no history, both flags false, loading"
          components="CaseBox"
          wide
          laptop
        >
          <Stack gap={4}>
            <CaseBox
              state="none"
              customer={marek}
              lastClosed={{
                closedAt: '2026-12-19T15:10:00+01:00',
                closedBy: null,
                outcome: null,
              }}
              canLogPromise
              canReopen
              {...handlers}
            />
            <CaseBox
              state="none"
              customer={marek}
              lastClosed={{
                closedAt: '2026-12-19T15:10:00+01:00',
                closedBy: tomas,
                outcome: 'Delivery date confirmed by phone',
              }}
              canLogPromise
              canReopen
              {...handlers}
            />
            <CaseBox
              state="none"
              customer={marek}
              lastClosed={null}
              canLogPromise
              canReopen={false}
              {...handlers}
            />
            <CaseBox
              state="none"
              customer={marek}
              lastClosed={null}
              canLogPromise={false}
              canReopen={false}
            />
            <CaseBox
              state="open"
              customer={anna}
              owner={null}
              viewerId={viewerId}
              waitingSince={waits.m40}
              latestPromise={null}
              allowedActions={noneAllowed}
              loading
            />
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="CustomerTable">
        <State
          id="customertable--states"
          label="Customers: waiting or not, no name, no calls, and loading"
          components="CustomerTable"
          wide
          laptop
        >
          <Stack gap={3}>
            <CustomerTable
              label="Customers, filled"
              customers={customerList}
              hrefFor={() => '#domain'}
            />
            <CustomerTable
              label="Customers, loading"
              customers={[]}
              hrefFor={() => '#domain'}
              loading
            />
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="TimelineItem">
        <State
          id="timelineitem--calls"
          label="TimelineItem: answered with note, missed, voicemail without and with a message, answered by anyone, both call backs"
          components="TimelineItem"
          wide
          laptop
        >
          <ul className="overflow-hidden rounded-lg border border-border-subtle bg-surface-raised">
            {allCalls.map((i) => (
              <TimelineItem key={i.id} item={i} />
            ))}
          </ul>
        </State>
        <State
          id="timelineitem--events"
          label="TimelineItem: all eight event types"
          components="TimelineItem"
          wide
          laptop
        >
          <ul className="overflow-hidden rounded-lg border border-border-subtle bg-surface-raised">
            {allEvents.map((i) => (
              <TimelineItem key={i.id} item={i} />
            ))}
          </ul>
        </State>
        <State
          id="timelineitem--long"
          label="TimelineItem: a long note and a long call note wrap at 68 characters"
          components="TimelineItem"
          wide
          laptop
        >
          <ul className="overflow-hidden rounded-lg border border-border-subtle bg-surface-raised">
            {longTexts.map((i) => (
              <TimelineItem key={i.id} item={i} />
            ))}
          </ul>
        </State>
        <State
          id="timelineitem--unbroken"
          label="TimelineItem and CaseBox: a long link wraps, typed line breaks stay"
          components="TimelineItem CaseBox"
          wide
          laptop
        >
          <Stack gap={4}>
            <TimelineList items={unbrokenTimeline} />
            <CaseBox
              state="open"
              customer={ola}
              owner={tomas}
              viewerId={viewerId}
              waitingSince={waits.m11}
              latestPromise={unbrokenPromise}
              allowedActions={ownedAllowed}
              {...handlers}
              live={false}
            />
            <CaseBox
              state="none"
              customer={marek}
              lastClosed={{
                closedAt: '2026-12-19T15:10:00+01:00',
                closedBy: tomas,
                outcome: unbrokenText,
              }}
              canLogPromise
              canReopen
              {...handlers}
            />
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="TimelineList">
        <State
          id="timelinelist--states"
          label="TimelineList: with divider (earlier muted), no open case (no divider), empty, loading, error"
          components="TimelineList"
          wide
          laptop
        >
          <Stack gap={4}>
            <TimelineList items={petrTimeline} />
            <TimelineList items={petrClosedTimeline} />
            <TimelineList items={[]} />
            <TimelineList items={[]} loading />
            <TimelineList items={[]} error="The server did not answer." onRetry={noop} />
            <TimelineList items={olaTimeline} />
          </Stack>
        </State>
      </ComponentDoc>
      <State
        id="dialogs--open"
        label="The five case dialogs: the buttons open them over the page"
        components="CloseCaseDialog HandoverDialog PromiseDialog NoteDialog CallBackDialog"
        wide
      >
        <Cluster>
          <DialogDemo name="close case dialog">
            {(p) => (
              <CloseCaseDialog
                {...p}
                customerLabel="Anna Kowalska"
                maxLength={LIMITS.outcome}
                onConfirm={() => p.onOpenChange(false)}
              />
            )}
          </DialogDemo>
          <DialogDemo name="hand over dialog">
            {(p) => (
              <HandoverDialog
                {...p}
                customerLabel="Anna Kowalska"
                operators={threeOperators}
                ownerId={tomas.id}
                viewerId={viewerId}
                onConfirm={() => p.onOpenChange(false)}
              />
            )}
          </DialogDemo>
          <DialogDemo name="promise dialog">
            {(p) => (
              <PromiseDialog
                {...p}
                customerLabel="Anna Kowalska"
                opensCase
                maxLength={LIMITS.promise}
                onConfirm={() => p.onOpenChange(false)}
              />
            )}
          </DialogDemo>
          <DialogDemo name="call back dialog">
            {(p) => (
              <CallBackDialog
                {...p}
                customerLabel="Anna Kowalska"
                phoneNumber={anna.phoneNumber}
                maxLength={LIMITS.callNote}
                onConfirm={() => p.onOpenChange(false)}
              />
            )}
          </DialogDemo>
          <DialogDemo name="note dialog">
            {(p) => (
              <NoteDialog
                {...p}
                customerLabel="Anna Kowalska"
                maxLength={LIMITS.note}
                onConfirm={() => p.onOpenChange(false)}
              />
            )}
          </DialogDemo>
        </Cluster>
      </State>
      <ComponentDoc name="CloseCaseDialog">
        <State
          id="closecasedialog--states"
          label="CloseCaseDialog: empty, submitting, error"
          components="CloseCaseDialog"
        >
          <Stack gap={4}>
            <CloseCaseDialog {...dialogBase} maxLength={LIMITS.outcome} onConfirm={noop} />
            <CloseCaseDialog
              {...dialogBase}
              maxLength={LIMITS.outcome}
              onConfirm={noop}
              submitting
            />
            <CloseCaseDialog
              {...dialogBase}
              maxLength={LIMITS.outcome}
              onConfirm={noop}
              error="The case is already closed."
            />
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="HandoverDialog">
        <State
          id="handoverdialog--states"
          label="HandoverDialog: nothing selected, a colleague selected, submitting, error, no one available"
          components="HandoverDialog"
        >
          <Stack gap={4}>
            <HandoverDialog
              {...dialogBase}
              operators={operators}
              ownerId={null}
              viewerId={viewerId}
              onConfirm={noop}
            />
            <HandoverDialog
              {...dialogBase}
              operators={operators}
              ownerId={null}
              viewerId={viewerId}
              initialOperatorId={tomas.id}
              onConfirm={noop}
            />
            <HandoverDialog
              {...dialogBase}
              operators={operators}
              ownerId={null}
              viewerId={viewerId}
              onConfirm={noop}
              submitting
            />
            <HandoverDialog
              {...dialogBase}
              operators={operators}
              ownerId={null}
              viewerId={viewerId}
              onConfirm={noop}
              error="The case was handed over by someone else."
            />
            <HandoverDialog
              {...dialogBase}
              operators={[eva]}
              ownerId={null}
              viewerId={viewerId}
              onConfirm={noop}
            />
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="PromiseDialog">
        <State
          id="promisedialog--states"
          label="PromiseDialog: empty with new-case hint, submitting, error"
          components="PromiseDialog"
        >
          <Stack gap={4}>
            <PromiseDialog {...dialogBase} opensCase maxLength={LIMITS.promise} onConfirm={noop} />
            <PromiseDialog {...dialogBase} maxLength={LIMITS.promise} onConfirm={noop} submitting />
            <PromiseDialog
              {...dialogBase}
              maxLength={LIMITS.promise}
              onConfirm={noop}
              error="The case is closed. Reopen it first."
            />
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="NoteDialog">
        <State
          id="notedialog--states"
          label="NoteDialog: empty, submitting, error"
          components="NoteDialog"
        >
          <Stack gap={4}>
            <NoteDialog {...dialogBase} maxLength={LIMITS.note} onConfirm={noop} />
            <NoteDialog {...dialogBase} maxLength={LIMITS.note} onConfirm={noop} submitting />
            <NoteDialog
              {...dialogBase}
              maxLength={LIMITS.note}
              onConfirm={noop}
              error="The note could not be saved."
            />
          </Stack>
        </State>
      </ComponentDoc>
      <ComponentDoc name="CallBackDialog">
        <State
          id="callbackdialog--states"
          label="CallBackDialog: empty, submitting, error"
          components="CallBackDialog"
          wide
        >
          <Stack gap={4}>
            {[
              {},
              { submitting: true, initialResult: 'answered' as const },
              { error: 'The case is closed.' },
            ].map((state, n) => (
              <CallBackDialog
                key={n}
                {...dialogBase}
                {...state}
                phoneNumber={anna.phoneNumber}
                maxLength={LIMITS.callNote}
                onConfirm={noop}
              />
            ))}
          </Stack>
        </State>
      </ComponentDoc>
    </Group>
  );
}
