import { ScrollRegion } from '@portfolio-patterns/ScrollRegion';

import styles from './DataTable.module.css';
import type { DataTableProps } from './DataTable.types';

/**
 * A real table: a header for each column and each row, so a screen reader
 * can say where a cell sits. The stripes are decoration. On a narrow screen
 * it keeps its columns and scrolls (article D17).
 */
export const DataTable = function DataTable({
  columns,
  label,
  rows,
}: DataTableProps) {
  return (
    <div className={styles['data-table']}>
      <ScrollRegion label={label}>
        <table aria-label={label} className={styles.table}>
          <thead>
            <tr>
              {columns.map((column, index) => (
                // eslint-disable-next-line @eslint-react/no-array-index-key -- a static table's cells are known only by their position; TODO: give each column an id if tables ever reorder
                <th className={styles.column} key={index} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, ...cells], rowIndex) => (
              // eslint-disable-next-line @eslint-react/no-array-index-key -- as the columns above; TODO: the same
              <tr className={styles.row} key={rowIndex}>
                <th className={styles.name} scope="row">
                  {name}
                </th>
                {cells.map((cell, cellIndex) => (
                  // eslint-disable-next-line @eslint-react/no-array-index-key -- as the columns above; TODO: the same
                  <td className={styles.cell} key={cellIndex}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
    </div>
  );
};
