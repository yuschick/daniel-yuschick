import { cx } from '@package-internal/utils/cx';
import { mergeProps } from '@package-internal/utils/mergeProps';

import styles from './Typography.module.css';
import type {
  GetTypographyPropsOptions,
  GetTypographyPropsReturn,
  TypographyRootProps,
} from './Typography.types';

/**
 * Holds the class resolution and prop merging for a Typography (RX-09), which
 * isn't exported from `index.ts`. It's a plain function, not a hook, because it
 * calls no React hook.
 *
 * @param options - The resolved props and the consumer's remaining attributes.
 * @returns The finished props for the root element.
 */
export function getTypographyProps({
  casing,
  dateTime,
  htmlAttributes,
  intent,
  size,
  weight,
}: GetTypographyPropsOptions): GetTypographyPropsReturn {
  const internalProps = {
    className: cx(
      styles.typography,
      styles[`size-${size}`],
      styles[`weight-${weight}`],
      styles[`casing-${casing}`],
      styles[`intent-${intent}`],
    ),
    dateTime,
  } satisfies TypographyRootProps;

  // RX-10's internalProps -> mergeProps -> mergedProps flow lives here, not in
  // Typography.tsx, because RX-09 moves all prop computation out of the render.
  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return { rootProps: mergedProps };
}
