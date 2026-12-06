'use client';

import { mergeProps } from '@package-internal/utils/mergeProps';

import { useNavigationContext } from './Navigation';
import styles from './Navigation.module.css';
import type {
  UseNavigationItemOptions,
  UseNavigationItemReturn,
} from './Navigation.types';

/** A path that starts with `/` but not `//`: the only kind that can be current (D13). */
const isRootRelative = (path: string) =>
  path.startsWith('/') && !path.startsWith('//');

/**
 * Drops anything from the first `?` or `#`, then one trailing `/` unless the
 * path is `/` itself. Case and encoding are kept as written (D13).
 */
function normalizePath(path: string): string {
  const pathname = path.split(/[?#]/, 1)[0] ?? '';
  return pathname.length > 1 && pathname.endsWith('/')
    ? pathname.slice(0, -1)
    : pathname;
}

/**
 * `"page"` when the item's `href` is the current path, `"true"` when the
 * current path continues past it at a `/`, and `undefined` otherwise. `/` is
 * never an ancestor, and only root-relative paths compare (D13, D24).
 */
function deriveCurrent({
  currentPath,
  href,
}: {
  currentPath: string;
  href: string;
}): 'page' | 'true' | undefined {
  if (!isRootRelative(href) || !isRootRelative(currentPath)) {
    return undefined;
  }
  const itemPath = normalizePath(href);
  const pagePath = normalizePath(currentPath);
  if (itemPath === pagePath) {
    return 'page';
  }
  if (itemPath !== '/' && pagePath.startsWith(`${itemPath}/`)) {
    return 'true';
  }
  return undefined;
}

/**
 * Holds `Navigation.Item`'s derivation, class resolution and prop merging
 * (RX-09), which isn't exported from `index.ts`. It's a hook because it reads
 * Navigation's Context.
 *
 * @param options - The item's `href` and the consumer's remaining attributes.
 * @returns The finished props for the root and its label `<span>`.
 */
export function useNavigationItem({
  href,
  htmlAttributes,
}: UseNavigationItemOptions): UseNavigationItemReturn {
  const { currentPath } = useNavigationContext('Navigation.Item');

  const internalProps = {
    className: styles.item,
    href,
  } satisfies React.ComponentPropsWithRef<'a'>;

  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return {
    // Set after the merge, so an untyped consumer's aria-current can't
    // override the derived one (D13).
    anchorProps: {
      ...mergedProps,
      'aria-current': deriveCurrent({ currentPath, href }),
    },
    labelProps: { className: styles.label },
  };
}
