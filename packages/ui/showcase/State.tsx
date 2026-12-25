import type { ReactNode } from 'react';
import { PageShell } from '../src';

/** One labelled state. `components` lists the exported components the block covers (checked by the e2e test). */
export function State({
  id,
  label,
  components,
  children,
  wide,
  laptop,
}: {
  id: string;
  label: string;
  components: string;
  children: ReactNode;
  wide?: boolean;
  /** The component is made for a laptop window: on a narrow one it keeps its width and scrolls. */
  laptop?: boolean;
}) {
  return (
    <figure
      id={id}
      data-state={id}
      data-components={components}
      className={wide ? 'flex min-w-0 flex-col gap-2 lg:col-span-2' : 'flex min-w-0 flex-col gap-2'}
    >
      <figcaption className="text-sm wrap-break-word text-text-muted">
        {label}{' '}
        <a href={`#${id}`} className="text-accent underline">
          #{id}
        </a>
      </figcaption>
      <div className={laptop ? 'min-w-0 max-lg:overflow-x-auto' : 'min-w-0'}>
        <div className={laptop ? 'max-lg:w-180' : undefined}>{children}</div>
      </div>
    </figure>
  );
}

/**
 * A page of a given width. Some components have another layout in a page of 1200 px or more, and
 * they follow the width of the page, so both layouts can be shown in any window.
 */
export function PageFrame({ width, children }: { width: 1280 | 1024; children: ReactNode }) {
  return (
    <div
      role="region"
      aria-label={`Page ${width} wide`}
      tabIndex={0}
      className="overflow-x-auto rounded-lg border border-border-strong"
    >
      <div data-page-width={width} className={width === 1280 ? 'w-320' : 'w-256'}>
        <PageShell>{children}</PageShell>
      </div>
    </div>
  );
}

export const stateGrid = 'grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-2';

export function Group({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="flex min-w-0 flex-col gap-4">
      <h2 id={`${id}-h`} className="font-display text-lg font-semibold tracking-tight">
        {title}
      </h2>
      <div className={stateGrid}>{children}</div>
    </section>
  );
}
