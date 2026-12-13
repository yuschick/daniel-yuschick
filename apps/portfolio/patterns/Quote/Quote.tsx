import { cx } from '@portfolio-utils/cx';

import { Typography } from '@dy/react';

import styles from './Quote.module.css';
import type { QuoteProps } from './Quote.types';

/**
 * A line set apart beside the hero's angled panel. With an attribution it's a
 * quotation: a `figure` holding a `blockquote` and who said it. Without one
 * it's the article's own text, so it stays plain paragraphs (article D19).
 */
export const Quote = function Quote({ attribution, children }: QuoteProps) {
  const isQuotation = attribution !== undefined;
  const Root = isQuotation ? 'figure' : 'div';
  const Text = isQuotation ? 'blockquote' : 'div';

  return (
    <div className={styles.frame}>
      <Root className={styles.quote}>
        <div aria-hidden="true" className={styles.decoration}>
          <div className={styles.panel} />
          <div className={styles.mark}>
            <span className={styles.slant} />
            <span className={styles.slant} />
          </div>
        </div>
        <div className={cx('stack', styles.content)}>
          <Text
            className={cx('stack', styles.text)}
            data-quotation={isQuotation ? 'true' : undefined}
          >
            {children}
          </Text>
          {isQuotation && (
            <Typography as="figcaption" intent="subtle" size="m">
              {attribution}
            </Typography>
          )}
        </div>
      </Root>
    </div>
  );
};
