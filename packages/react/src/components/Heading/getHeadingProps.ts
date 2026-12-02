import { cx } from '@package-internal/utils/cx';
import { mergeProps } from '@package-internal/utils/mergeProps';

import styles from './Heading.module.css';
import type {
  GetHeadingPropsOptions,
  GetHeadingPropsReturn,
} from './Heading.types';

/**
 * Holds the class resolution and prop merging for a Heading (RX-09), which
 * isn't exported from `index.ts`. It's a plain function, not a hook, because it
 * calls no React hook.
 *
 * @param options - The resolved props and the consumer's remaining attributes.
 * @returns The finished props for the root heading element.
 */
export function getHeadingProps({
  htmlAttributes,
  intent,
  size,
}: GetHeadingPropsOptions): GetHeadingPropsReturn {
  // Every h1–h6 shares HTMLHeadingElement's props, so 'h1' checks them all.
  const internalProps = {
    className: cx(
      styles.heading,
      styles[`size-${size}`],
      styles[`intent-${intent}`],
    ),
  } satisfies React.ComponentPropsWithRef<'h1'>;

  // RX-10's internalProps -> mergeProps -> mergedProps flow lives here, not in
  // Heading.tsx, because RX-09 moves all prop computation out of the JSX.
  // Heading.tsx spreads the result as the root's single spread, beside its ref.
  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return { rootProps: mergedProps };
}
