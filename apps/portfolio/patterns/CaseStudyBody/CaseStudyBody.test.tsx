import {
  type CaseStudyEntry,
  getCaseStudy,
} from '@portfolio-content/case-studies';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CaseStudyBody } from './CaseStudyBody';

const posti: CaseStudyEntry = getCaseStudy({ slug: 'posti' });
const image = { height: 100, src: '/_next/static/media/a.png', width: 200 };

describe('CaseStudyBody', () => {
  it('renders no figure without an image (case-study D5)', () => {
    const { container } = render(
      <CaseStudyBody
        caseStudy={{
          ...posti,
          page: { ...posti.page, figures: undefined, hero: undefined },
        }}
      />,
    );

    expect(container.querySelector('figure')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });

  it('renders the hero and each figure, with captions only where given', () => {
    const { container } = render(
      <CaseStudyBody
        caseStudy={{
          ...posti,
          page: {
            ...posti.page,
            figures: [{ alt: 'A release', src: image }],
            hero: { alt: 'A platform', caption: 'The platform', src: image },
          },
        }}
      />,
    );

    expect(screen.getByAltText('A platform').getAttribute('loading')).toBe(
      'eager',
    );
    expect(screen.getByAltText('A release').getAttribute('loading')).toBe(
      'lazy',
    );
    expect(container.querySelectorAll('figcaption')).toHaveLength(1);
  });

  it('puts the breadcrumbs above the h1, with the current page as text', () => {
    render(<CaseStudyBody caseStudy={posti} />);

    const breadcrumbs = screen.getByRole('navigation', { name: 'Breadcrumb' });
    const links = breadcrumbs.querySelectorAll('a');

    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute('href')).toBe('/work');
    expect(
      breadcrumbs.querySelector('[aria-current="page"]')?.textContent,
    ).toBe('Posti');
    expect(
      breadcrumbs.compareDocumentPosition(
        screen.getByRole('heading', { level: 1 }),
      ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
