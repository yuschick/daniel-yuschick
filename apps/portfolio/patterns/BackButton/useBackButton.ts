'use client';

import { useCallback, useSyncExternalStore } from 'react';

import type { UseBackButtonReturn } from './BackButton.types';

/**
 * Whether the tab has a page before this one. The Navigation API answers
 * exactly. Without it, a history longer than this page is the closest guess.
 *
 * @returns `true` if going back would go somewhere.
 */
function readCanGoBack(): boolean {
  const { length } = window.history;

  return 'navigation' in window ? window.navigation.canGoBack : length > 1;
}

/**
 * The server has no history, so its HTML and the first client render agree on
 * not knowing (RX-14).
 *
 * @returns `undefined`.
 */
function readCanGoBackOnServer(): undefined {
  return undefined;
}

/**
 * The answer can't change while the page is open, so there's nothing to
 * subscribe to.
 *
 * @returns An unsubscribe that does nothing.
 */
function subscribe() {
  return () => undefined;
}

/**
 * BackButton's logic (not-found D4).
 *
 * @returns The button's props, and whether there's a page to go back to.
 */
export function useBackButton(): UseBackButtonReturn {
  const canGoBack = useSyncExternalStore<boolean | undefined>(
    subscribe,
    readCanGoBack,
    readCanGoBackOnServer,
  );

  const handleClick = useCallback(() => {
    window.history.back();
  }, []);

  return { buttonProps: { onClick: handleClick }, canGoBack };
}
