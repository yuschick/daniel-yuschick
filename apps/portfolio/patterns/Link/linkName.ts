export interface LinkNameOptions {
  /** What the link points at: the item its list item names, such as a case study's organisation. */
  context: string;
  /** The link's visible text, such as "Slides". */
  label: string;
}

/**
 * The accessible name of a link whose visible text repeats on the page, such
 * as "Slides" or "Read article". A list of links or a rotor reads names out
 * of context, so each one adds what it points at. The name starts with the
 * visible text, so it still contains it (2.5.3 Label in Name, A11Y-04).
 *
 * @returns The name to pass to `aria-label`: "Slides: Codebase to Community, Converge".
 */
export function linkName({ context, label }: LinkNameOptions): string {
  return `${label}: ${context}`;
}
