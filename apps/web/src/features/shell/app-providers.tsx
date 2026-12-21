'use client';

import { LinkProvider, TimeProvider, Toaster } from '@jstalk/ui';
import type { ReactNode } from 'react';
import { NextLink } from './next-link';
import { ViewerProvider, type Viewer } from './viewer';

/** Time, links, toasts and the viewer for everything under `(app)/`. */
export function AppProviders({
  viewer,
  now,
  timeZone,
  children,
}: {
  viewer: Viewer;
  /** The server's clock as an ISO string, so server and browser render the same first frame. */
  now: string;
  timeZone: string;
  children: ReactNode;
}) {
  return (
    <ViewerProvider viewer={viewer}>
      <TimeProvider now={now} timeZone={timeZone} locale="en-GB">
        <LinkProvider component={NextLink}>
          {children}
          <Toaster />
        </LinkProvider>
      </TimeProvider>
    </ViewerProvider>
  );
}
