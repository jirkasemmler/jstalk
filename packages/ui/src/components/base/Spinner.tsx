import { cn } from '../../lib/cn';
import { Icon } from './Icon';

export function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <span className={cn('inline-flex motion-safe:animate-spin', className)} role="presentation">
      <Icon name="spinner" size={size} />
    </span>
  );
}
