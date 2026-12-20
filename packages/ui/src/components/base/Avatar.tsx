import { cn } from '../../lib/cn';

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    (parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '')
  ).toUpperCase();
}

export function Avatar({
  name,
  size = 24,
  className,
}: {
  name: string;
  size?: 24 | 28;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-text-secondary text-text-on-accent text-xs font-semibold',
        size === 24 ? 'size-6' : 'size-7',
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
