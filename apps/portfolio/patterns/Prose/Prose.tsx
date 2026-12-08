import { Link, linkIcon } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';
import { Fragment } from 'react';

import { Anchor, Typography } from '@dy/react';

import { keyParagraphs } from './keyParagraphs';
import styles from './Prose.module.css';
import type { ProseProps } from './Prose.types';

/**
 * Running text from segments (about D2): one paragraph per entry. Text
 * renders as written, emphasis as a native `<em>` that keeps the paragraph's
 * type (typography D14), and a link as an inline brand Anchor, with the
 * up-right arrow only when it leaves the site (about D4).
 */
export const Prose = function Prose({ paragraphs }: ProseProps) {
  return (
    <div className={cx('stack', styles.prose)}>
      {keyParagraphs({ paragraphs }).map((paragraph) => (
        <Typography key={paragraph.key} size="m">
          {paragraph.segments.map(({ key, segment }) => (
            <Fragment key={key}>
              {segment.kind === 'text' && segment.text}
              {segment.kind === 'emphasis' && <em>{segment.text}</em>}
              {segment.kind === 'link' && (
                <Anchor
                  as={Link}
                  href={segment.href}
                  iconTrailing={linkIcon({ href: segment.href })}
                  intent="brand"
                  variant="inline"
                >
                  {segment.label}
                </Anchor>
              )}
            </Fragment>
          ))}
        </Typography>
      ))}
    </div>
  );
};
