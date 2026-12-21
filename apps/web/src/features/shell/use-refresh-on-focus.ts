'use client';

import { useEffect, useRef } from 'react';

/** Calls `refresh` when the window gets focus and when the tab becomes visible. No timers. */
export function useRefreshOnFocus(refresh: () => void): void {
  const latest = useRef(refresh);
  useEffect(() => {
    latest.current = refresh;
  });

  useEffect(() => {
    // Returning to a tab fires both events; one refresh per burst.
    let pending = false;
    const run = () => {
      if (pending) return;
      pending = true;
      queueMicrotask(() =>
        setTimeout(() => {
          pending = false;
          latest.current();
        }, 50),
      );
    };
    const onFocus = () => run();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') run();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
}
