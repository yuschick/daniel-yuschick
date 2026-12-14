import { mergeProps } from '@package-internal/utils/mergeProps';

import styles from './Blockquote.module.css';
import type {
  GetBlockquotePropsOptions,
  GetBlockquotePropsReturn,
} from './Blockquote.types';

/**
 * Holds the elements, the trimmed attribution, the classes and the prop merging
 * for a Blockquote (RX-09), which isn't exported from `index.ts`. It's a plain
 * function, not a hook, because it calls no React hook.
 *
 * @param options - The attribution and the consumer's remaining attributes.
 * @returns The elements to render, the attribution's text, if it has any, and
 * the finished props for the root and the text.
 */
export function getBlockquoteProps({
  attribution,
  htmlAttributes,
}: GetBlockquotePropsOptions): GetBlockquotePropsReturn {
  const trimmedAttribution = attribution?.trim();
  const attributionText =
    trimmedAttribution === '' ? undefined : trimmedAttribution;
  // Only someone else's words are a quotation, not the article's own line (D1).
  const isQuotation = attributionText !== undefined;

  const internalProps = {
    className: styles.blockquote,
  } satisfies React.HTMLAttributes<HTMLElement>;

  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return {
    attributionText,
    rootElement: isQuotation ? 'figure' : 'div',
    rootProps: mergedProps,
    textElement: isQuotation ? 'blockquote' : 'div',
    textProps: {
      className: styles.text,
      'data-quotation': isQuotation ? 'true' : undefined,
    },
  };
}
