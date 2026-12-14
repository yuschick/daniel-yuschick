import { labels } from '@portfolio-content/home';
import { BulletList } from '@portfolio-patterns/BulletList';
import { linkName } from '@portfolio-patterns/Link';

import { Disclosure } from '@dy/react';

import type { KeyPointsProps } from './KeyPoints.types';

/** The "TL;DR" of a case study or an article, closed on load (work D6). */
export const KeyPoints = function KeyPoints({
  context,
  items,
}: KeyPointsProps) {
  return (
    <Disclosure
      summaryAriaLabel={
        context === undefined
          ? undefined
          : linkName({ context, label: labels.keyPoints })
      }
      summaryText={labels.keyPoints}
    >
      <BulletList items={items} />
    </Disclosure>
  );
};
