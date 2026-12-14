import { RichText } from '@portfolio-patterns/RichText';
import { cx } from '@portfolio-utils/cx';

import { Typography } from '@dy/react';

import styles from './Prose.module.css';
import type { ProseProps } from './Prose.types';

/** Running text: one paragraph per entry, each a RichText (about D2). */
export const Prose = function Prose({ paragraphs }: ProseProps) {
  return (
    <div className={cx('stack', styles.prose)}>
      {paragraphs.map((paragraph) => (
        <Typography key={JSON.stringify(paragraph)} size="m">
          <RichText text={paragraph} />
        </Typography>
      ))}
    </div>
  );
};
