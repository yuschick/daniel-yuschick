import { ScrollRegion } from '../ScrollRegion';
import { getTableProps } from './getTableProps';
import type { TableProps } from './Table.types';
import { TableBody } from './TableBody';
import { TableCell } from './TableCell';
import { TableColumnHeader } from './TableColumnHeader';
import { TableHead } from './TableHead';
import { TableRow } from './TableRow';
import { TableRowHeader } from './TableRowHeader';

export const Table = function Table({
  ref: externalRef,
  'aria-label': ariaLabel,
  children,
  ...htmlAttributes
}: TableProps) {
  const { frameProps, tableProps } = getTableProps({
    ariaLabel,
    children,
    htmlAttributes,
  });

  return (
    <div {...frameProps}>
      <ScrollRegion aria-label={ariaLabel}>
        <table ref={externalRef} {...tableProps}>
          {children}
        </table>
      </ScrollRegion>
    </div>
  );
};

// The parts are static properties, so consumers write Table.Head and so on (FS-04).
Table.Head = TableHead;
Table.Body = TableBody;
Table.Row = TableRow;
Table.ColumnHeader = TableColumnHeader;
Table.RowHeader = TableRowHeader;
Table.Cell = TableCell;
