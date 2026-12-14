import type { PageIntroContent } from '@portfolio-patterns/PageIntro/PageIntro.types';
import type { ProseParagraph } from '@portfolio-patterns/Prose/Prose.types';

import { contactHref } from './contact-subjects';

/** Everything Accessibility shows, which the page and its Markdown twin both read (D1). */
export interface AccessibilityContent extends PageIntroContent {
  body: ProseParagraph[];
}

/**
 * Accessibility's copy, exactly as typed in Figma (accessibility, Content).
 * Each segment carries its own spaces and punctuation. "email me" is
 * the Contact page with its subject chosen (D3, contact D8).
 */
export const accessibility = {
  body: [
    [
      {
        kind: 'text',
        text: 'Think about everything that happens online now: paying taxes, finding a job, a home, a doctor, a community. When a site can’t be used with a keyboard, a screen reader or a zoomed-in screen, that isn’t a minor bug. It’s a locked door. And opening that door for some people never takes anything away from anyone else. Like a crosswalk, everybody gets to use it (and you can still jaywalk).',
      },
    ],
    [
      {
        kind: 'text',
        text: 'So this site holds itself to the same bar I push for at work. It’s built as a design system aiming for WCAG 2.2 level AA, and in its codebase the accessibility rules win over every other rule. Linters catch what they can, because developers forget and linters don’t. Every component is tested by keyboard and with axe in Storybook, and screen reader output gets checked by hand. Pages respect your reduced-motion and high-contrast settings, and each one has a plain Markdown version, too. The whole thing is ',
      },
      {
        href: 'https://github.com/yuschick/daniel-yuschick',
        kind: 'link',
        label: 'open on GitHub',
      },
      { kind: 'text', text: ', so feel free to check my work.' },
    ],
    [
      {
        kind: 'text',
        text: 'Still, web accessibility isn’t all or nothing, and it’s never really done. I’m one person, tools only catch so much and I’ll miss things. If something here gets in your way, whether it’s a control you can’t reach, text that’s hard to read or a screen reader reading nonsense, please ',
      },
      {
        href: contactHref({ subject: 'accessibility' }),
        kind: 'link',
        label: 'email me',
      },
      {
        kind: 'text',
        text: '. Tell me what happened and what you were using, and I’ll get it fixed.',
      },
    ],
  ],
  eyebrow: 'Accessibility',
  lede: 'Accessibility isn’t a nice-to-have. It’s a requirement, and it’s the difference between someone taking part in modern life or being left out of it.',
  title: 'Everyone’s invited',
} satisfies AccessibilityContent;
