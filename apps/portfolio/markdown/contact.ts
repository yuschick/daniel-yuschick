import { contact } from '@portfolio-content/contact';
import { contactSubjects } from '@portfolio-content/contact-subjects';
import { profiles } from '@portfolio-content/profiles';

import { escapeMarkdown } from './escapeMarkdown';
import { heading } from './heading';
import { link } from './link';
import { list } from './list';
import { paragraph } from './paragraph';
import { profileList } from './profileList';
import { prose } from './prose';

/**
 * Renders Contact's Markdown twin from the same content as the page (contact
 * D20). It can't hold the form, so it gives the email address, and what helps
 * Daniel answer each subject.
 *
 * @returns The Markdown document.
 */
export function renderContact(): string {
  const { call, intro, markdownBody, subjectsTitle } = contact;

  const blocks = [
    heading({ level: 1, text: intro.title }),
    paragraph({ text: intro.eyebrow }),
    paragraph({ text: intro.lede }),
    prose({ paragraph: markdownBody }),
    heading({ level: 2, text: subjectsTitle }),
    list({
      items: Object.values(contactSubjects).map(
        ({ hint, label }) =>
          `${escapeMarkdown(label)}: ${escapeMarkdown(hint)}`,
      ),
    }),
    heading({ level: 2, text: call.title }),
    paragraph({ text: call.description }),
    link(call.action),
    heading({ level: 2, text: profiles.title }),
    paragraph({ text: profiles.description }),
    profileList({ items: profiles.items }),
  ];

  return `${blocks.join('\n\n')}\n`;
}
