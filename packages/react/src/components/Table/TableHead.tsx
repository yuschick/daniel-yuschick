import { getTablePartProps } from './getTableProps';
import type { TableHeadProps } from './Table.types';

export const TableHead = function TableHead({
  ref: externalRef,
  children,
  ...htmlAttributes
}: TableHeadProps) {
  const { rootProps } = getTablePartProps({
    children,
    htmlAttributes,
    part: 'head',
  });

  return (
    <thead ref={externalRef} {...rootProps}>
      {children}
    </thead>
  );
};
