import { createElement } from 'react';

import { Typography } from '../Typography';
import styles from './Blockquote.module.css';
import type { BlockquoteProps } from './Blockquote.types';
import { getBlockquoteProps } from './getBlockquoteProps';

/**
 * A line set apart from the text beside the brand's angled panel. With an
 * `attribution` it's a quotation: someone else's words and who said them.
 * Without one it's a line pulled from the surrounding text, so it isn't
 * announced as a quotation.
 *
 * Use at most one or two in an article, and keep a pulled line word for word.
 * Pass plain `<p>` elements, because a Typography would bring its own size, and
 * `lang` for a quotation in another language. For a status message or a note,
 * use Callout.
 *
 * @example
 * <Blockquote attribution="Bob Burns">
 *   <p>Don’t talk about it. Be about it.</p>
 * </Blockquote>
 */
export const Blockquote = function Blockquote({
  ref: externalRef,
  attribution,
  children,
  ...htmlAttributes
}: BlockquoteProps) {
  const { attributionText, rootElement, rootProps, textElement, textProps } =
    getBlockquoteProps({ attribution, htmlAttributes });

  // createElement, not JSX, as in Typography: React.Ref<HTMLElement> doesn't fit
  // a JSX tag that's a union of elements without a cast (TS-09).
  return createElement(
    rootElement,
    { ...rootProps, ref: externalRef },
    <>
      <div aria-hidden="true" className={styles.panel} />
      <div aria-hidden="true" className={styles.mark}>
        <span className={styles.slant} />
        <span className={styles.slant} />
      </div>
      {createElement(textElement, textProps, children)}
      {attributionText !== undefined && (
        <figcaption className={styles.attribution}>
          <Typography as="span" intent="subtle">
            {attributionText}
          </Typography>
        </figcaption>
      )}
    </>,
  );
};
