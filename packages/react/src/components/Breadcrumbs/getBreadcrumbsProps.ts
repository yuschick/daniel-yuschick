import { logger } from '@package-internal/utils/logger';
import { mergeProps } from '@package-internal/utils/mergeProps';
import { Children, isValidElement } from 'react';

import styles from './Breadcrumbs.module.css';
import type {
  BreadcrumbsItemProps,
  GetBreadcrumbsPropsOptions,
  GetBreadcrumbsPropsReturn,
} from './Breadcrumbs.types';
import { BreadcrumbsItem } from './BreadcrumbsItem';

const SCOPE = 'Breadcrumbs';

/**
 * Checks Breadcrumbs' children (RX-08, D8): each is a `Breadcrumbs.Item`, and
 * only the last can be the current page, which is the item with no `href`.
 * `null`, `undefined` and booleans are skipped, so items can be conditional.
 * Each problem goes through `logger.error`, which throws in development and
 * does nothing in production.
 */
function validateChildren(children: React.ReactNode) {
  let hasCurrentPage = false;

  Children.forEach(children, (child) => {
    if (child === null || child === undefined || typeof child === 'boolean') {
      return;
    }
    if (
      !isValidElement<BreadcrumbsItemProps>(child) ||
      child.type !== BreadcrumbsItem
    ) {
      logger.error({
        message:
          'Breadcrumbs accepts only Breadcrumbs.Item elements as direct children.',
        scope: SCOPE,
      });
      return;
    }
    if (hasCurrentPage) {
      logger.error({
        message:
          'Only the last Breadcrumbs.Item can be the current page, so every item before it needs an href.',
        scope: SCOPE,
      });
    }
    hasCurrentPage = child.props.href === undefined;
  });
}

/**
 * Holds the child validation, class resolution and prop merging for the
 * Breadcrumbs root (RX-09), which isn't exported from `index.ts`. It's a plain
 * function, not a hook, because it calls no React hook.
 *
 * @param options - The landmark's name, the children to check and the consumer's remaining attributes.
 * @returns The finished props for the `<nav>` and the `<ol>`.
 */
export function getBreadcrumbsProps({
  ariaLabel,
  children,
  htmlAttributes,
}: GetBreadcrumbsPropsOptions): GetBreadcrumbsPropsReturn {
  validateChildren(children);

  const internalProps = {
    'aria-label': ariaLabel,
  } satisfies React.ComponentPropsWithRef<'nav'>;

  // RX-10's internalProps -> mergeProps -> mergedProps flow lives here, not in
  // Breadcrumbs.tsx, because RX-09 moves all prop computation out of the JSX.
  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return {
    // The reset hides the numbers of a list with role="list", and the role
    // keeps its list semantics in Safari (Anatomy).
    listProps: { className: styles.list, role: 'list' },
    navProps: mergedProps,
  };
}
