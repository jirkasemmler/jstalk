'use client';

import { createContext, useContext, type ReactNode } from 'react';

export interface Viewer {
  id: string;
  name: string;
}

const ViewerContext = createContext<Viewer | null>(null);

export function ViewerProvider({ viewer, children }: { viewer: Viewer; children: ReactNode }) {
  return <ViewerContext.Provider value={viewer}>{children}</ViewerContext.Provider>;
}

/** The signed-in operator. Pass `id` as `viewerId` to `@jstalk/ui` components. */
export function useViewer(): Viewer {
  const viewer = useContext(ViewerContext);
  if (!viewer) throw new Error('useViewer must be used inside AppProviders.');
  return viewer;
}
