import type { ReactNode } from 'react';

export interface QuoteProps {
  /**
   * Who said it. Left out for a line pulled from the text around it, which
   * isn't a quotation (article D19).
   */
  attribution?: string;
  /** One or more `p` elements, which take the quote's type. */
  children: ReactNode;
}
