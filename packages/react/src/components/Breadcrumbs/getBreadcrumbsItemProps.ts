import { mergeProps } from '@package-internal/utils/mergeProps';

import styles from './Breadcrumbs.module.css';
import type {
  GetBreadcrumbsItemPropsOptions,
  GetBreadcrumbsItemPropsReturn,
} from './Breadcrumbs.types';

/**
 * Holds the class resolution and prop merging for Breadcrumbs.Item (RX-09),
 * which isn't exported from `index.ts`. It's a plain function, not a hook,
 * because it calls no React hook.
 *
 * @param options - The consumer's remaining attributes, which go to the `<li>` (D3).
 * @returns The finished props for the `<li>`, and for the link or the current page inside it.
 */
export function getBreadcrumbsItemProps({
  htmlAttributes,
}: GetBreadcrumbsItemPropsOptions): GetBreadcrumbsItemPropsReturn {
  const internalProps = {
    className: styles.item,
  } satisfies React.ComponentPropsWithRef<'li'>;

  // RX-10's internalProps -> mergeProps -> mergedProps flow lives here, not in
  // BreadcrumbsItem.tsx, because RX-09 moves all prop computation out of the JSX.
  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return {
    anchorProps: { intent: 'brand', variant: 'inline' },
    currentProps: { 'aria-current': 'page', className: styles.current },
    itemProps: mergedProps,
  };
}
