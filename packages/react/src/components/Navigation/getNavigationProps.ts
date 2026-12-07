import { logger } from '@package-internal/utils/logger';
import { mergeProps } from '@package-internal/utils/mergeProps';
import { Children, Fragment, isValidElement } from 'react';

import styles from './Navigation.module.css';
import type {
  GetNavigationPropsOptions,
  GetNavigationPropsReturn,
} from './Navigation.types';
import { NavigationItem } from './NavigationItem';

const SCOPE = 'Navigation';

/** Names a child that isn't a `Navigation.Item`, for the error message. */
function describeChild(child: React.ReactNode): string {
  if (typeof child === 'string') {
    return `the text "${child}"`;
  }
  if (typeof child === 'number' || typeof child === 'bigint') {
    return `the number ${String(child)}`;
  }
  if (!isValidElement(child)) {
    return 'a value that isn’t an element';
  }
  if (child.type === Fragment) {
    return 'a Fragment';
  }
  if (typeof child.type === 'string') {
    return `<${child.type}>`;
  }
  return typeof child.type === 'function' && child.type.name
    ? `<${child.type.name}>`
    : 'an element';
}

/**
 * Validates Navigation's children (RX-08, D1) and collects them for their
 * `<li>`s: every child must be a `Navigation.Item` element, so each `<li>`
 * holds one link. `null`, `undefined` and booleans are skipped, so items can
 * be conditional. Each problem goes through `logger.error`, which throws in
 * development and does nothing in production. Each item is keyed by its own
 * key, or else its position, as `Children.toArray` keys them; the lint allows
 * only `Children.forEach` (RX-08).
 */
function collectItems(
  children: React.ReactNode,
): GetNavigationPropsReturn['items'] {
  const items: GetNavigationPropsReturn['items'] = [];
  Children.forEach(children, (child, index) => {
    if (child === null || child === undefined || typeof child === 'boolean') {
      return;
    }
    if (!isValidElement(child) || child.type !== NavigationItem) {
      logger.error({
        message: `Navigation accepts only Navigation.Item elements as direct children, but found ${describeChild(child)}.`,
        scope: SCOPE,
      });
    }
    const ownKey = isValidElement(child) ? child.key : null;
    items.push({
      child,
      key: ownKey === null ? `.${String(index)}` : `$${ownKey}`,
    });
  });
  return items;
}

/**
 * Holds the child validation, class resolution and prop merging for
 * Navigation (RX-09), which isn't exported from `index.ts`. It's a plain
 * function, not a hook, because it calls no React hook.
 *
 * @param options - The children to validate and the consumer's remaining attributes.
 * @returns The finished props for the `<nav>`, the `<ul>` and each `<li>`, and the items to wrap.
 */
export function getNavigationProps({
  children,
  htmlAttributes,
}: GetNavigationPropsOptions): GetNavigationPropsReturn {
  const items = collectItems(children);

  const internalProps = {
    className: styles.navigation,
  } satisfies React.ComponentPropsWithRef<'nav'>;

  // RX-10's internalProps -> mergeProps -> mergedProps flow lives here, not in
  // Navigation.tsx, because RX-09 moves all prop computation out of the JSX.
  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return {
    items,
    listItemProps: {},
    // The reset hides the markers of a list with role="list", and the role
    // keeps its list semantics where browsers drop them without markers (D1).
    listProps: { className: styles.list, role: 'list' },
    navProps: mergedProps,
  };
}
