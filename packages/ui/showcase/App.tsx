import { useEffect, useState } from 'react';
import { LinkProvider, TimeProvider, Toaster, TooltipProvider } from '../src';
import { NOW, TIME_ZONE } from './fixtures';
import { Base } from './sections/Base';
import { Domain } from './sections/Domain';
import { renderScreen, Screens, screenNames, type ScreenName } from './sections/Screens';
import { Tokens } from './sections/Tokens';

const nav = [
  ['tokens', 'Tokens'],
  ['base', 'Base components'],
  ['domain', 'Domain components'],
  ['screens', 'Screens'],
] as const;

function useHash(): string {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

export function App() {
  const hash = useHash();
  const m = /^#\/screen\/(.+)$/.exec(hash);
  const screen = m && (screenNames as string[]).includes(m[1]!) ? (m[1] as ScreenName) : null;
  return (
    <TimeProvider now={NOW} timeZone={TIME_ZONE} locale="en-GB">
      <LinkProvider component={(p) => <a {...p} />}>
        <TooltipProvider>
          {screen ? (
            <main data-screen={screen}>{renderScreen(screen)}</main>
          ) : (
            <div className="flex">
              <nav
                aria-label="Showcase sections"
                className="sticky top-0 h-screen w-56 shrink-0 border-r border-border-subtle bg-surface-raised p-5"
              >
                <p className="mb-4 font-display text-md font-bold tracking-tight">
                  JSTalk design system
                </p>
                <ul className="flex flex-col gap-1">
                  {nav.map(([id, label]) => (
                    <li key={id}>
                      <a
                        className="block rounded-md px-2 py-1.5 text-base text-accent hover:bg-surface-selected"
                        href={`#${id}`}
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-sm text-text-muted">
                  Fixed clock 20 Dec 2026, 10:00, Europe/Prague. Single screens at #/screen/
                  {'{name}'}.
                </p>
              </nav>
              <main className="flex min-w-0 flex-1 flex-col gap-12 px-8 py-8">
                <h1 className="font-display text-xl font-semibold tracking-tight">Showcase</h1>
                <Tokens />
                <Base />
                <Domain />
                <Screens />
              </main>
            </div>
          )}
          <Toaster />
        </TooltipProvider>
      </LinkProvider>
    </TimeProvider>
  );
}
