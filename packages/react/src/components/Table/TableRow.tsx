import { getTablePartProps } from './getTableProps';
import type { TableRowProps } from './Table.types';

export const TableRow = function TableRow({
  ref: externalRef,
  children,
  ...htmlAttributes
}: TableRowProps) {
  const { rootProps } = getTablePartProps({
    children,
    htmlAttributes,
    part: 'row',
  });

  return (
    <tr ref={externalRef} {...rootProps}>
      {children}
    </tr>
  );
};
