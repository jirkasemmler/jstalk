import type { ReactNode } from 'react';

/** One labelled state. `components` lists the exported components the block covers (checked by the e2e test). */
export function State({
  id,
  label,
  components,
  children,
  wide,
}: {
  id: string;
  label: string;
  components: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <figure
      id={id}
      data-state={id}
      data-components={components}
      className={wide ? 'col-span-2 flex flex-col gap-2' : 'flex flex-col gap-2'}
    >
      <figcaption className="text-sm text-text-muted">
        {label}{' '}
        <a href={`#${id}`} className="text-accent underline">
          #{id}
        </a>
      </figcaption>
      <div className="min-w-0">{children}</div>
    </figure>
  );
}

export function Group({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="flex flex-col gap-4">
      <h2 id={`${id}-h`} className="font-display text-lg font-semibold tracking-tight">
        {title}
      </h2>
      <div className="grid grid-cols-2 gap-x-8 gap-y-6">{children}</div>
    </section>
  );
}
