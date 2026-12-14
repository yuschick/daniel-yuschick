import { getTablePartProps } from './getTableProps';
import type { TableCellProps } from './Table.types';

export const TableCell = function TableCell({
  ref: externalRef,
  children,
  ...htmlAttributes
}: TableCellProps) {
  const { rootProps } = getTablePartProps({
    children,
    htmlAttributes,
    part: 'cell',
  });

  return (
    <td ref={externalRef} {...rootProps}>
      {children}
    </td>
  );
};
