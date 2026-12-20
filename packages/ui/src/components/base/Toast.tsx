'use client';

import { Toaster as Sonner, toast } from 'sonner';

export { toast };

export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      closeButton
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-90 items-start gap-3 rounded-md border border-border-subtle bg-surface-raised p-4 text-base text-text-primary shadow-elev-1',
          title: 'font-semibold',
          description: 'text-text-secondary',
          error: 'border-2 border-text-primary',
          closeButton: 'rounded-md p-1 text-text-secondary hover:bg-surface-hover',
        },
      }}
    />
  );
}
