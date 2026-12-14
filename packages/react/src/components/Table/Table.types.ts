import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';

/**
 * The native attributes the `<table>` accepts. A role or a tab stop would break
 * its semantics, `aria-label` is its one name, `hidden` and `aria-hidden` would
 * leave the frame and the region behind, and `className` and `style` are
 * removed so a table can't be restyled off its tokens (D3, D4).
 */
type TableHTMLAttributes = SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLTableElement>,
  | 'aria-hidden'
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'hidden'
  | 'role'
  | 'tabIndex'
>;

/** The native attributes `Table.Head` and `Table.Body` accept (D4). */
type TableSectionHTMLAttributes = SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLTableSectionElement>,
  'children' | 'dangerouslySetInnerHTML' | 'role' | 'tabIndex'
>;

/** The native attributes `Table.Row` accepts (D4). */
type TableRowHTMLAttributes = SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLTableRowElement>,
  'children' | 'dangerouslySetInnerHTML' | 'role' | 'tabIndex'
>;

/**
 * The native attributes the two headers accept. The part sets `scope`, and
 * `align` is an obsolete attribute that would restyle the cell (D4).
 */
type TableHeaderHTMLAttributes = SanitizedHTMLAttributes<
  React.ThHTMLAttributes<HTMLTableCellElement>,
  | 'align'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'scope'
  | 'tabIndex'
>;

/** The native attributes `Table.Cell` accepts, without the obsolete ones that would restyle it (D4). */
type TableCellHTMLAttributes = SanitizedHTMLAttributes<
  React.TdHTMLAttributes<HTMLTableCellElement>,
  | 'align'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'height'
  | 'role'
  | 'scope'
  | 'tabIndex'
  | 'valign'
  | 'width'
>;

export interface TableHeadProps extends TableSectionHTMLAttributes {
  /** One `Table.Row`, holding the column headers. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLTableSectionElement>;
}

export interface TableBodyProps extends TableSectionHTMLAttributes {
  /** `Table.Row` elements. None, such as an empty array, is valid. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLTableSectionElement>;
}

export interface TableRowProps extends TableRowHTMLAttributes {
  /** `Table.ColumnHeader`, `Table.RowHeader` and `Table.Cell` elements. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLTableRowElement>;
}

export interface TableColumnHeaderProps extends TableHeaderHTMLAttributes {
  /** What the column holds. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLTableCellElement>;
}

export interface TableRowHeaderProps extends TableHeaderHTMLAttributes {
  /** What names the row. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLTableCellElement>;
}

export interface TableCellProps extends TableCellHTMLAttributes {
  /** The value. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLTableCellElement>;
}

export interface TableProps extends TableHTMLAttributes {
  /** What the table compares, such as "Browser support", unique on the page. Names the table, and the region around it while it scrolls (D3). */
  'aria-label': string;
  /** One `Table.Head`, then one `Table.Body`. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLTableElement>;
}

/** The parts, named after their classes. */
export type TablePart =
  'head' | 'body' | 'row' | 'column-header' | 'row-header' | 'cell';

type TablePartOwnProps = 'children' | 'ref';

export interface GetTablePropsOptions {
  ariaLabel: string;
  /** The children to validate: Table renders them as they are. */
  children: React.ReactNode;
  htmlAttributes: Omit<TableProps, TablePartOwnProps | 'aria-label'>;
}

export interface GetTablePropsReturn {
  /** The frame's class. It takes nothing from the consumer (D2). */
  frameProps: React.ComponentPropsWithoutRef<'div'>;
  // The ref stays in the component: a plain function that's handed one could read it during render.
  tableProps: React.ComponentPropsWithoutRef<'table'>;
}

/** The native attributes of any part, once the component has taken its own props out. */
export type TablePartHTMLAttributes =
  | Omit<TableHeadProps | TableBodyProps, TablePartOwnProps>
  | Omit<TableRowProps, TablePartOwnProps>
  | Omit<TableColumnHeaderProps | TableRowHeaderProps, TablePartOwnProps>
  | Omit<TableCellProps, TablePartOwnProps>;

export interface GetTablePartPropsOptions<
  Attributes extends TablePartHTMLAttributes = TablePartHTMLAttributes,
> {
  /** The children to validate: the part renders them as they are. */
  children: React.ReactNode;
  htmlAttributes: Attributes;
  part: TablePart;
}

export interface GetTablePartPropsReturn<
  Attributes extends TablePartHTMLAttributes = TablePartHTMLAttributes,
> {
  // The ref stays in the component: a plain function that's handed one could read it during render.
  // The attributes keep the part's own type, because an event handler for one element isn't assignable to another's.
  rootProps: Attributes &
    Pick<React.ComponentPropsWithoutRef<'th'>, 'className' | 'scope'>;
}
