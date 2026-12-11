import headshot from '@portfolio-assets/daniel-yuschick--official.jpg';
import axeConLogo from '@portfolio-assets/logos/axe-con.png';
import codebarLogo from '@portfolio-assets/logos/codebar.svg';
import convergeLogo from '@portfolio-assets/logos/converge.svg';
import cssTricksLogo from '@portfolio-assets/logos/css-tricks.svg';
import hiveHelsinkiLogo from '@portfolio-assets/logos/hive-helsinki.svg';
import intoDesignSystemsLogo from '@portfolio-assets/logos/into-design-systems.png';
import logRocketLogo from '@portfolio-assets/logos/logrocket.svg';
import ndcConferencesLogo from '@portfolio-assets/logos/ndc-conferences.png';
import opPohjolaLogo from '@portfolio-assets/logos/op-pohjola.svg';
import postiLogo from '@portfolio-assets/logos/posti.svg';
import smashingMagazineLogo from '@portfolio-assets/logos/smashing-magazine.svg';
import tediLogo from '@portfolio-assets/logos/tedi.svg';
import zeroheightLogo from '@portfolio-assets/logos/zeroheight.svg';
import defensiveCssCover from '@portfolio-assets/plugins/defensive-css.png';
import logicalCssCover from '@portfolio-assets/plugins/logical-css.png';
import type { Article } from '@portfolio-patterns/ArticleCard/ArticleCard.types';
import type { CaseStudy } from '@portfolio-patterns/CaseStudyCard/CaseStudyCard.types';
import type { ContactRouteContent } from '@portfolio-patterns/ContactRoute/ContactRoute.types';
import type { HeroContent } from '@portfolio-patterns/Hero/Hero.types';
import type { BrandLogo } from '@portfolio-patterns/LogoWall/LogoWall.types';
import type { Plugin } from '@portfolio-patterns/PluginCard/PluginCard.types';
import type { SectionAction } from '@portfolio-patterns/SectionHeader';
import type { Service } from '@portfolio-patterns/ServiceItem/ServiceItem.types';

import { LaptopIcon, MicIcon, PencilIcon } from '@dy/icons/react';

import {
  type Appearance,
  type AppearanceWithTalk,
  appearances,
  BUILD_DATE,
  getRecent,
  getSpeakingStats,
  getUpcoming,
  withTalk,
} from './events';
import { CONTACT_HREF, INTRO_CALL_HREF } from './site';

/**
 * Home's content, in page order: the Hero, then each section's header and its
 * content. The page and its Markdown twin both render from here, so they
 * can't drift (home-sections D1).
 */

export interface HomeSection {
  action?: SectionAction;
  background?: 'brand' | 'default';
  description?: string;
  hasDivider?: boolean;
  id: string;
  title: string;
}

/** Each section's header fields, plus one typed field for its content (D2). */
export interface HomeSections {
  'good-company': HomeSection & { logos: BrandLogo[] };
  'latest-writing': HomeSection & { articles: Article[] };
  'lets-work-together': HomeSection & { routes: ContactRouteContent[] };
  'open-source': HomeSection & { plugins: Plugin[] };
  'selected-work': HomeSection & { caseStudies: CaseStudy[] };
  services: HomeSection & { services: Service[] };
  speaking: HomeSection & {
    recent: AppearanceWithTalk[];
    recentAction: SectionAction;
    stagePhoto: NonNullable<Appearance['image']>;
    upcoming?: AppearanceWithTalk;
  };
}

/**
 * The fixed link texts and panel title Home's patterns render. They're
 * content, not interface, so the page and the twin read them from here (D1).
 * The event links' texts are `eventLabels` in `events.ts` (speaking D5).
 */
export const labels = {
  /** The summary of a case study's key points disclosure (work D7). */
  keyPoints: 'Key points',
  readArticle: 'Read article',
  /** Followed by the publication's name: "Read on zeroheight". */
  readOn: 'Read on',
  readCaseStudy: 'Read the case study',
  recently: 'Recently',
  viewOnGitHub: 'View on GitHub',
} satisfies Record<string, string>;

/** The appearance whose photo is the Speaking section's stage photo. */
const STAGE_PHOTO_APPEARANCE_ID = 'converge-2026';

function stagePhotoOf(appearanceId: string): NonNullable<Appearance['image']> {
  const image = appearances.find(
    (appearance) => appearance.id === appearanceId,
  )?.image;

  if (!image) {
    throw new Error(`The appearance "${appearanceId}" has no photo.`);
  }

  return image;
}

const upcoming = getUpcoming({ now: BUILD_DATE });

/** The counts, derived from `events.ts` (speaking D2, C7). */
const stats = getSpeakingStats({ now: BUILD_DATE });

export const hero = {
  actions: [
    { href: CONTACT_HREF, label: "Let's talk" },
    // Speaking's invite band became a CTA to the same contact route (speaking D20)
    { href: CONTACT_HREF, label: 'Book me to speak' },
  ],
  availability: 'Open to design systems roles · Helsinki / remote',
  eyebrow: 'Design systems lead / architect / engineer',
  headshot: {
    alt: 'Daniel Yuschick headshot, smiling at the camera with a rhubarb wallpaper in the background.',
    src: headshot,
  },
  lede: 'I turn design intent into accessible, AI-ready design systems that teams actually want to use.',
  name: 'Daniel Yuschick',
} satisfies HeroContent;

export const sections = {
  'good-company': {
    description:
      "The teams I've built with, the stages I've spoken on, and the pages I've written for.",
    hasDivider: true,
    id: 'good-company',
    logos: [
      { name: 'axe-con', src: axeConLogo },
      { name: 'codebar', src: codebarLogo },
      { name: 'Converge', src: convergeLogo },
      { name: 'CSS-Tricks', src: cssTricksLogo },
      { name: 'Hive Helsinki', src: hiveHelsinkiLogo },
      { name: 'Into Design Systems', src: intoDesignSystemsLogo },
      { name: 'LogRocket', src: logRocketLogo },
      { name: 'NDC Conferences', src: ndcConferencesLogo },
      { name: 'OP Pohjola', src: opPohjolaLogo },
      { name: 'Posti', src: postiLogo },
      { name: 'Smashing Magazine', src: smashingMagazineLogo },
      { name: 'TEDI', src: tediLogo },
      { name: 'zeroheight', src: zeroheightLogo },
    ],
    title: 'Good company',
  },
  services: {
    // Not annotated in Figma; /about is the stand-in (C2).
    action: { href: '/about', kind: 'link', label: 'See how I work' },
    description:
      'Three ways to work together, from leading a system team to coaching the one you have.',
    hasDivider: true,
    id: 'services',
    services: [
      {
        description:
          'Team building, product ownership, stakeholder alignment, roadmaps, release and version management, community building, and system governance.',
        title: 'Design System Leadership',
      },
      {
        description:
          'AI-ready systems, design token and monorepo architecture, component libraries, automated pipelines, documentation, regression and accessibility testing.',
        title: 'Design System Architecture & Engineering',
      },
      {
        description:
          'Talks on accessibility, EAA readiness and design system ownership; half-day to full-day workshops; ongoing coaching for system teams.',
        title: 'Speaking, Workshops & Coaching',
      },
    ],
    title: 'How I can help',
  },
  'selected-work': {
    action: { href: '/work', kind: 'link', label: 'All work' },
    caseStudies: [
      {
        href: '/work/case-studies/posti',
        organisation: 'Posti',
        outcomes:
          '2 major versions and 48 sprint releases on time · info sessions grew from ~25 to 60+',
        role: 'Design System Lead',
        summary:
          'Led an EAA-driven rebuild: a three-year roadmap, predictable releases and a monorepo of packages teams could adopt one at a time.',
      },
      {
        href: '/work/case-studies/op-pohjola',
        organisation: 'OP Pohjola',
        outcomes:
          'Web, Android and iOS · light, dark and high-contrast modes · 4 pilot projects',
        role: 'Lead Design System Engineer',
        summary:
          'Turned a web-only system into one multi-platform system, with a three-tier token architecture and AI-assisted pipelines from Figma to code.',
      },
    ],
    description:
      "Rebuilding trust in the design systems of some of Finland's largest institutions.",
    id: 'selected-work',
    title: "Systems I've led",
  },
  speaking: {
    action: { href: CONTACT_HREF, kind: 'ask', label: 'Invite me to speak' },
    background: 'brand',
    description: `${String(stats.appearances)} talks at ${String(stats.events)} events in ${String(stats.countries)} countries since ${String(stats.since)}, on accessibility and design systems.`,
    id: 'speaking',
    recent: getRecent({ count: 3, now: BUILD_DATE }).map(withTalk),
    recentAction: {
      href: '/speaking',
      kind: 'link',
      label: 'All talks and events',
    },
    stagePhoto: stagePhotoOf(STAGE_PHOTO_APPEARANCE_ID),
    title: 'I speak at conferences',
    upcoming: upcoming ? withTalk(upcoming) : undefined,
  },
  'open-source': {
    description: 'Stylelint plugins for CSS that holds up in the real world.',
    id: 'open-source',
    plugins: [
      {
        cover: logicalCssCover,
        description:
          'Enforces logical CSS properties, values and units for adaptive, i18n-first styles.',
        downloads: '169k+ weekly npm downloads',
        href: 'https://github.com/yuschick/stylelint-plugin-logical-css',
        name: 'Stylelint Logical CSS Plugin',
      },
      {
        cover: defensiveCssCover,
        description:
          'Enforces defensive, accessible and maintainable CSS, and guards against the gotchas that break real-world apps.',
        downloads: '17k+ weekly npm downloads',
        href: 'https://github.com/yuschick/stylelint-plugin-defensive-css',
        name: 'Stylelint Defensive CSS Plugin',
      },
    ],
    title: 'I build tools for better CSS',
  },
  'latest-writing': {
    action: {
      href: CONTACT_HREF,
      kind: 'ask',
      label: 'Commission an article',
    },
    articles: [
      {
        date: '2026-10-14',
        href: '/writing/refactoring-trust-debt-in-your-design-system-through-predictable-release-cycles',
        publication: 'zeroheight',
        publicationHref:
          'https://zeroheight.com/blog/refactoring-trust-debt-in-your-design-system-through-predictable-release-cycles/',
        summary:
          'How slowing down and making releases predictable rebuilt trust in a legacy design system on v89.',
        title:
          'Refactoring trust debt in your design system through predictable release cycles',
      },
      {
        date: '2024-05-24',
        href: '/writing/switching-it-up-with-htmls-latest-control',
        publication: 'Smashing Magazine',
        publicationHref:
          'https://www.smashingmagazine.com/2024/05/switching-it-up-html-latest-control/',
        summary:
          'A first look at the proposed native switch attribute for checkbox inputs.',
        title: "Switching It Up With HTML's Latest Control",
      },
      {
        date: '2023-05-31',
        href: '/writing/linting-defensive-and-logical-css-with-stylelint-plugins',
        publication: 'LogRocket',
        publicationHref:
          'https://blog.logrocket.com/linting-defensive-logical-css-stylelint-plugins/',
        summary:
          'Enforcing defensive and logical CSS with Stylelint, including a real-world team rollout.',
        title: 'Linting defensive and logical CSS with Stylelint plugins',
      },
    ],
    description:
      'Accessibility, CSS and design systems, on my own site and for publications like Smashing Magazine and zeroheight.',
    id: 'latest-writing',
    title: 'I write about design systems',
  },
  'lets-work-together': {
    background: 'brand',
    description:
      "Some of my favorite work started as a simple chat. Reach out, and let's see where it takes us.",
    id: 'lets-work-together',
    routes: [
      {
        actions: [
          { href: CONTACT_HREF, label: 'Email me' },
          { href: INTRO_CALL_HREF, label: 'Book an intro call' },
        ],
        description: 'Tell me about your team, the system and your timeline.',
        icon: LaptopIcon,
        title: 'Design systems work',
      },
      {
        actions: [{ href: CONTACT_HREF, label: 'Invite me to speak' }],
        description: 'Share the event, date, audience and travel details.',
        icon: MicIcon,
        title: 'Speaking',
      },
      {
        actions: [{ href: CONTACT_HREF, label: 'Pitch an article' }],
        description: 'Pitch the publication, topic and deadline.',
        icon: PencilIcon,
        title: 'Writing',
      },
    ],
    title: "Let's work together",
  },
} satisfies HomeSections;
