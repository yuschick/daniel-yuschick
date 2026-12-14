import {
  articlePage,
  updateMissingFromOriginal,
} from '@portfolio-content/article-page';
import { formatDate } from '@portfolio-utils/formatDate';

import { Callout, Typography } from '@dy/react';

import styles from './UpdateCallout.module.css';
import type { UpdateCalloutProps } from './UpdateCallout.types';

/**
 * The article's latest update, above anything in it that may be out of date.
 * It isn't a heading, a landmark or a live region (article D27).
 */
export const UpdateCallout = function UpdateCallout({
  publication,
  update: { date, summary },
}: UpdateCalloutProps) {
  return (
    <div className={styles.callout}>
      <Callout intent="notice">
        <Typography weight="strong">
          {articlePage.update.updated}{' '}
          <time dateTime={date}>
            {formatDate({ iso: date, style: 'medium' })}
          </time>
        </Typography>
        <Typography>
          {summary}
          {publication && ` ${updateMissingFromOriginal({ publication })}`}
        </Typography>
      </Callout>
    </div>
  );
};
