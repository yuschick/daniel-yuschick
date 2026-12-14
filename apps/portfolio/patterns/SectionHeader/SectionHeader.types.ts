/**
 * A section header's one action: `link` goes to the section's full list (a
 * "see all" link), `ask` is a call to get in touch.
 */
export interface SectionAction {
  /** The destination, decided by the `Link` adapter (home-shell D10). */
  href: string;
  /** `link` renders a ghost Anchor, `ask` a filled one. Both take an arrow (home-sections D5). */
  kind: 'ask' | 'link';
  /** The visible text, which is also the accessible name. */
  label: string;
}

export interface SectionHeaderProps {
  /** The optional action at the end of the header. */
  action?: SectionAction;
  /** The line under the title. */
  description?: string;
  /** The `h2`'s id, which the section's `aria-labelledby` points at (D16). */
  id: string;
  /** Lets a fragment or a script focus the `h2`, for a link that lands on it (writing D7). */
  isFocusTarget?: boolean;
  /** The inverse appearance, for a header on a brand fill (PROP-03). */
  isInverse?: boolean;
  /** The `h2`'s text. */
  title: string;
}
