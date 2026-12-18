import type { ProfilesContent } from '@portfolio-patterns/Profiles/Profiles.types';

/** Daniel's author pages, which About's bio links and the structured data names. */
export const authorPages = {
  cssTricks: 'https://css-tricks.com/author/danyuschick/',
  logRocket: 'https://blog.logrocket.com/author/danielyuschick/',
  smashingMagazine: 'https://www.smashingmagazine.com/author/daniel-yuschick/',
} as const;

/**
 * Daniel's pronouns and profiles, as typed in Figma: one source that Media
 * kit and About both show, so the two can't drift (media-kit D12, about D17).
 * Each `href` is the one in `site.footer.links`, which the content test checks.
 */
export const profiles = {
  description: 'How to refer to me, and where to find me.',
  id: 'pronouns-and-profiles',
  title: 'Pronouns and profiles',
  items: [
    { term: 'Pronouns', value: 'He / Him' },
    {
      href: 'https://www.linkedin.com/in/danielyuschick',
      term: 'LinkedIn',
      value: 'linkedin.com/in/danielyuschick',
    },
    {
      href: 'https://github.com/yuschick',
      term: 'GitHub',
      value: 'github.com/yuschick',
    },
  ],
} satisfies ProfilesContent;
