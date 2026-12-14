import type { ReactNode } from 'react';

interface PageLayoutBaseProps {
  /** The main column's blocks, in page order: PageIntro, then the rest. */
  children: ReactNode;
  /**
   * Whether a Section on the page surface follows, whose padding would
   * otherwise add to this band's own (home-shell D13).
   *
   * @default false
   */
  leadsSection?: boolean;
  /**
   * Where the main column sits (case-study D13). `fill`, for a page with
   * content below its intro that spans the content column, starts the column
   * at that content's edge and takes the rest of the row. `prose`, for a page
   * that ends with its prose, is the reading measure, centered with its aside.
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
   * What the page goes on with under the main column, beside the aside, such
   * as an article (article D9). It follows the aside in the HTML. The aside is
   * only its companion, so it's removed once the layout stacks: give it
   * nothing a reader can't do without.
   */
  body?: ReactNode;
}

/** The main column alone. */
interface PageLayoutMainOnlyProps {
  aside?: never;
  asideSize?: never;
  body?: never;
}

export type PageLayoutProps = PageLayoutBaseProps &
  (PageLayoutAsideProps | PageLayoutMainOnlyProps);
