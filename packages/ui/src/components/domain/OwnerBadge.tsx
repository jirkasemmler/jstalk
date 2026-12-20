import { cn } from '../../lib/cn';
import { Avatar } from '../base/Avatar';
import { Icon } from '../base/Icon';
import type { OperatorRef } from '../../types';

export function OwnerBadge({
  owner,
  viewerId,
  size = 'md',
  className,
}: {
  owner: OperatorRef | null;
  viewerId: string;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const state = owner === null ? 'unowned' : owner.id === viewerId ? 'mine' : 'colleague';
  const base = cn(
    'inline-flex max-w-full items-center gap-1.5 rounded-sm font-semibold',
    size === 'sm' ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-1 text-sm',
    className,
  );
  if (state === 'unowned') {
    return (
      <span
        data-owner="unowned"
        className={cn(
          base,
          'border border-dashed border-border-strong bg-surface-raised text-text-primary',
        )}
      >
        <Icon name="unowned" size={14} />
        Nobody
      </span>
    );
  }
  if (state === 'mine') {
    return (
      <span data-owner="mine" className={cn(base, 'bg-surface-selected text-accent')}>
        <Icon name="user" size={14} />
        You
      </span>
    );
  }
  return (
    <span
      data-owner="colleague"
      title={owner!.name}
      className={cn(base, 'bg-surface-sunken text-text-secondary')}
    >
      <Avatar name={owner!.name} size={24} />
      <span className="truncate">{owner!.name}</span>
    </span>
  );
}
