import { Link, linkIcon } from '@portfolio-patterns/Link';
import { Fragment } from 'react';

import { Anchor } from '@dy/react';

import { keyInlines } from './keyInlines';
import styles from './RichText.module.css';
import type { RichTextProps } from './RichText.types';

/**
 * Running text, inside whatever element holds it, so it takes that element's
 * type. Emphasis is a native `<em>` (typography D14), and a link is an inline
 * brand Anchor, with the up-right arrow only when it leaves the site (about
 * D4). An article's text also has inline code and strong importance.
 */
export const RichText = function RichText({ text }: RichTextProps) {
  return keyInlines({ text }).map(({ inline, key }) => {
    switch (inline.kind) {
      case 'code':
        return (
          <code className={styles.code} key={key} translate="no">
            {inline.text}
          </code>
        );
      case 'emphasis':
        return <em key={key}>{inline.text}</em>;
      case 'link':
        return (
          <Anchor
            as={Link}
            href={inline.href}
            iconTrailing={linkIcon({ href: inline.href })}
            intent="brand"
            key={key}
            variant="inline"
          >
            {inline.label}
          </Anchor>
        );
      case 'strong':
        return <strong key={key}>{inline.text}</strong>;
      case 'text':
        return <Fragment key={key}>{inline.text}</Fragment>;
    }
  });
};
