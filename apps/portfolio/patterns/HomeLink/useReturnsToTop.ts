'use client';

import { useEffect, useState } from 'react';

/**
 * Counts the times the reader scrolls at least a full viewport down a page
 * and then back to its top (home-shell D18). Landing at the top of another
 * page doesn't count, and neither does a small scroll near the top.
 *
 * A scroll listener, because CSS can't tell the two apart or count (A11Y-02).
 *
 * @returns How many returns there have been since the header mounted.
 */
export function useReturnsToTop(): number {
  const [returnCount, setReturnCount] = useState(0);

  useEffect(() => {
    let previousScroll = 0;
    // The page the reader has scrolled down, until they reach the top again.
    let scrolledPathname: string | undefined;

    const handleScroll = () => {
      const { innerHeight, location, scrollY } = window;

      // Only crossing the line downward counts, so the scroll up on a new page
      // that opened partway down can't.
      if (previousScroll < innerHeight && scrollY >= innerHeight) {
        scrolledPathname = location.pathname;
      }

      previousScroll = scrollY;

      // Safari's bounce goes past the top, to a negative offset.
      if (scrollY > 0) {
        return;
      }

      // A new page also opens at the top, but at another path.
      if (scrolledPathname === location.pathname) {
        setReturnCount((count) => count + 1);
      }

      scrolledPathname = undefined;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return returnCount;
}
