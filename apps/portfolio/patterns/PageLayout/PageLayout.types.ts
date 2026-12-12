import type { ReactNode } from 'react';

interface PageLayoutBaseProps {
  /** The main column's blocks, in page order: PageIntro, then the rest. */
  children: ReactNode;
  /**
   * The main column's width: `prose` is the reading measure, centred in the
   * content column with its aside, and `fill` is the rest of the row, from
   * the content column's start, for a page whose cards or images are wider
   * than its text.
   */
  mainSize: 'fill' | 'prose';
}

/** The main column beside one or more asides. */
interface PageLayoutAsideProps {
  /** One or more `PageAside`s, each with the layout's `asideSize`. */
  aside: ReactNode;
  /** The `size` of its `PageAside`s, whose width and stacking point it shares. */
  asideSize: 's' | 'm';
}

/** The main column alone. */
interface PageLayoutMainOnlyProps {
  aside?: never;
  asideSize?: never;
}

export type PageLayoutProps = PageLayoutBaseProps &
  (PageLayoutAsideProps | PageLayoutMainOnlyProps);
