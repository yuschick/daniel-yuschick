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

  const content = (
    <>
      <div aria-hidden="true" className={styles.panel} />
      <div aria-hidden="true" className={styles.mark}>
        <span className={styles.slant} />
        <span className={styles.slant} />
      </div>
      {/* As a JSX tag, lint reads it as a component created during render. */}
      {createElement(textElement, textProps, children)}
      {attributionText !== undefined && (
        <figcaption className={styles.attribution}>
          <Typography as="span" intent="subtle">
            {attributionText}
          </Typography>
        </figcaption>
      )}
    </>
  );

  if (rootElement === 'figure') {
    return (
      <figure ref={externalRef} {...rootProps}>
        {content}
      </figure>
    );
  }

  return (
    <div
      // A cast, because a ref object to any element, which this prop takes for
      // both roots, isn't assignable to one for a div. createElement would take
      // it, but the refs lint rule rejects a ref passed to a function (TS-09).
      ref={externalRef as React.Ref<HTMLDivElement>}
      {...rootProps}
    >
      {content}
    </div>
  );
};
