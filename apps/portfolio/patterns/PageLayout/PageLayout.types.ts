import type { ReactNode } from 'react';

interface PageLayoutBaseProps {
  /** The main column's blocks, in page order: PageIntro, then the rest. */
  children: ReactNode;
  /**
   * Where the main column sits (case-study D13). `fill`, for a page with
   * content below its intro that spans the content column, starts the column
   * at that content's edge and takes the rest of the row. `prose`, for a page
   * that ends with its prose, is the reading measure, centred with its aside.
   */
  mainSize: 'fill' | 'prose';
}

/** The main column beside one or more asides. */
interface PageLayoutAsideProps {
  /** One or more `PageAside`s, each with the layout's `asideSize`. */
  aside: ReactNode;
  /** The `size` of its `PageAside`s, whose width and stacking point it shares. */
  asideSize: 's' | 'm';
  /**
   * Keeps the aside from sizing the row (article D9). For a page whose main
   * content goes on in the band below: a longer aside runs down beside that
   * band's text instead of pushing it away. The band must leave the aside's
   * column free for as long as that takes.
   *
   * @default false
   */
  isAsideOverflowing?: boolean;
}

/** The main column alone. */
interface PageLayoutMainOnlyProps {
  aside?: never;
  asideSize?: never;
  isAsideOverflowing?: never;
}

export type PageLayoutProps = PageLayoutBaseProps &
  (PageLayoutAsideProps | PageLayoutMainOnlyProps);
