import { getTablePartProps } from './getTableProps';
import type { TableColumnHeaderProps } from './Table.types';

export const TableColumnHeader = function TableColumnHeader({
  ref: externalRef,
  children,
  ...htmlAttributes
}: TableColumnHeaderProps) {
  const { rootProps } = getTablePartProps({
    children,
    htmlAttributes,
    part: 'column-header',
  });

  return (
    <th ref={externalRef} {...rootProps}>
      {children}
    </th>
  );
};
