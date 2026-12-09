import { PLACEHOLDER_HREF } from '@portfolio-content/events';
import { hero, sections } from '@portfolio-content/home';
import { describe, expect, it } from 'vitest';

import { escapeMarkdown } from './escapeMarkdown';
import { renderHome } from './home';
import { absoluteUrl } from './link';

const markdown = renderHome();

/** Every non-empty line that starts with `#`, as written. */
const headings = markdown.split('\n').filter((line) => line.startsWith('#'));

const {
  'good-company': goodCompany,
  'latest-writing': latestWriting,
  'lets-work-together': letsWorkTogether,
  'open-source': openSource,
  'selected-work': selectedWork,
  services,
  speaking,
} = sections;

const sectionList = Object.values(sections);

/** Every titled item, which is a `###` (D4). */
const itemHeadings = [
  ...services.services.map((service) => service.title),
  ...selectedWork.caseStudies.map((caseStudy) => caseStudy.organisation),
  ...(speaking.upcoming ? [speaking.upcoming.talk.title] : []),
  'Recently',
  ...openSource.plugins.map((plugin) => plugin.name),
  ...latestWriting.articles.map((article) => article.title),
  ...letsWorkTogether.routes.map((route) => route.title),
];

/** Every href the page links to. */
const hrefs = [
  ...hero.actions.map((action) => action.href),
  ...sectionList.flatMap((section) =>
    'action' in section ? [section.action.href] : [],
  ),
  ...selectedWork.caseStudies.map((caseStudy) => caseStudy.href),
  ...(speaking.upcoming
    ? [
        speaking.upcoming.appearance.event.href,
        speaking.upcoming.appearance.ticketsHref,
      ]
    : []),
  speaking.recentAction.href,
  ...speaking.recent.flatMap(({ appearance }) => [
    appearance.slides?.href,
    appearance.videoHref,
  ]),
  ...openSource.plugins.map((plugin) => plugin.href),
  ...latestWriting.articles.flatMap((article) => [
    article.href,
    article.publicationHref,
  ]),
  ...letsWorkTogether.routes.flatMap((route) =>
    route.actions.map((action) => action.href),
  ),
].filter((href): href is string => href !== undefined);

/** Every image alt (A11Y-08). Plugin covers are decorative, so they have none. */
const alts = [hero.headshot.alt, speaking.stagePhoto.alt];

describe('renderHome', () => {
  it('mirrors the page outline: one #, a ## per section, ### beneath them', () => {
    expect(headings[0]).toBe(`# ${escapeMarkdown(hero.name)}`);
    expect(headings.filter((line) => line.startsWith('# '))).toHaveLength(1);
    expect(
      headings
        .filter((line) => line.startsWith('## '))
        .map((line) => line.slice(3)),
    ).toEqual(sectionList.map((section) => escapeMarkdown(section.title)));
    expect(headings.every((line) => /^#{1,3} /.test(line))).toBe(true);
  });

  it('renders every section title and description', () => {
    for (const section of sectionList) {
      expect(markdown).toContain(`## ${escapeMarkdown(section.title)}\n`);

      if ('description' in section) {
        expect(markdown).toContain(escapeMarkdown(section.description));
      }
    }
  });

  it('renders every item heading as a ###', () => {
    for (const text of itemHeadings) {
      expect(headings).toContain(`### ${escapeMarkdown(text)}`);
    }
  });

  it('renders the Hero’s fields as paragraphs under the #', () => {
    for (const text of [hero.eyebrow, hero.availability, hero.lede]) {
      expect(markdown).toContain(`\n\n${escapeMarkdown(text)}\n\n`);
    }
  });

  it('links every real href absolutely', () => {
    const realHrefs = hrefs.filter((href) => href !== PLACEHOLDER_HREF);

    expect(realHrefs.length).toBeGreaterThan(0);

    for (const href of realHrefs) {
      expect(markdown).toContain(`](${absoluteUrl({ href })})`);
    }
  });

  it('keeps mailto: links as they are and never links a placeholder', () => {
    expect(markdown).toContain('](mailto:');
    expect(markdown).not.toContain(`](${PLACEHOLDER_HREF})`);
    expect(markdown).not.toContain(
      `](${absoluteUrl({ href: PLACEHOLDER_HREF })})`,
    );
  });

  it('lists every logo by name', () => {
    for (const logo of goodCompany.logos) {
      expect(markdown).toContain(`\n- ${escapeMarkdown(logo.name)}\n`);
    }
  });

  it('renders every image with its alt and an absolute source', () => {
    for (const alt of alts) {
      expect(markdown).toContain(
        `![${escapeMarkdown(alt)}](https://danielyuschick.com/`,
      );
    }
  });

  it('renders every recent appearance as one row', () => {
    for (const { appearance, talk } of speaking.recent) {
      expect(markdown).toContain(escapeMarkdown(appearance.event.name));
      expect(markdown).toContain(escapeMarkdown(talk.title));
    }
  });

  it('has no decoration and ends with one newline', () => {
    expect(markdown).not.toMatch(/\n{3,}/);
    expect(markdown.endsWith('\n')).toBe(true);
    expect(markdown.endsWith('\n\n')).toBe(false);
  });
});
