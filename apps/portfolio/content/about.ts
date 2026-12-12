import type { MaterialsContent } from '@portfolio-patterns/Materials/Materials.types';
import type { ProfilesContent } from '@portfolio-patterns/Profiles/Profiles.types';
import type { ProseParagraph } from '@portfolio-patterns/Prose/Prose.types';

import { DownloadIcon, NewspaperIcon } from '@dy/icons/react';

import { getCaseStudy } from './case-studies';
import { profiles } from './profiles';

const opPohjola = getCaseStudy({ slug: 'op-pohjola' });
const posti = getCaseStudy({ slug: 'posti' });

/** Everything About shows, which the page and its Markdown twin both read (about D1). */
export interface AboutContent {
  bio: ProseParagraph[];
  /** The line above the title, in sentence case: CSS uppercases it (A11Y-15). */
  eyebrow: string;
  /** The introduction under the title, in display/s (about D11). */
  lede: string;
  materials: MaterialsContent;
  /** Media kit's, shared, so the two can't drift (D17). */
  profiles: ProfilesContent;
  /** The page's `h1`, in sentence case: Heading uppercases it (A11Y-15). */
  title: string;
}

/**
 * About's copy, exactly as typed in Figma (about, Content). Each segment
 * carries its own spaces and punctuation. Site links are coded now, even to
 * pages not built yet (about D3).
 */
export const about = {
  bio: [
    [
      {
        kind: 'text',
        text: "I've been building for the web for over 25 years. It started in Notepad, with one undo, and a first job title of assistant web master (or assistant ",
      },
      { kind: 'emphasis', text: 'to' },
      {
        kind: 'text',
        text: " the web master, depending on who you asked). For a long time I wasn't designer enough for the design team or techy enough to be a developer. That in-between became my career: UI, then UX, frontend then accessibility and, eventually, design systems.",
      },
    ],
    [
      {
        kind: 'text',
        text: "Most recently I've led design system work at ",
      },
      // The case study's own href and name, so the link can't drift (work D2, amended)
      { href: opPohjola.href, kind: 'link', label: opPohjola.organization },
      { kind: 'text', text: ' and ' },
      { href: posti.href, kind: 'link', label: posti.organization },
      {
        kind: 'text',
        text: ', rebuilding trust in legacy systems and getting them ready for the European Accessibility Act. Lately that also means AI-driven workflows: tokens and icons synced from Figma, specs before code, and agents held to the same standards as the rest of the team. This site is built exactly that way, and the whole thing is ',
      },
      {
        href: 'https://github.com/yuschick/daniel-yuschick',
        kind: 'link',
        label: 'open on GitHub',
      },
      { kind: 'text', text: '.' },
    ],
    [
      {
        kind: 'text',
        text: 'I write about design systems and the frontend for ',
      },
      {
        href: 'https://www.smashingmagazine.com/author/daniel-yuschick/',
        kind: 'link',
        label: 'Smashing Magazine',
      },
      { kind: 'text', text: ', ' },
      {
        href: 'https://css-tricks.com/author/danyuschick/',
        kind: 'link',
        label: 'CSS-Tricks',
      },
      { kind: 'text', text: ' and ' },
      {
        href: 'https://blog.logrocket.com/author/danielyuschick/',
        kind: 'link',
        label: 'LogRocket',
      },
      { kind: 'text', text: ", and was Smashing's " },
      {
        href: 'https://www.smashingmagazine.com/person-of-the-week/daniel-yuschick/',
        kind: 'link',
        label: 'Person of the Week',
      },
      { kind: 'text', text: ' in September 2024. I ' },
      { href: '/speaking', kind: 'link', label: 'speak at conferences' },
      {
        kind: 'text',
        text: " across Europe and the US, from zeroheight's ",
      },
      {
        href: 'https://converge.zeroheight.com/',
        kind: 'link',
        label: 'Converge',
      },
      { kind: 'text', text: " to Deque's " },
      {
        href: 'https://www.deque.com/axe-con/',
        kind: 'link',
        label: 'axe-con',
      },
      {
        kind: 'text',
        text: ', usually with a zombie or two in the slides. I also maintain two Stylelint plugins, ',
      },
      {
        href: 'https://github.com/yuschick/stylelint-plugin-defensive-css',
        kind: 'link',
        label: 'Defensive CSS',
      },
      { kind: 'text', text: ' and ' },
      {
        href: 'https://github.com/yuschick/stylelint-plugin-logical-css',
        kind: 'link',
        label: 'Logical CSS',
      },
      { kind: 'text', text: ', for CSS that holds up in the real world.' },
    ],
    [
      {
        kind: 'text',
        text: 'Community keeps me honest. Before moving to Finland, I taught front-end engineering to career changers in the US. Now I mentor through two Helsinki non-profits, ',
      },
      {
        href: 'https://www.hive.fi/en/',
        kind: 'link',
        label: 'Hive Helsinki',
      },
      { kind: 'text', text: ' and ' },
      {
        href: 'https://codebar.io/helsinki',
        kind: 'link',
        label: 'Codebar',
      },
      { kind: 'text', text: ", and I'm an active member of the " },
      {
        href: 'https://joinredwoods.com/members/',
        kind: 'link',
        label: 'Redwoods',
      },
      { kind: 'text', text: ' design system community.' },
    ],
    [
      { kind: 'text', text: 'Outside of systems, I write ' },
      { href: '/writing/books', kind: 'link', label: 'horror fiction' },
      {
        kind: 'text',
        text: " (it's always October for me), keep track of what I'm reading on ",
      },
      {
        href: 'https://www.goodreads.com/author/list/19160978.Daniel_Yuschick',
        kind: 'link',
        label: 'Goodreads',
      },
      {
        kind: 'text',
        text: ", and have a love for great chocolate and beautiful tattoos. If you've caught one of my talks, you might've even won some Finnish chocolate. And if you haven’t, there’s always next time!",
      },
    ],
  ],
  eyebrow: 'About',
  lede: "I'm Daniel, a design systems lead, architect and engineer in Helsinki. I turn design intent into accessible, AI-ready systems that teams actually want to use.",
  materials: {
    description: 'For hiring managers, event organizers and editors.',
    id: 'materials',
    items: [
      {
        href: '/daniel-yuschick--design-systems--cv.pdf',
        icon: DownloadIcon,
        isDownload: true,
        label: 'CV (PDF, 64 KB)',
      },
      {
        href: '/daniel-yuschick--design-systems--deck.pdf',
        icon: DownloadIcon,
        isDownload: true,
        label: 'Deck (PDF, 5.3 MB)',
      },
      { href: '/media-kit', icon: NewspaperIcon, label: 'Media kit' },
    ],
    title: 'Materials',
  },
  profiles,
  title: "Hey y'all",
} satisfies AboutContent;
