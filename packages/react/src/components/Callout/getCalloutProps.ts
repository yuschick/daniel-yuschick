import { cx } from '@package-internal/utils/cx';
import { mergeProps } from '@package-internal/utils/mergeProps';

import {
  CheckIcon,
  CircleAlertIcon,
  InfoIcon,
  TriangleAlertIcon,
} from '@dy/icons/react';

import type { IconComponent } from '../Icon';
import styles from './Callout.module.css';
import type {
  GetCalloutPropsOptions,
  GetCalloutPropsReturn,
} from './Callout.types';

const ICONS = {
  attention: TriangleAlertIcon,
  negative: CircleAlertIcon,
  notice: InfoIcon,
  positive: CheckIcon,
} satisfies Record<GetCalloutPropsOptions['intent'], IconComponent>;

/**
 * Holds the class resolution, the icon for each intent and the prop merging for
 * a Callout (RX-09), which isn't exported from `index.ts`. It's a plain
 * function, not a hook, because it calls no React hook.
 *
 * @param options - The resolved intent and the consumer's remaining attributes.
 * @returns The intent's icon and the finished props for the root `<div>`.
 */
export function getCalloutProps({
  htmlAttributes,
  intent,
}: GetCalloutPropsOptions): GetCalloutPropsReturn {
  const internalProps = {
    className: cx(styles.callout, styles[`intent-${intent}`]),
  } satisfies React.ComponentPropsWithoutRef<'div'>;

  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return { icon: ICONS[intent], rootProps: mergedProps };
}
