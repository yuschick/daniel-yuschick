import { sections } from '@portfolio-content/home';
import { work } from '@portfolio-content/work';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CaseStudyCard } from './CaseStudyCard';

const [homeCaseStudy] = sections['selected-work'].caseStudies;
const [workCaseStudy] = work.caseStudies.caseStudies;

describe('CaseStudyCard', () => {
  it('has no disclosure without key points, as on Home (D7)', () => {
    if (!homeCaseStudy) {
      throw new Error('Home has no case study.');
    }

    const { container } = render(<CaseStudyCard caseStudy={homeCaseStudy} />);

    expect(container.querySelector('details')).toBeNull();
  });

  it('lists the key points in a "Key points" disclosure named by its organisation (D7)', () => {
    if (!workCaseStudy) {
      throw new Error('Work has no case study.');
    }

    const { container } = render(<CaseStudyCard caseStudy={workCaseStudy} />);
    const summary = container.querySelector('summary');

    expect(summary?.getAttribute('aria-label')).toBe(
      `Key points: ${workCaseStudy.organisation}`,
    );
    expect(container.querySelectorAll('details ul > li')).toHaveLength(
      workCaseStudy.keyPoints.length,
    );

    for (const point of workCaseStudy.keyPoints) {
      expect(screen.getByText(point).closest('details')).not.toBeNull();
    }
  });

  it('puts the disclosure after the outcomes, in the content (D7)', () => {
    if (!workCaseStudy) {
      throw new Error('Work has no case study.');
    }

    const { container } = render(<CaseStudyCard caseStudy={workCaseStudy} />);
    const outcomes = screen.getByText(workCaseStudy.outcomes);
    const details = container.querySelector('details');

    expect(details).not.toBeNull();
    expect(
      outcomes.compareDocumentPosition(details as Node) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
