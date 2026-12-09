/** A page's intro heading block (speaking D9). */
export interface PageIntroContent {
  /** The line above the title, in sentence case: CSS uppercases it (A11Y-15). */
  eyebrow: string;
  /** The introduction under the title, in display/s (about D11). */
  lede: string;
  /** The page's `h1`, in sentence case: Heading uppercases it (A11Y-15). */
  title: string;
}

export interface PageIntroProps {
  intro: PageIntroContent;
}
