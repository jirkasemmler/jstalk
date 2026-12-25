import type { ReactNode } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../src';
import { componentId, docOf, partsOf, type ComponentName } from './docs';
import { stateGrid } from './State';

function Props({ name }: { name: ComponentName }) {
  const { props, passesTo } = docOf(name);
  const rows = Object.entries(props);
  return (
    <>
      {rows.length ? (
        <div className="overflow-x-auto rounded-lg border border-border-subtle bg-surface-raised">
          <Table aria-label={`Props of ${name}`} className="min-w-160 table-fixed">
            <colgroup>
              <col className="w-44" />
              <col className="w-60" />
              <col className="w-36" />
              <col />
            </colgroup>
            <TableHeader>
              <tr>
                <TableHead>Prop</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Default</TableHead>
                <TableHead>What it does</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {rows.map(([prop, doc]) => (
                <TableRow key={prop}>
                  <TableCell className="align-top font-semibold wrap-break-word">{prop}</TableCell>
                  <TableCell className="align-top text-sm wrap-break-word text-text-secondary">
                    {doc.type}
                  </TableCell>
                  <TableCell className="align-top text-sm wrap-break-word text-text-secondary">
                    {doc.required ? 'required' : (doc.default ?? 'none')}
                  </TableCell>
                  <TableCell className="align-top text-sm">{doc.about}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}
      {rows.length === 0 || passesTo ? (
        <p className="text-sm text-text-muted">
          {rows.length === 0 ? 'No props of its own. ' : ''}
          {passesTo ? `Also takes the attributes of the “${passesTo}” element.` : ''}
        </p>
      ) : null}
    </>
  );
}

/** Name, purpose, live examples and props of one component, then the parts that belong to it. */
export function ComponentDoc({ name, children }: { name: ComponentName; children: ReactNode }) {
  const id = componentId(name);
  return (
    <article
      id={id}
      data-component-doc={name}
      aria-labelledby={`${id}-h`}
      className="flex min-w-0 flex-col gap-4 border-t border-border-strong pt-5 pb-6 lg:col-span-2"
    >
      <div>
        <h3 id={`${id}-h`} className="font-display text-md font-semibold tracking-tight">
          <a href={`#${id}`} className="rounded-sm hover:underline">
            {name}
          </a>
        </h3>
        <p className="mt-1 max-w-prose text-base text-text-secondary">{docOf(name).about}</p>
      </div>
      <div className={stateGrid}>{children}</div>
      <Props name={name} />
      {partsOf(name).map((part) => (
        <section
          key={part}
          id={componentId(part)}
          aria-labelledby={`${componentId(part)}-h`}
          className="flex min-w-0 flex-col gap-2"
        >
          <h4 id={`${componentId(part)}-h`} className="text-base font-semibold">
            {part}
          </h4>
          <p className="max-w-prose text-base text-text-secondary">{docOf(part).about}</p>
          <Props name={part} />
        </section>
      ))}
    </article>
  );
}
