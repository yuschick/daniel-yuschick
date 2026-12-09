'use client';

import { useEffect, useRef } from 'react';

import type { UsePopoverReturn } from '@dy/react';

export interface UseCloseOnNavigationOptions {
  /** The current route's path, from `usePathname()`. */
  pathname: string;
  /** The menu's Popover store. */
  store: UsePopoverReturn;
}

/**
 * Closes the menu when the route changes. The header lives in the root
 * layout, which stays mounted across client-side navigation, so an open
 * native popover would stay open over the next page. Comparing with the
 * previous path skips the first render, and covers every way of leaving the
 * page: a menu link, the back button or a swipe.
 *
 * @param options - The current path and the store to close.
 */
export function useCloseOnNavigation({
  pathname,
  store,
}: UseCloseOnNavigationOptions): void {
  const { close } = store;
  const previousPathnameRef = useRef(pathname);

  useEffect(() => {
    if (previousPathnameRef.current === pathname) {
      return;
    }

    previousPathnameRef.current = pathname;
    close();
  }, [close, pathname]);
}
