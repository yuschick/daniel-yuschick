import { sections } from '@portfolio-content/home';
import { work } from '@portfolio-content/work';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CaseStudyCard } from './CaseStudyCard';

const homeCaseStudies = sections['selected-work'].caseStudies;
const workCaseStudies = work.caseStudies.caseStudies;

/** Every Work card, as the page renders them. */
function renderWorkCards() {
  return render(
    <ul>
      {workCaseStudies.map((caseStudy) => (
        <li key={caseStudy.href}>
          <CaseStudyCard caseStudy={caseStudy} />
        </li>
      ))}
    </ul>,
  );
}

describe('CaseStudyCard', () => {
  it("renders Home's cards as before: no disclosure, no key points marker (D7)", () => {
    for (const caseStudy of homeCaseStudies) {
      const { container, unmount } = render(
        <CaseStudyCard caseStudy={caseStudy} />,
      );

      expect(container.querySelector('details')).toBeNull();
      expect(container.querySelector('[data-has-key-points]')).toBeNull();
      unmount();
    }
  });

  it('names each "Key points" summary by its organisation (D6, D7)', () => {
    renderWorkCards();

    // No jest-dom matchers in the app's setup, so the attribute is read directly
    const names = screen
      .getAllByText('Key points')
      .map((label) => label.closest('summary')?.getAttribute('aria-label'));

    expect(names).toEqual(
      workCaseStudies.map(({ organisation }) => `Key points: ${organisation}`),
    );
  });

  it("lists each card's key points inside its disclosure (D7)", () => {
    const { container } = renderWorkCards();
    const disclosures = [...container.querySelectorAll('details')];

    expect(disclosures).toHaveLength(workCaseStudies.length);

    for (const [index, caseStudy] of workCaseStudies.entries()) {
      expect(disclosures[index]?.querySelectorAll('ul > li')).toHaveLength(
        caseStudy.keyPoints.length,
      );

      for (const point of caseStudy.keyPoints) {
        expect(screen.getByText(point).closest('details')).toBe(
          disclosures[index],
        );
      }
    }
  });

  it('puts the disclosure after the outcomes, in the content (D7)', () => {
    const [caseStudy] = workCaseStudies;

    if (!caseStudy) {
      throw new Error('Work has no case study.');
    }

    const { container } = render(<CaseStudyCard caseStudy={caseStudy} />);
    const outcomes = screen.getByText(caseStudy.outcomes);
    const details = container.querySelector('details');

    if (!details) {
      throw new Error('The card renders no disclosure.');
    }

    expect(
      outcomes.compareDocumentPosition(details) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
