import { describe, expect, it } from 'vitest';

import {
  CASE_STUDY_SLUGS,
  caseStudies,
  getCaseStudies,
  getCaseStudy,
  getOtherCaseStudies,
} from './case-studies';
import { caseStudyPage, moreDescription, statText } from './case-study-page';

describe('case studies', () => {
  it("keeps each file's slug and links its page by it", () => {
    for (const slug of CASE_STUDY_SLUGS) {
      const caseStudy = getCaseStudy({ slug });

      expect(caseStudy.slug).toBe(slug);
      expect(caseStudy.href).toBe(`/work/case-studies/${slug}`);
    }
  });

  it("gives each card its page's hero as the cover", () => {
    for (const { cover, page } of caseStudies) {
      expect(cover).toBe(page.hero?.src);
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

  it('never ships a placeholder image', () => {
    for (const { hero, figures = [] } of caseStudies.map(({ page }) => page)) {
      for (const figure of [hero, ...figures]) {
        if (figure !== undefined) {
          expect(figure.alt).not.toBe('');
          expect(figure.alt).not.toBe('TBC');
          expect(figure.caption).not.toBe('TBC');
        }
      }
    }
  });
});

describe('getOtherCaseStudies', () => {
  it("returns the ones after this one, wrapping to the start, in Work's order", () => {
    const slugsAfter = (slug: (typeof CASE_STUDY_SLUGS)[number]) =>
      getOtherCaseStudies({ slug }).map((other) => other.slug);

    expect(slugsAfter('posti')).toEqual(['op-pohjola', 'portfolio']);
    expect(slugsAfter('op-pohjola')).toEqual(['portfolio', 'posti']);
    expect(slugsAfter('portfolio')).toEqual(['posti', 'op-pohjola']);
  });

  it('stops at its limit', () => {
    expect(
      getOtherCaseStudies({ limit: 1, slug: 'portfolio' }).map(
        ({ slug }) => slug,
      ),
    ).toEqual(['posti']);
  });
});

describe('moreDescription', () => {
  it('mentions this site only when its case study is listed', () => {
    expect(
      moreDescription({ caseStudies: getOtherCaseStudies({ slug: 'posti' }) }),
    ).toBe(caseStudyPage.more.descriptionWithPortfolio);
    expect(
      moreDescription({
        caseStudies: getOtherCaseStudies({ slug: 'portfolio' }),
      }),
    ).toBe(caseStudyPage.more.description);
  });
});

describe('statText', () => {
  it('reads a stat, and a change, as one phrase', () => {
    expect(statText({ label: 'Sprint releases', value: '48' })).toBe(
      '48 Sprint releases',
    );
    expect(statText({ from: '1', label: 'Platforms', value: '3' })).toBe(
      '1 to 3 Platforms',
    );
  });
});
