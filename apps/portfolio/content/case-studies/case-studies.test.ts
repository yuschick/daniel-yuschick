import { describe, expect, it } from 'vitest';

import {
  CASE_STUDY_SLUGS,
  caseStudies,
  getCaseStudies,
  getCaseStudy,
} from './case-studies';

describe('case studies', () => {
  it("keeps each file's slug and links its page by it", () => {
    for (const slug of CASE_STUDY_SLUGS) {
      const caseStudy = getCaseStudy({ slug });

      expect(caseStudy.slug).toBe(slug);
      expect(caseStudy.href).toBe(`/work/case-studies/${slug}`);
    }
  });

  it("lists every case study once, in Work's order", () => {
    expect(caseStudies.map(({ slug }) => slug)).toEqual([
      'posti',
      'op-pohjola',
      'portfolio',
    ]);
  });

  it("returns the slugs' case studies in their order", () => {
    expect(
      getCaseStudies({ slugs: ['op-pohjola', 'posti'] }).map(
        ({ slug }) => slug,
      ),
    ).toEqual(['op-pohjola', 'posti']);
  });

  it('gives every case study its key points and its page', () => {
    for (const { keyPoints, page } of caseStudies) {
      expect(keyPoints.length).toBeGreaterThan(0);
      expect(page.lede).not.toBe('');
      expect(page.challenge.length).toBeGreaterThan(0);
      expect(page.approach.length).toBeGreaterThan(0);
      expect(page.roleDetail.responsibilities.length).toBeGreaterThan(0);
      expect(page.atAGlance.technologies.length).toBeGreaterThan(0);
    }
  });

  it('gives every Outcomes band a description and stats', () => {
    for (const { results } of caseStudies.map(({ page }) => page)) {
      if (results !== undefined) {
        expect(results.description).not.toBe('');
        expect(results.stats.length).toBeGreaterThan(0);
      }
    }
  });
});
