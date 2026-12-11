import { describe, expect, it } from 'vitest';

import { about } from './about';
import { sections } from './home';
import { INTRO_CALL_HREF } from './site';
import { work } from './work';

const workHrefs = work.caseStudies.caseStudies.map(({ href }) => href);

describe('work', () => {
  it('links each case study to /work/case-studies/<slug> (D3)', () => {
    expect(workHrefs).toEqual([
      '/work/case-studies/posti',
      '/work/case-studies/op-pohjola',
      '/work/case-studies/portfolio',
    ]);
  });

  it("only links Home's case studies to Work's (D2)", () => {
    for (const { href } of sections['selected-work'].caseStudies) {
      expect(workHrefs).toContain(href);
    }
  });

  it("only links About's bio to Work's case studies (D2)", () => {
    const workLinks = about.bio
      .flat()
      .flatMap((segment) =>
        segment.kind === 'link' && segment.href.startsWith('/work/')
          ? [segment.href]
          : [],
      );

    expect(workLinks).toHaveLength(2);

    for (const href of workLinks) {
      expect(workHrefs).toContain(href);
    }
  });

  it('gives every case study its key points (D7)', () => {
    for (const { keyPoints } of work.caseStudies.caseStudies) {
      expect(keyPoints.length).toBeGreaterThan(0);
    }
  });

  it("reads the plugins from Home's Open source, retitled (D8)", () => {
    expect(work.openSource.plugins).toBe(sections['open-source'].plugins);
    expect(work.openSource.title).toBe('Open source');
    expect(work.openSource.background).toBe('brand');
  });

  it('books the intro call with the one Cal.com link Home uses too (D9)', () => {
    const homeHrefs = sections['lets-work-together'].routes.flatMap(
      ({ actions }) => actions.map(({ href }) => href),
    );

    expect(work.intro.cta.href).toBe(INTRO_CALL_HREF);
    expect(homeHrefs).toContain(INTRO_CALL_HREF);
  });
});
