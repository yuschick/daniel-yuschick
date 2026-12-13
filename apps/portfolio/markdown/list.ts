export interface ListOptions {
  /** Already-rendered Markdown, one string per item. */
  items: string[];
  /** Whether the items are numbered, such as steps (article D25). */
  ordered?: boolean;
}

/**
 * Renders a list, bulleted unless it's ordered. An item's later lines are indented under it, so an
 * item can hold a nested list.
 *
 * @returns The list, one `- ` or `1. ` line per item.
 */
export function list({ items, ordered = false }: ListOptions): string {
  return items
    .map((item, index) => {
      const marker = ordered ? `${String(index + 1)}.` : '-';
      const indent = ' '.repeat(marker.length + 1);

      return `${marker} ${item.replaceAll('\n', `\n${indent}`)}`;
    })
    .join('\n');
}
