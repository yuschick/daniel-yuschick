import markOnDark from '@portfolio-assets/daniel-yuschick--logo--mark--on-dark.svg';
import markOnLight from '@portfolio-assets/daniel-yuschick--logo--mark.svg';
import transparentHeadshot from '@portfolio-assets/daniel-yuschick--official--transparent.png';
import officialHeadshot from '@portfolio-assets/daniel-yuschick--official.jpg';
import type { BioItem } from '@portfolio-patterns/BioCard/BioCard.types';
import type { HeadshotItem } from '@portfolio-patterns/HeadshotCard/HeadshotCard.types';
import type { LogoMarkItem } from '@portfolio-patterns/LogoMarkCard/LogoMarkCard.types';
import type {
  MediaKitSection,
  ProfileItem,
} from '@portfolio-patterns/MediaKitIntro/MediaKitIntro.types';
import type { PageIntroContent } from '@portfolio-patterns/PageIntro/PageIntro.types';

/** Everything the Media kit shows, which the page and its twin both read (D1). */
export interface MediaKitContent extends PageIntroContent {
  bios: MediaKitSection & { items: BioItem[] };
  headshots: MediaKitSection & { items: HeadshotItem[] };
  logoMarks: MediaKitSection & { items: LogoMarkItem[] };
  profiles: MediaKitSection & { items: ProfileItem[] };
}

/**
 * The Media kit's copy, exactly as typed in Figma (media-kit, Content). The
 * pixel sizes come from the imports, and each JPG or PNG label names a size
 * `media-kit.test.ts` checks against its file (D4).
 */
export const mediaKit = {
  eyebrow: 'Media kit',
  lede: "Photos, bios and logos for your event page, publication or promo post. They're free to use as they are.",
  title: 'Could have been an email',
  headshots: {
    description:
      'Square, high-resolution photos for event pages and promo graphics.',
    id: 'headshots',
    title: 'Headshots',
    items: [
      {
        alt: 'Daniel Yuschick smiling softly at the camera, in a black cap and hoodie, in front of dark floral wallpaper.',
        fileName: 'daniel-yuschick--official.jpg',
        image: officialHeadshot,
        label: 'Download JPG (896 KB)',
        subtitle: `${String(officialHeadshot.width)} × ${String(officialHeadshot.height)} px`,
        title: 'Official headshot',
      },
      {
        alt: 'Daniel Yuschick smiling softly at the camera, in a black cap and hoodie.',
        fileName: 'daniel-yuschick--official--transparent.png',
        image: transparentHeadshot,
        label: 'Download PNG (2.1 MB)',
        subtitle: 'Transparent PNG',
        title: 'Background removed',
      },
    ],
  },
  bios: {
    description: 'Written in the third person. Use either one as it is.',
    id: 'bios',
    title: 'Bios',
    items: [
      {
        copyLabel: 'Copy short bio',
        text: "Daniel Yuschick is a Design Systems Architect who thrives at the intersection of design and development, specializing in turning design intent into accessible, AI-ready design systems that teams actually want to use. Also a fiction author, he brings a storyteller's lens to his work.",
        title: 'Short bio',
      },
      {
        copyLabel: 'Copy regular bio',
        text: "Daniel Yuschick thrives at the intersection of design and development, specializing in turning design intent into accessible, AI-ready design systems that teams actually want to use. As a Design Systems Architect, he is dedicated to bridging the gaps between design, code, and people, while mentoring through Helsinki-based non-profits Codebar and Hive Helsinki. Also a fiction author, Daniel brings a storyteller's lens to his work, balanced with a love for great chocolate and beautiful tattoos.",
        title: 'Regular bio',
      },
    ],
  },
  logoMarks: {
    description: 'SVG files that scale to any size, in two colours.',
    id: 'logo-mark',
    title: 'Logo mark',
    items: [
      {
        background: 'light',
        fileName: 'daniel-yuschick--logo--mark.svg',
        image: markOnLight,
        label: 'Download SVG',
        title: 'For light backgrounds',
      },
      {
        background: 'dark',
        fileName: 'daniel-yuschick--logo--mark--on-dark.svg',
        image: markOnDark,
        label: 'Download SVG',
        title: 'For dark backgrounds',
      },
    ],
  },
  profiles: {
    description: 'For introductions, and for tagging me in promo posts.',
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
  },
} satisfies MediaKitContent;
