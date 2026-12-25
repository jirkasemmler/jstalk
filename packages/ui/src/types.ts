/**
 * View types. They are structurally identical to the schemas of the same name in
 * docs/specs/1-contract.md section 2.4, so API objects pass straight in, but this
 * package does not import the contract package.
 */
export type CallType = 'answered' | 'missed' | 'voicemail' | 'no_answer';
export type OpenReason = 'missed' | 'voicemail' | 'promise';
export type CaseEventType =
  'opened' | 'call_joined' | 'taken' | 'promise' | 'note' | 'handed_over' | 'closed' | 'reopened';
export type WaitLevel = 'neutral' | 'warning' | 'urgent';

export type OperatorRef = { id: string; name: string };
export type CustomerRef = {
  id: string;
  phoneNumber: string;
  name: string | null;
};
export type CasePromise = {
  text: string;
  operator: OperatorRef;
  createdAt: string;
};
export type AllowedActions = {
  take: boolean;
  handOver: boolean;
  close: boolean;
  addNote: boolean;
  logPromise: boolean;
  reopen: boolean;
  callBack: boolean;
};
export type TimelineItemView =
  | {
      kind: 'call';
      id: string;
      at: string;
      section: 'open_case' | 'earlier';
      call: {
        direction: 'incoming' | 'outgoing';
        type: CallType;
        durationSeconds: number | null;
        operator: OperatorRef | null;
        note: string | null;
      };
    }
  | {
      kind: 'event';
      id: string;
      at: string;
      section: 'open_case' | 'earlier';
      event: {
        type: CaseEventType;
        operator: OperatorRef | null;
        targetOperator: OperatorRef | null;
        text: string | null;
      };
    };
