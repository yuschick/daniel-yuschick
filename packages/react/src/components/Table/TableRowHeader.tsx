import { getTablePartProps } from './getTableProps';
import type { TableRowHeaderProps } from './Table.types';

export const TableRowHeader = function TableRowHeader({
  ref: externalRef,
  children,
  ...htmlAttributes
}: TableRowHeaderProps) {
  const { rootProps } = getTablePartProps({
    children,
    htmlAttributes,
    part: 'row-header',
  });

  return (
    <th ref={externalRef} {...rootProps}>
      {children}
    </th>
  );
};
