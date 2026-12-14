import { logger } from '@package-internal/utils/logger';
import { mergeProps } from '@package-internal/utils/mergeProps';
import { Children, Fragment, isValidElement } from 'react';

import styles from './Table.module.css';
import type {
  GetTablePartPropsOptions,
  GetTablePartPropsReturn,
  GetTablePropsOptions,
  GetTablePropsReturn,
  TablePart,
  TablePartHTMLAttributes,
} from './Table.types';
import { TableBody } from './TableBody';
import { TableCell } from './TableCell';
import { TableColumnHeader } from './TableColumnHeader';
import { TableHead } from './TableHead';
import { TableRow } from './TableRow';
import { TableRowHeader } from './TableRowHeader';

const SCOPE = 'Table';

/** The `scope` each header part fixes (A11Y-13). */
const HEADER_SCOPES: Partial<Record<TablePart, 'col' | 'row'>> = {
  'column-header': 'col',
  'row-header': 'row',
};

interface ReadPartNamesOptions {
  /** The parts this one accepts. */
  accepted: { component: React.ElementType; name: string }[];
  children: React.ReactNode;
  /** The part whose children these are, such as `Table.Head`. */
  owner: string;
}

/** Names a child that isn't a part, for the error message. */
function describeChild(child: React.ReactNode): string {
  if (typeof child === 'string') {
    return `the text "${child}"`;
  }
  if (typeof child === 'number' || typeof child === 'bigint') {
    return `the number ${String(child)}`;
  }
  if (!isValidElement(child)) {
    return 'a value that isn’t an element';
  }
  if (child.type === Fragment) {
    return 'a Fragment';
  }
  if (typeof child.type === 'string') {
    return `<${child.type}>`;
  }
  return typeof child.type === 'function' && child.type.name
    ? `<${child.type.name}>`
    : 'an element';
}

/**
 * Reports every child that isn't an accepted part (RX-08, D5), and returns the
 * names of those that are, in order. `null`, `undefined` and booleans are
 * skipped, so parts can be conditional.
 */
function readPartNames({
  accepted,
  children,
  owner,
}: ReadPartNamesOptions): string[] {
  const names: string[] = [];

  Children.forEach(children, (child) => {
    if (child === null || child === undefined || typeof child === 'boolean') {
      return;
    }
    const part = isValidElement(child)
      ? accepted.find(({ component }) => component === child.type)
      : undefined;
    if (!part) {
      logger.error({
        message: `${owner} accepts only ${accepted.map(({ name }) => name).join(', ')} as direct children, but found ${describeChild(child)}.`,
        scope: SCOPE,
      });
      return;
    }
    names.push(part.name);
  });

  return names;
}

/** Table holds one Table.Head, then one Table.Body (D5). */
function validateTableChildren(children: React.ReactNode) {
  // The accepted parts are listed in each function, not at module level: the
  // parts import this module, so they aren't initialized when it first runs.
  const accepted = [
    { component: TableHead, name: 'Table.Head' },
    { component: TableBody, name: 'Table.Body' },
  ];
  const names = readPartNames({ accepted, children, owner: 'Table' });

  for (const { name } of accepted) {
    const count = names.filter((partName) => partName === name).length;
    if (count === 0) {
      logger.error({
        message: `${name} is missing. A Table needs one Table.Head, then one Table.Body.`,
        scope: SCOPE,
      });
    }
    if (count > 1) {
      logger.error({
        message: `${name} appears more than once. A Table holds each part once.`,
        scope: SCOPE,
      });
    }
  }

  if (names[0] === 'Table.Body') {
    logger.error({
      message:
        'Table.Body is out of order. A Table holds its Table.Head first, then its Table.Body.',
      scope: SCOPE,
    });
  }
}

/** Validates the children of the parts that hold other parts (D5). The cells hold anything. */
function validatePartChildren({
  children,
  part,
}: Pick<GetTablePartPropsOptions, 'children' | 'part'>) {
  const row = { component: TableRow, name: 'Table.Row' };

  if (part === 'head') {
    const rows = readPartNames({
      accepted: [row],
      children,
      owner: 'Table.Head',
    });
    if (rows.length !== 1) {
      logger.error({
        message: `Table.Head needs exactly one Table.Row, but found ${String(rows.length)}.`,
        scope: SCOPE,
      });
    }
  }

  if (part === 'body') {
    readPartNames({ accepted: [row], children, owner: 'Table.Body' });
  }

  if (part === 'row') {
    readPartNames({
      accepted: [
        { component: TableColumnHeader, name: 'Table.ColumnHeader' },
        { component: TableRowHeader, name: 'Table.RowHeader' },
        { component: TableCell, name: 'Table.Cell' },
      ],
      children,
      owner: 'Table.Row',
    });
  }
}

/**
 * Holds the child validation, class resolution and prop merging for the Table
 * root (RX-09), which isn't exported from `index.ts`. It's a plain function,
 * not a hook, because it calls no React hook.
 *
 * @param options - The table's name, the children to validate and the consumer's remaining attributes.
 * @returns The finished props for the frame and for the `<table>`.
 */
export function getTableProps({
  ariaLabel,
  children,
  htmlAttributes,
}: GetTablePropsOptions): GetTablePropsReturn {
  validateTableChildren(children);

  const internalProps = {
    'aria-label': ariaLabel,
    className: styles.table,
  } satisfies React.ComponentPropsWithRef<'table'>;

  // RX-10's internalProps -> mergeProps -> mergedProps flow lives here, not in
  // Table.tsx, because RX-09 moves all prop computation out of the JSX.
  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return { frameProps: { className: styles.frame }, tableProps: mergedProps };
}

/**
 * Validates a part's children, resolves its class and, for a header, its
 * `scope`, and merges its props (RX-09). Each part's class names its element,
 * so it's the part's name.
 *
 * @param options - Which part, its children and the consumer's remaining attributes.
 * @returns The finished props for the part's element.
 */
export function getTablePartProps<Attributes extends TablePartHTMLAttributes>({
  children,
  htmlAttributes,
  part,
}: GetTablePartPropsOptions<Attributes>): GetTablePartPropsReturn<Attributes> {
  validatePartChildren({ children, part });

  const internalProps = {
    className: styles[part],
    ...(HEADER_SCOPES[part] ? { scope: HEADER_SCOPES[part] } : {}),
  } satisfies React.ComponentPropsWithRef<'th'>;

  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return { rootProps: mergedProps };
}
