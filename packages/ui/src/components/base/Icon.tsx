import {
  ArrowLeft,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  CircleDashed,
  Info,
  LoaderCircle,
  PhoneIncoming,
  PhoneMissed,
  PhoneOff,
  PhoneOutgoing,
  UserRound,
  Voicemail,
  X,
  type LucideProps,
} from 'lucide-react';

const icons = {
  answered: PhoneIncoming,
  missed: PhoneMissed,
  voicemail: Voicemail,
  outgoing: PhoneOutgoing,
  noAnswer: PhoneOff,
  unowned: CircleDashed,
  user: UserRound,
  alert: CircleAlert,
  success: CircleCheck,
  info: Info,
  check: Check,
  close: X,
  back: ArrowLeft,
  chevronDown: ChevronDown,
  spinner: LoaderCircle,
} as const;

export type IconName = keyof typeof icons;

export function Icon({
  name,
  size = 16,
  label,
  ...rest
}: { name: IconName; size?: number; label?: string } & Omit<LucideProps, 'size'>) {
  const Component = icons[name];
  return (
    <Component
      size={size}
      strokeWidth={2}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      {...rest}
    />
  );
}
