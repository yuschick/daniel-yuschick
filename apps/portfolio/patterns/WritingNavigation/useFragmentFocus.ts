'use client';

import { useEffect } from 'react';

export interface UseFragmentFocusOptions {
  /** The current URL's path, as `usePathname()` returns it. */
  pathname: string;
}

/**
 * Focuses the URL fragment's target after a client navigation. A browser does
 * this on a full page load, but Next only scrolls to it, so a keyboard or
 * screen reader user would stay where the clicked link was (writing D7).
 * The target must be focusable. Without a fragment, focus stays put.
 */
export function useFragmentFocus({ pathname }: UseFragmentFocusOptions): void {
  useEffect(() => {
    const fragment = window.location.hash.slice(1);

    if (fragment !== '') {
      // Next has already scrolled it into view
      document.getElementById(fragment)?.focus({ preventScroll: true });
    }
  }, [pathname]);
}
