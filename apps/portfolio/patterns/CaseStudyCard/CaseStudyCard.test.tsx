import { labels, sections } from '@portfolio-content/home';
import { work } from '@portfolio-content/work';
import { BulletList } from '@portfolio-patterns/BulletList';
import { Disclosure } from '@portfolio-patterns/Disclosure';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CaseStudyCard } from './CaseStudyCard';
import { outcomesLine } from './outcomesLine';

const homeCaseStudies = sections['selected-work'].caseStudies;
const workCaseStudies = work.caseStudies.caseStudies;

/** Every Work card, composed as the page composes them. */
function renderWorkCards() {
  return render(
    <ul>
      {workCaseStudies.map(({ keyPoints, ...caseStudy }) => (
        <li key={caseStudy.href}>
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
    </ul>,
  );
}

describe('CaseStudyCard', () => {
  it("renders Home's cards as before: no more content (D7)", () => {
    for (const caseStudy of homeCaseStudies) {
      const { container, unmount } = render(
        <CaseStudyCard caseStudy={caseStudy} />,
      );

      expect(container.querySelector('details')).toBeNull();
      unmount();
    }
  });

  it('puts its children after the outcomes, in the content (D7)', () => {
    const [caseStudy] = homeCaseStudies;

    if (!caseStudy) {
      throw new Error('Home has no case study.');
    }

    const outcomePhrases = ['2 major versions', '24 sprint releases'];

    render(
      <CaseStudyCard caseStudy={{ ...caseStudy, outcomes: outcomePhrases }}>
        <p>More content</p>
      </CaseStudyCard>,
    );

    const outcomes = screen.getByText(
      outcomesLine({ outcomes: outcomePhrases }),
    );
    const more = screen.getByText('More content');

    expect(
      outcomes.compareDocumentPosition(more) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('shows its cover as decoration, and no media without one', () => {
    const [caseStudy] = homeCaseStudies;

    if (!caseStudy) {
      throw new Error('Home has no case study.');
    }

    const { container, rerender } = render(
      <CaseStudyCard caseStudy={caseStudy} />,
    );

    expect(container.querySelector('img')?.getAttribute('alt')).toBe('');

    rerender(<CaseStudyCard caseStudy={{ ...caseStudy, cover: undefined }} />);

    expect(container.querySelector('img')).toBeNull();
  });

  it('renders no empty line without outcomes', () => {
    const [caseStudy] = homeCaseStudies;

    if (!caseStudy) {
      throw new Error('Home has no case study.');
    }

    const { container } = render(
      <CaseStudyCard caseStudy={{ ...caseStudy, outcomes: [] }} />,
    );

    expect(container.querySelector('p:empty')).toBeNull();
  });

  it('names each "TL;DR" summary on Work by its organization (D6, D7)', () => {
    renderWorkCards();

    // No jest-dom matchers in the app's setup, so the attribute is read directly
    const names = screen
      .getAllByText(labels.keyPoints)
      .map((label) => label.closest('summary')?.getAttribute('aria-label'));

    expect(names).toEqual(
      workCaseStudies.map(({ organization }) => `TL;DR: ${organization}`),
    );
  });

  it("lists each Work card's key points inside its own disclosure (D7)", () => {
    const { container } = renderWorkCards();
    const disclosures = [...container.querySelectorAll('details')];

    expect(disclosures).toHaveLength(workCaseStudies.length);

    for (const [index, caseStudy] of workCaseStudies.entries()) {
      for (const point of caseStudy.keyPoints) {
        expect(screen.getByText(point).closest('details')).toBe(
          disclosures[index],
        );
      }
    }
  });
});
