import { contact } from '@portfolio-content/contact';
import { contactSubjects } from '@portfolio-content/contact-subjects';
import { profiles } from '@portfolio-content/profiles';
import { CONTACT_EMAIL, INTRO_CALL_HREF } from '@portfolio-content/site';
import { describe, expect, it } from 'vitest';

import { renderContact } from './contact';
import { escapeMarkdown } from './escapeMarkdown';
import { markdownPages } from './pages';

const markdown = renderContact();
const blocks = markdown.trimEnd().split('\n\n');

describe('renderContact (D20)', () => {
  it('is registered at /contact, titled Contact', () => {
    expect(markdownPages.contact).toMatchObject({
      path: '/contact',
      title: 'Contact',
    });
  });

  it('has the title as h1, then the subjects and both asides as h2s', () => {
    expect(blocks.filter((block) => block.startsWith('#'))).toEqual([
      `# ${escapeMarkdown(contact.intro.title)}`,
      `## ${escapeMarkdown(contact.subjectsTitle)}`,
      `## ${escapeMarkdown(contact.call.title)}`,
      `## ${escapeMarkdown(profiles.title)}`,
    ]);
  });

  it("holds the eyebrow, the lede and both asides' descriptions", () => {
    expect(blocks).toContain(escapeMarkdown(contact.intro.eyebrow));
    expect(blocks).toContain(escapeMarkdown(contact.intro.lede));
    expect(blocks).toContain(escapeMarkdown(contact.call.description));
    expect(blocks).toContain(escapeMarkdown(profiles.description));
  });

  it('gives the email address in place of the form', () => {
    expect(markdown).toContain(
      `[${escapeMarkdown(CONTACT_EMAIL)}](mailto:${CONTACT_EMAIL})`,
    );
    expect(markdown).not.toContain('Complete the form');
  });

  it('lists every subject with its hint', () => {
    for (const { hint, label } of Object.values(contactSubjects)) {
      expect(markdown).toContain(
        `- ${escapeMarkdown(label)}: ${escapeMarkdown(hint)}`,
      );
    }
  });

  it('links the intro call under its heading', () => {
    expect(blocks).toContain(
      `[${escapeMarkdown(contact.call.action.label)}](${INTRO_CALL_HREF})`,
    );
  });

  it('ends with one newline', () => {
    expect(markdown.endsWith('\n')).toBe(true);
    expect(markdown.endsWith('\n\n')).toBe(false);
  });
});
