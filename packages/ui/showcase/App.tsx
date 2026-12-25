import { useEffect, useState } from 'react';
import { cn, LinkProvider, TimeProvider, Toaster, TooltipProvider } from '../src';
import { componentId, docOf, groups, mainComponents, type GroupName } from './docs';
import { NOW, TIME_ZONE } from './fixtures';
import { Base } from './sections/Base';
import { Domain } from './sections/Domain';
import { Providers } from './sections/Providers';
import { Tokens } from './sections/Tokens';

const tokenLinks = [
  ['tokens--colour', 'Colour'],
  ['tokens--contrast', 'Contrast'],
  ['tokens--wait-scale', 'Wait scale'],
  ['tokens--type', 'Type'],
  ['tokens--spacing', 'Spacing'],
  ['tokens--shape', 'Radius, shadow, motion'],
] as const;

type NavPart = { title: string; links: ReadonlyArray<readonly [id: string, label: string]> };
type NavSection = { id: string; title: string; parts: NavPart[] };

const componentParts = (names: readonly GroupName[]): NavPart[] =>
  names.map((group) => ({
    title: group,
    links: mainComponents
      .filter((name) => docOf(name).group === group)
      .map((name) => [componentId(name), name] as const),
  }));

const nav: NavSection[] = [
  { id: 'tokens', title: 'Tokens', parts: [{ title: '', links: tokenLinks }] },
  { id: 'base', title: 'Base components', parts: componentParts(groups.base) },
  { id: 'domain', title: 'Domain components', parts: componentParts(groups.domain) },
  {
    id: 'providers',
    title: 'Providers',
    parts: [{ ...componentParts(['Providers'])[0]!, title: '' }],
  },
];

function useHash(): string {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

function Nav({ hash }: { hash: string }) {
  const link = (id: string, label: string, className: string) => (
    <a
      href={`#${id}`}
      aria-current={hash === `#${id}` ? 'true' : undefined}
      className={cn(
        'block rounded-md px-2 py-1 hover:bg-surface-selected aria-current:bg-surface-selected',
        className,
      )}
    >
      {label}
    </a>
  );
  return (
    <nav
      aria-label="Showcase sections"
      className="max-h-72 shrink-0 overflow-y-auto border-b border-border-subtle bg-surface-raised p-5 lg:sticky lg:top-0 lg:h-screen lg:max-h-none lg:w-56 lg:border-r lg:border-b-0"
    >
      <p className="mb-4 px-2 font-display text-md font-bold tracking-tight">
        JSTalk design system
      </p>
      <ul className="flex flex-col gap-4">
        {nav.map((section) => (
          <li key={section.id}>
            {link(section.id, section.title, 'text-base font-semibold text-text-primary')}
            {section.parts.map((part) => (
              <div key={part.title}>
                {part.title ? (
                  <p className="mt-2 px-2 text-xs text-text-muted">{part.title}</p>
                ) : null}
                <ul>
                  {part.links.map(([id, label]) => (
                    <li key={id}>{link(id, label, 'text-sm text-accent')}</li>
                  ))}
                </ul>
              </div>
            ))}
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Overview({ hash }: { hash: string }) {
  useEffect(() => {
    // Some examples take the focus on mount, which scrolls to them. Go where the link points.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, []);
  return (
    <div className="flex flex-col lg:flex-row">
      <Nav hash={hash} />
      <main className="flex min-w-0 flex-1 flex-col gap-12 px-5 py-8 lg:px-8">
        <div>
          <h1 className="font-display text-xl font-semibold tracking-tight">Showcase</h1>
          <p className="mt-2 max-w-prose text-base text-text-secondary">
            Every token and component of @jstalk/ui, with live examples and props. All data is made
            up, and the clock is fixed to 20 Dec 2026, 10:00 in Prague.
          </p>
        </div>
        <Tokens />
        <Base />
        <Domain />
        <Providers />
      </main>
    </div>
  );
}

export function App() {
  const hash = useHash();
  return (
    <TimeProvider now={NOW} timeZone={TIME_ZONE} locale="en-GB">
      <LinkProvider component={(p) => <a {...p} />}>
        <TooltipProvider>
          <Overview hash={hash} />
          <Toaster />
        </TooltipProvider>
      </LinkProvider>
    </TimeProvider>
  );
}
