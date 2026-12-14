import { cx } from '@package-internal/utils/cx';
import { mergeProps } from '@package-internal/utils/mergeProps';

import styles from './Badge.module.css';
import type { GetBadgePropsOptions, GetBadgePropsReturn } from './Badge.types';

/**
 * Holds the class resolution and prop merging for a Badge (RX-09), which isn't
 * exported from `index.ts`. It's a plain function, not a hook, because it calls
 * no React hook.
 *
 * @param options - The resolved intent and the consumer's remaining attributes.
 * @returns The finished props for the root `<span>`.
 */
export function getBadgeProps({
  htmlAttributes,
  intent,
}: GetBadgePropsOptions): GetBadgePropsReturn {
  const internalProps = {
    className: cx(styles.badge, styles[`intent-${intent}`]),
  } satisfies React.ComponentPropsWithoutRef<'span'>;

  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return { rootProps: mergedProps };
}
