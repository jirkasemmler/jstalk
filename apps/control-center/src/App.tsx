import { MAX_CALL_DURATION_SECONDS, TEXT_LIMITS } from '@jstalk/contract';
import type { OperatorRef, RecordCallRequest } from '@jstalk/contract';
import {
  Alert,
  AppHeader,
  Badge,
  Button,
  DemoBand,
  DemoPanel,
  Field,
  Input,
  PageHeader,
  PageShell,
  Select,
  Textarea,
  Toaster,
  toast,
} from '@jstalk/ui';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ApiError, listOperators, NetworkError, recordCall } from './api';
import { loadConfig } from './config';

type CallType = 'missed' | 'answered' | 'voicemail';
type Operators =
  { status: 'loading' } | { status: 'ready'; list: OperatorRef[] } | { status: 'error' };
type FieldErrors = { from?: string; operator?: string; duration?: string };
type Banner = 'api-key' | 'network' | null;

const LABELS: Record<CallType, string> = {
  missed: 'Missed call',
  answered: 'Answered call',
  voicemail: 'Voicemail',
};
const FROM_ERROR = 'Enter a number with 6 to 15 digits, optionally starting with +.';
const ANSWERED_ONLY = 'Answered calls only';
/** The select rejects an empty value, so "Anyone" needs its own. It is never sent. */
const ANYONE = '__anyone__';
/** Keeps the call buttons on screen in a 1024x768 window. Both can still be dragged taller. */
const SHORT_TEXTAREA = 'h-14 min-h-14';

export function App() {
  const config = useMemo(() => loadConfig(), []);
  const [from, setFrom] = useState('');
  const [operatorId, setOperatorId] = useState(ANYONE);
  const [duration, setDuration] = useState('');
  const [note, setNote] = useState('');
  const [voicemail, setVoicemail] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner>(null);
  const [pending, setPending] = useState<CallType | null>(null);
  const [operators, setOperators] = useState<Operators>({ status: 'loading' });
  const inFlight = useRef(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    listOperators(config).then(
      (list) => {
        if (!current) return;
        setOperators({ status: 'ready', list });
        setOperatorId((id) => (list.some((o) => o.id === id) ? id : ANYONE));
      },
      () => {
        if (current) setOperators({ status: 'error' });
      },
    );
    return () => {
      current = false;
    };
  }, [config, attempt]);

  function loadOperators() {
    setOperators({ status: 'loading' });
    setAttempt((n) => n + 1);
  }

  const operatorList = operators.status === 'ready' ? operators.list : [];

  function clearError(field: keyof FieldErrors) {
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function submit(type: CallType) {
    if (inFlight.current) return;
    const next: FieldErrors = {};
    if (from.trim() === '') next.from = 'Enter a phone number.';
    const seconds = duration.trim() === '' ? NaN : Number(duration);
    if (type === 'answered') {
      if (!Number.isInteger(seconds) || seconds < 0 || seconds > MAX_CALL_DURATION_SECONDS) {
        next.duration = `Enter whole seconds from 0 to ${MAX_CALL_DURATION_SECONDS}.`;
      }
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const trimmedNote = note.trim();
    const message = voicemail.trim();
    const body: RecordCallRequest =
      type === 'answered'
        ? {
            type,
            from,
            ...(operatorId === ANYONE ? {} : { operatorId }),
            durationSeconds: seconds,
            ...(trimmedNote ? { note: trimmedNote } : {}),
          }
        : type === 'voicemail'
          ? { type, from, ...(message ? { note: message } : {}) }
          : { type, from };

    inFlight.current = true;
    setPending(type);
    setBanner(null);
    try {
      const result = await recordCall(config, body);
      toast.success(`${LABELS[type]} from ${result.customer.phoneNumber} recorded.`);
      // Each text is cleared only by the call that sends it.
      if (type === 'answered') setNote('');
      if (type === 'voicemail') setVoicemail('');
    } catch (error) {
      handleFailure(error);
    } finally {
      inFlight.current = false;
      setPending(null);
    }
  }

  function handleFailure(error: unknown) {
    if (error instanceof NetworkError) return setBanner('network');
    if (!(error instanceof ApiError)) return void toast.error('Something went wrong. Try again.');
    if (error.status === 401) return setBanner('api-key');
    if (error.status === 400 && error.code === 'validation_error') {
      const onFrom = error.issues.some((issue) => issue.path?.[0] === 'from');
      if (onFrom) return setErrors({ from: FROM_ERROR });
    }
    if (error.status === 422 && error.code === 'unknown_operator') {
      setErrors({ operator: 'That operator no longer exists. Choose another.' });
      setOperatorId(ANYONE);
      return loadOperators();
    }
    toast.error(error.message ? `${error.status}: ${error.message}` : `Error ${error.status}`);
  }

  const busy = pending !== null;
  const where = config.apiBaseUrl || 'this site';

  return (
    <>
      <DemoBand>Demo tool: plays the phone system, not part of the operator app</DemoBand>
      <AppHeader variant="demo" />
      <PageShell>
        <PageHeader title="JSTalk control center" badge={<Badge variant="demo">Demo</Badge>} />

        <DemoPanel>
          {banner === 'api-key' ? (
            <Alert>
              The operator app rejected the API key. Check <code>CONTROL_CENTER_API_KEY</code>.
            </Alert>
          ) : null}
          {banner === 'network' ? (
            <Alert>Can&apos;t reach the operator app at {where}.</Alert>
          ) : null}

          <Field label="From number" required error={errors.from}>
            <Input
              type="tel"
              autoComplete="off"
              placeholder="+48601234567"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                clearError('from');
              }}
            />
          </Field>

          {operators.status === 'error' ? (
            <Alert
              action={
                <Button variant="secondary" size="sm" onClick={() => loadOperators()}>
                  Retry
                </Button>
              }
            >
              Couldn&apos;t load the operators.
            </Alert>
          ) : null}
          <Field label="Operator" hint={ANSWERED_ONLY} error={errors.operator}>
            <Select
              options={[
                { value: ANYONE, label: 'Anyone' },
                ...operatorList.map((o) => ({ value: o.id, label: o.name })),
              ]}
              value={operatorId}
              onValueChange={(value) => {
                setOperatorId(value);
                clearError('operator');
              }}
            />
          </Field>

          <Field label="Duration (s)" hint={ANSWERED_ONLY} error={errors.duration}>
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_CALL_DURATION_SECONDS}
              step={1}
              placeholder="45"
              value={duration}
              onChange={(e) => {
                setDuration(e.target.value);
                clearError('duration');
              }}
            />
          </Field>

          <Field
            label="Note"
            hint={ANSWERED_ONLY}
            counter={`${note.length} / ${TEXT_LIMITS.callNote}`}
          >
            <Textarea
              className={SHORT_TEXTAREA}
              maxLength={TEXT_LIMITS.callNote}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </Field>

          <Field
            label="Voicemail message"
            hint="Voicemail only"
            counter={`${voicemail.length} / ${TEXT_LIMITS.callNote}`}
          >
            <Textarea
              className={SHORT_TEXTAREA}
              maxLength={TEXT_LIMITS.callNote}
              value={voicemail}
              onChange={(e) => setVoicemail(e.target.value)}
            />
          </Field>

          <div className="flex flex-wrap gap-3">
            {(['missed', 'answered', 'voicemail'] as const).map((type) => (
              <Button
                key={type}
                tone={type}
                icon={type}
                disabled={busy}
                loading={pending === type}
                onClick={() => void submit(type)}
              >
                {LABELS[type]}
              </Button>
            ))}
          </div>
        </DemoPanel>
      </PageShell>
      <Toaster />
    </>
  );
}
