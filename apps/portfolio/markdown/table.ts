export interface TableOptions {
  /** The header row's cells, already rendered. */
  head: string[];
  /** Each body row's cells, already rendered. */
  rows: string[][];
}

/** A row of cells. A `|` would end its cell, so each is escaped, in code too. */
function row(cells: string[]): string {
  return `| ${cells.map((cell) => cell.replaceAll('|', String.raw`\|`)).join(' | ')} |`;
}

/**
 * Renders a table.
 *
 * @returns The table, one line per row.
 */
export function table({ head, rows }: TableOptions): string {
  return [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');
}
