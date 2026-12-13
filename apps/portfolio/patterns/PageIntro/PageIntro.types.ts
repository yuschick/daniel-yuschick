import type { ReactNode } from 'react';

/** A page's intro heading block (speaking D9). */
export interface PageIntroContent {
  /** The line above the title, in sentence case: CSS uppercases it (A11Y-15). */
  eyebrow: string;
  /** The introduction under the title, in display/s (about D11). */
  lede: string;
  /** The page's `h1`, in sentence case: Heading uppercases it (A11Y-15). */
  title: string;
}

interface PageIntroBaseProps {
  /** What follows the lede at the intro's own spacing, such as Prose. */
  children?: ReactNode;
  /**
   * How wide the title runs. `prose`, the default, keeps it at the reading
   * measure with the rest. `fill` gives it the whole main column, for a long
   * title, and leaves its children's width to the page (article D7).
   */
  titleSize?: 'fill' | 'prose';
}

/** The eyebrow above the title. */
interface PageIntroEyebrowProps extends PageIntroBaseProps {
  breadcrumbs?: never;
  intro: PageIntroContent;
}

/** Breadcrumbs in the eyebrow's place, on a page below another (case-study D4). */
interface PageIntroBreadcrumbsProps extends PageIntroBaseProps {
  /** A `Breadcrumbs`, which says where the page sits. */
  breadcrumbs: ReactNode;
  intro: Omit<PageIntroContent, 'eyebrow'> & { eyebrow?: never };
}

export type PageIntroProps = PageIntroBreadcrumbsProps | PageIntroEyebrowProps;
