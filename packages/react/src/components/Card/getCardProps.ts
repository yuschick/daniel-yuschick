import { cx } from '@package-internal/utils/cx';
import { logger } from '@package-internal/utils/logger';
import { mergeProps } from '@package-internal/utils/mergeProps';
import { Children, Fragment, isValidElement } from 'react';

import styles from './Card.module.css';
import type {
  GetCardMediaPropsOptions,
  GetCardMediaPropsReturn,
  GetCardPartPropsOptions,
  GetCardPartPropsReturn,
  GetCardPropsOptions,
  GetCardPropsReturn,
} from './Card.types';
import { CardActions } from './CardActions';
import { CardContent } from './CardContent';
import { CardMedia } from './CardMedia';
import { CardTitle } from './CardTitle';

const SCOPE = 'Card';
const ORDER = 'Card.Media, Card.Title, Card.Content, Card.Actions';

/** Names a child that isn't a part, for the error message. */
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
 * Validates Card's children (RX-08, D3): Title, Content and Actions are
 * required, Media is optional, each appears once, in the order Media, Title,
 * Content, Actions, and nothing else is a direct child. `null`, `undefined` and
 * booleans are skipped, so parts can be conditional. Each problem goes through
 * `logger.error`, which throws in development and does nothing in production.
 */
function validateChildren(children: React.ReactNode) {
  // Built here, not at module level: the parts import this module, so they
  // aren't initialized yet when it first runs.
  const parts = [
    { component: CardMedia, isRequired: false, name: 'Card.Media' },
    { component: CardTitle, isRequired: true, name: 'Card.Title' },
    { component: CardContent, isRequired: true, name: 'Card.Content' },
    { component: CardActions, isRequired: true, name: 'Card.Actions' },
  ];
  const seen = new Set<number>();
  let lastIndex = -1;

  Children.forEach(children, (child) => {
    if (child === null || child === undefined || typeof child === 'boolean') {
      return;
    }
    const index = isValidElement(child)
      ? parts.findIndex(({ component }) => component === child.type)
      : -1;
    const part = parts[index];
    if (!part) {
      logger.error({
        message: `Card accepts only ${ORDER} as direct children, but found ${describeChild(child)}.`,
        scope: SCOPE,
      });
      return;
    }
    if (seen.has(index)) {
      logger.error({
        message: `${part.name} appears more than once. A Card holds each part once.`,
        scope: SCOPE,
      });
      return;
    }
    if (index < lastIndex) {
      logger.error({
        message: `${part.name} is out of order. A Card's parts go in the order ${ORDER}.`,
        scope: SCOPE,
      });
    }
    seen.add(index);
    lastIndex = Math.max(lastIndex, index);
  });

  for (const [index, { isRequired, name }] of parts.entries()) {
    if (isRequired && !seen.has(index)) {
      logger.error({
        message: `${name} is missing. A Card needs a Card.Title, a Card.Content and a Card.Actions.`,
        scope: SCOPE,
      });
    }
  }
}

/**
 * Holds the child validation, class resolution and prop merging for the Card
 * root (RX-09), which isn't exported from `index.ts`. It's a plain function,
 * not a hook, because it calls no React hook.
 *
 * @param options - The children to validate and the consumer's remaining attributes.
 * @returns The finished props for the root `<div>`.
 */
export function getCardProps({
  children,
  htmlAttributes,
}: GetCardPropsOptions): GetCardPropsReturn {
  validateChildren(children);

  const internalProps = {
    className: styles.card,
  } satisfies React.ComponentPropsWithRef<'div'>;

  // RX-10's internalProps -> mergeProps -> mergedProps flow lives here, not in
  // Card.tsx, because RX-09 moves all prop computation out of the JSX.
  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return { rootProps: mergedProps };
}

/**
 * Resolves Card.Media's classes and merges its props (RX-09). The 16 / 9 ratio
 * is fixed in the CSS, so it sets no inline style (D10).
 *
 * @param options - The resolved `objectFit` and the consumer's remaining attributes.
 * @returns The finished props for Card.Media's `<div>`.
 */
export function getCardMediaProps({
  htmlAttributes,
  objectFit,
}: GetCardMediaPropsOptions): GetCardMediaPropsReturn {
  const internalProps = {
    className: cx(styles.media, styles[`object-fit-${objectFit}`]),
  } satisfies React.ComponentPropsWithRef<'div'>;

  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return { rootProps: mergedProps };
}

/**
 * Resolves the class of Card.Title, Card.Content or Card.Actions and merges its
 * props (RX-09). Each part's class names its element, so it's the part's name.
 *
 * @param options - Which part, and the consumer's remaining attributes.
 * @returns The finished props for the part's `<div>`.
 */
export function getCardPartProps({
  htmlAttributes,
  part,
}: GetCardPartPropsOptions): GetCardPartPropsReturn {
  const internalProps = {
    className: styles[part],
  } satisfies React.ComponentPropsWithRef<'div'>;

  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return { rootProps: mergedProps };
}
