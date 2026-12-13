/**
 * The site-wide content the shell renders: navigation, the call to action
 * and the footer. Patterns read it rather than hardcoding text, so the page
 * and its Markdown twin render the same data (home-shell D15).
 */

export interface SiteLink {
  /** An app route (`/work`), another site (`https://…`) or a `mailto:`. */
  href: string;
  /** The link's visible text, which is also its accessible name. */
  label: string;
}

export interface SiteContent {
  cta: SiteLink;
  /** The site's summary for search results and link previews. */
  description: string;
  footer: {
    links: SiteLink[];
    quote: string;
  };
  name: string;
  navigation: SiteLink[];
  /** The production origin, which share images and other absolute URLs resolve against. */
  url: string;
}

/**
 * Where every "contact" ask goes. Until a Contact page exists it's email,
 * per the CTA's Figma annotation; then `/contact`, a one-line change.
 */
export const CONTACT_HREF = 'mailto:daniel.yuschick@gmail.com';

/** Where every "Book an intro call" goes: Daniel's Cal.com booking page (work D9). */
export const INTRO_CALL_HREF = 'https://cal.com/daniel-yuschick-frzuw9/30min';

/** The articles' RSS feed, which the footer and every page's head link to. */
export const RSS_HREF = '/rss.xml';

export const site = {
  cta: { label: "Let's talk", href: CONTACT_HREF },
  description:
    'Design systems lead, architect and engineer. Speaker, author and mentor.',
  footer: {
    links: [
      { label: 'Media kit', href: '/media-kit' },
      { label: 'Contact', href: '/contact' },
      { label: 'Accessibility', href: '/accessibility' },
      { label: 'RSS', href: RSS_HREF },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/danielyuschick' },
      { label: 'GitHub', href: 'https://github.com/yuschick' },
    ],
    quote: '"I live my life one hot chocolate at a time."',
  },
  name: 'Daniel Yuschick',
  navigation: [
    { label: 'Work', href: '/work' },
    { label: 'Speaking', href: '/speaking' },
    { label: 'Writing', href: '/writing' },
    { label: 'About', href: '/about' },
  ],
  url: 'https://danielyuschick.com',
} satisfies SiteContent;
