import type { ReactNode } from 'react';

export interface DataTableProps {
  /** The header row's cells. */
  columns: ReactNode[];
  /** What the table holds, its accessible name. */
  label: string;
  /** Each body row's cells, in the columns' order. The first names its row. */
  rows: ReactNode[][];
}
