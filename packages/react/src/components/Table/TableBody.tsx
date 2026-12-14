import { getTablePartProps } from './getTableProps';
import type { TableBodyProps } from './Table.types';

export const TableBody = function TableBody({
  ref: externalRef,
  children,
  ...htmlAttributes
}: TableBodyProps) {
  const { rootProps } = getTablePartProps({
    children,
    htmlAttributes,
    part: 'body',
  });

  return (
    <tbody ref={externalRef} {...rootProps}>
      {children}
    </tbody>
  );
};
