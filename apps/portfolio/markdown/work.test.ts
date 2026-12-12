import { labels } from '@portfolio-content/home';
import { work } from '@portfolio-content/work';
import { outcomesLine } from '@portfolio-patterns/CaseStudyCard/outcomesLine';
import { describe, expect, it } from 'vitest';

import { escapeMarkdown } from './escapeMarkdown';
import { link } from './link';
import { renderWork } from './work';

const markdown = renderWork();

/** Every line that starts with `#`, as written. */
const headings = markdown.split('\n').filter((line) => line.startsWith('#'));

// Trimmed, so the document's last block, which ends the file's newline, compares too
const blocks = markdown.split('\n\n').map((block) => block.trim());

const { caseStudies, intro, openSource } = work;

describe('renderWork', () => {
  it('mirrors the page outline: one #, a ## per section, ### beneath them (D5)', () => {
    expect(headings).toEqual([
      `# ${escapeMarkdown(intro.title)}`,
      `## ${escapeMarkdown(caseStudies.title)}`,
      ...caseStudies.caseStudies.map(
        ({ organization }) => `### ${escapeMarkdown(organization)}`,
      ),
      `## ${escapeMarkdown(openSource.title)}`,
      ...openSource.plugins.map(({ name }) => `### ${escapeMarkdown(name)}`),
    ]);
  });

  it('holds the eyebrow, the lede, both paragraphs and the call to action', () => {
    expect(blocks).toContain(escapeMarkdown(intro.eyebrow));
    expect(blocks).toContain(escapeMarkdown(intro.lede));

    for (const paragraph of intro.body) {
      expect(blocks).toContain(escapeMarkdown(paragraph[0]?.text ?? ''));
    }

    expect(blocks).toContain(`- ${link(intro.cta)}`);
  });

  it('holds each section description', () => {
    expect(blocks).toContain(escapeMarkdown(caseStudies.description));
    expect(blocks).toContain(escapeMarkdown(openSource.description));
  });

  it('holds every case study in full, its key points included (D10)', () => {
    for (const caseStudy of caseStudies.caseStudies) {
      expect(blocks).toContain(escapeMarkdown(caseStudy.role));
      expect(blocks).toContain(escapeMarkdown(caseStudy.summary));

      if (caseStudy.outcomes.length > 0) {
        expect(blocks).toContain(
          escapeMarkdown(outcomesLine({ outcomes: caseStudy.outcomes })),
        );
      }

      expect(blocks).toContain(
        caseStudy.keyPoints
          .map((point) => `- ${escapeMarkdown(point)}`)
          .join('\n'),
      );
      expect(blocks).toContain(
        `- ${link({ href: caseStudy.href, label: labels.readCaseStudy })}`,
      );
    }

    expect(
      blocks.filter((block) => block === escapeMarkdown(labels.keyPoints)),
    ).toHaveLength(caseStudies.caseStudies.length);
  });

  it('links every case study and plugin absolutely', () => {
    expect(markdown).toContain(
      '(https://danielyuschick.com/work/case-studies/posti)',
    );

    for (const plugin of openSource.plugins) {
      expect(blocks).toContain(
        `- ${link({ href: plugin.href, label: labels.viewOnGitHub })}`,
      );
    }
  });
});
