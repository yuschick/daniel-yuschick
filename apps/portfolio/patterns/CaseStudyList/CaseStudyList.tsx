import { labels } from '@portfolio-content/home';
import { BulletList } from '@portfolio-patterns/BulletList';
import { CaseStudyCard } from '@portfolio-patterns/CaseStudyCard';
import { Disclosure } from '@portfolio-patterns/Disclosure';
import { ItemList } from '@portfolio-patterns/ItemList';

import type { CaseStudyListProps } from './CaseStudyList.types';

/**
 * A row of case study cards, each with its key points in a disclosure: Work's
 * whole list, and a case study page's "More case studies" (case-study D9). Each
 * card keeps its own height, so opening one leaves the others alone (work D7).
 */
export const CaseStudyList = function CaseStudyList({
  caseStudies,
}: CaseStudyListProps) {
  return (
    <ItemList align="start" minItemSize="wide">
      {caseStudies.map(({ keyPoints, ...caseStudy }) => (
        <li key={caseStudy.href}>
          {/* The key points are the card's content, not its data (work D7) */}
          <CaseStudyCard caseStudy={caseStudy}>
            <Disclosure
              context={caseStudy.organization}
              summary={labels.keyPoints}
            >
              <BulletList items={keyPoints} />
            </Disclosure>
          </CaseStudyCard>
        </li>
      ))}
    </ItemList>
  );
};
