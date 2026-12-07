'use client';

import { createContext, use, useMemo } from 'react';

import { getNavigationProps } from './getNavigationProps';
import type {
  UseNavigationContextReturn,
  NavigationProps,
} from './Navigation.types';
import { NavigationItem } from './NavigationItem';

/** What Navigation shares with its items: the current path (D2, D22). */
export const NavigationContext =
  createContext<UseNavigationContextReturn | null>(null);

/**
 * Navigation's Context, for a part. Without Navigation an item has no current
 * path to compare its `href` with, so it throws (D22).
 *
 * @param part - The part's name, for the error.
 * @returns Navigation's Context value.
 */
export function useNavigationContext(part: string): UseNavigationContextReturn {
  const context = use(NavigationContext);
  if (!context) {
    throw new Error(`${part} must be rendered inside a Navigation.`);
  }
  return context;
}

export const Navigation = function Navigation({
  ref: externalRef,
  children,
  currentPath,
  ...htmlAttributes
}: NavigationProps) {
  const { items, listItemProps, listProps, navProps } = getNavigationProps({
    children,
    htmlAttributes,
  });
  // A stable value, so the items re-render only when the path changes.
  const context = useMemo(() => ({ currentPath }), [currentPath]);

  return (
    <NavigationContext value={context}>
      <nav ref={externalRef} {...navProps}>
        <ul {...listProps}>
          {items.map(({ child, key }) => (
            <li key={key} {...listItemProps}>
              {child}
            </li>
          ))}
        </ul>
      </nav>
    </NavigationContext>
  );
};

Navigation.Item = NavigationItem;
