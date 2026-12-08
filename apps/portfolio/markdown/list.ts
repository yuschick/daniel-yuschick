export interface ListOptions {
  /** Already-rendered Markdown, one string per item. */
  items: string[];
}

/**
 * Renders a bullet list. An item's later lines are indented under it, so an
 * item can hold a nested list.
 *
 * @returns The list, one `- ` line per item.
 */
export function list({ items }: ListOptions): string {
  return items.map((item) => `- ${item.replaceAll('\n', '\n  ')}`).join('\n');
}
