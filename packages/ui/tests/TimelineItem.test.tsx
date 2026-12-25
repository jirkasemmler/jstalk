import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TimeProvider, TimelineItem, TimelineList, type TimelineItemView } from '../src';
import { allCalls, allEvents, eva, olaTimeline, petrTimeline, tomas } from '../showcase/fixtures';

const wrap = (item: TimelineItemView) => (
  <TimeProvider now="2026-12-20T10:00:00+01:00">
    <ul>
      <TimelineItem item={item} />
    </ul>
  </TimeProvider>
);

describe('AC6 TimelineItem', () => {
  const expected: Record<string, string> = {
    opened: 'Case opened',
    call_joined: 'Another call joined the case',
    taken: `${eva.name} took ownership`,
    promise: `${eva.name} promised: check whether the chairs fit under the table`,
    note: `${eva.name} noted: Customer prefers a call after 14:00`,
    handed_over: `${eva.name} handed over to ${tomas.name}`,
    closed: `${eva.name} closed the case: Delivery date confirmed by phone`,
    reopened: `${eva.name} reopened the case`,
  };
  it.each(allEvents.map((e) => [e.kind === 'event' ? e.event.type : '', e] as const))(
    'event %s',
    (type, item) => {
      render(wrap(item));
      expect(screen.getByText(expected[type]!)).toBeInTheDocument();
    },
  );

  it('closing without an outcome has no colon', () => {
    render(
      wrap({
        kind: 'event',
        id: 'x',
        at: '2026-12-20T09:00:00+01:00',
        section: 'open_case',
        event: { type: 'closed', operator: eva, targetOperator: null, text: null },
      }),
    );
    expect(screen.getByText(`${eva.name} closed the case`)).toBeInTheDocument();
  });

  it('answered call shows duration, operator and note; missed shows no duration', () => {
    render(wrap(allCalls[0]!));
    expect(screen.getByText('Answered')).toBeInTheDocument();
    expect(screen.getByText(`18 s, ${eva.name}`)).toBeInTheDocument();
    expect(screen.getByText('“call me in 15 min”')).toBeInTheDocument();
  });

  it('missed call shows no duration', () => {
    render(wrap(allCalls[1]!));
    expect(screen.getByText('Missed')).toBeInTheDocument();
    expect(screen.queryByText(/\d+ (s|min)/)).toBeNull();
  });
});

describe('TimelineList divider and muting', () => {
  it('draws the divider only when both sections exist and mutes earlier items', () => {
    const { container } = render(
      <TimeProvider now="2026-12-20T10:00:00+01:00">
        <TimelineList items={olaTimeline} />
      </TimeProvider>,
    );
    expect(screen.getByRole('separator')).toHaveTextContent('Earlier');
    expect(container.querySelectorAll('li.bg-surface-canvas')).toHaveLength(1);
  });
  it('has no divider and no muting when nothing is open', () => {
    const { container } = render(
      <TimeProvider now="2026-12-20T10:00:00+01:00">
        <TimelineList items={petrTimeline.map((i) => ({ ...i, section: 'earlier' as const }))} />
      </TimeProvider>,
    );
    expect(screen.queryByRole('separator')).toBeNull();
    expect(container.querySelectorAll('li.bg-surface-canvas')).toHaveLength(0);
  });
  it('shows empty, loading and error states', () => {
    const { rerender } = render(<TimelineList items={[]} />);
    expect(screen.getByText('No calls yet.')).toBeInTheDocument();
    rerender(<TimelineList items={[]} error="Down." />);
    expect(screen.getByText('Down.')).toBeInTheDocument();
  });
});

describe('TimelineItem call backs and answered by anyone (spec 4.3, AC10)', () => {
  const byId = (id: string) => allCalls.find((c) => c.id === id)!;

  it('shows an answered call back with operator and note', () => {
    render(wrap(byId('c-back')));
    expect(screen.getByText('Call back, answered')).toBeInTheDocument();
    expect(screen.getByText(eva.name)).toBeInTheDocument();
    expect(screen.getByText('“sent her the price”')).toBeInTheDocument();
  });

  it('shows an unanswered call back, not as a missed or incoming call', () => {
    render(wrap(byId('c-noans')));
    expect(screen.getByText('Call back, no answer')).toBeInTheDocument();
    expect(screen.getByText(tomas.name)).toBeInTheDocument();
    expect(screen.queryByText(/^(Missed|Answered|No answer)$/)).toBeNull();
  });

  it('an incoming answered call without an operator shows the duration only', () => {
    render(wrap(byId('c-any')));
    expect(screen.getByText('Answered')).toBeInTheDocument();
    expect(screen.getByText('2 min')).toBeInTheDocument();
    expect(screen.getByRole('listitem').textContent).not.toContain(',');
  });
});
