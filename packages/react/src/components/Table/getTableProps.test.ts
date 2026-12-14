import { createElement, Fragment } from 'react';
import { describe, expect, it } from 'vitest';

import { getTablePartProps, getTableProps } from './getTableProps';
import type {
  GetTablePartPropsOptions,
  GetTablePropsOptions,
  TablePart,
} from './Table.types';
import { TableBody } from './TableBody';
import { TableCell } from './TableCell';
import { TableColumnHeader } from './TableColumnHeader';
import { TableHead } from './TableHead';
import { TableRow } from './TableRow';
import { TableRowHeader } from './TableRowHeader';

// The functions validate children without rendering them, so they need no keys.
const columnHeader = createElement(TableColumnHeader, null, 'Browser');
const rowHeader = createElement(TableRowHeader, null, 'Firefox');
const cell = createElement(TableCell, null, 'From version 147');
const row = createElement(TableRow, null, columnHeader);
const head = createElement(TableHead, null, row);
const body = createElement(TableBody, null, row);

function renderTableProps(options: Partial<GetTablePropsOptions> = {}) {
  return getTableProps({
    ariaLabel: 'Browser support',
    children: [head, body],
    htmlAttributes: {},
    ...options,
  });
}

/** Children each part accepts, so a test can name only the part. */
const VALID_CHILDREN = {
  head: row,
  body: row,
  row: [columnHeader, rowHeader, cell],
  'column-header': 'Browser',
  'row-header': 'Firefox',
  cell: 'From version 147',
} satisfies Record<TablePart, React.ReactNode>;

function renderPartProps({
  part,
  ...options
}: Partial<GetTablePartPropsOptions> & { part: TablePart }) {
  return getTablePartProps({
    children: VALID_CHILDREN[part],
    htmlAttributes: {},
    part,
    ...options,
  });
}

const TABLE_PARTS = [
  'head',
  'body',
  'row',
  'column-header',
  'row-header',
  'cell',
] as const satisfies readonly TablePart[];

/** The parts whose children are the consumer's own, so nothing is validated. */
const CELL_PARTS = [
  'column-header',
  'row-header',
  'cell',
] as const satisfies readonly TablePart[];

/** The parts with no `scope`. */
const UNSCOPED_PARTS = [
  'head',
  'body',
  'row',
  'cell',
] as const satisfies readonly TablePart[];

/** Every invalid render throws through the logger, with Table's scope. */
const TABLE_ERROR = /^\[@dy-react\/table\] /;

/** A component of the consumer's own around a part, which fails the validation. */
function ConsumerWrapper() {
  return row;
}

/** Children no part that holds other parts accepts. */
const UNSUPPORTED_CHILDREN = [
  ['text', 'A loose string', /the text "A loose string"/],
  ['a number', 42, /the number 42/],
  ['a Fragment', createElement(Fragment, null, row), /a Fragment/],
  ['a native element', createElement('tr'), /<tr>/],
  [
    'a component of the consumer’s own',
    createElement(ConsumerWrapper),
    /<ConsumerWrapper>/,
  ],
] as const satisfies readonly (readonly [string, React.ReactNode, RegExp])[];

describe('getTableProps', () => {
  describe('validating children', () => {
    it('accepts one Head, then one Body', () => {
      expect(() => renderTableProps()).not.toThrow();
    });

    it('skips null, undefined and booleans', () => {
      expect(() =>
        renderTableProps({ children: [false, head, null, undefined, body] }),
      ).not.toThrow();
    });

    it.each([
      ['Head', [body], /Table\.Head is missing/],
      ['Body', [head], /Table\.Body is missing/],
      ['everything', null, /Table\.Head is missing/],
    ])('throws when %s is missing', (_part, children, message) => {
      expect(() => renderTableProps({ children })).toThrow(TABLE_ERROR);
      expect(() => renderTableProps({ children })).toThrow(message);
    });

    it.each([
      ['Head', [head, head, body], /Table\.Head appears more than once/],
      ['Body', [head, body, body], /Table\.Body appears more than once/],
    ])('throws when %s appears twice', (_part, children, message) => {
      expect(() => renderTableProps({ children })).toThrow(TABLE_ERROR);
      expect(() => renderTableProps({ children })).toThrow(message);
    });

    it('throws when Body comes before Head', () => {
      const children = [body, head];

      expect(() => renderTableProps({ children })).toThrow(TABLE_ERROR);
      expect(() => renderTableProps({ children })).toThrow(/out of order/);
    });

    it.each(UNSUPPORTED_CHILDREN)(
      'throws when a child is %s',
      (_case, child, description) => {
        const children = [head, child, body];

        expect(() => renderTableProps({ children })).toThrow(TABLE_ERROR);
        expect(() => renderTableProps({ children })).toThrow(
          /Table accepts only Table\.Head, Table\.Body/,
        );
        expect(() => renderTableProps({ children })).toThrow(description);
      },
    );

    it('throws when a Row is a direct child', () => {
      expect(() => renderTableProps({ children: [head, row, body] })).toThrow(
        /found <TableRow>/,
      );
    });
  });

  describe('merging props', () => {
    it('gives the frame its class and nothing else', () => {
      const { frameProps } = renderTableProps({
        htmlAttributes: { id: 'support' },
      });

      expect(Object.keys(frameProps)).toEqual(['className']);
      expect(frameProps.className).toContain('frame');
    });

    it('gives the table its class, its name and the native attributes', () => {
      const { tableProps } = renderTableProps({
        htmlAttributes: { 'aria-describedby': 'note', id: 'support' },
      });

      expect(tableProps.className).toContain('table');
      expect(tableProps['aria-label']).toBe('Browser support');
      expect(tableProps['aria-describedby']).toBe('note');
      expect(tableProps.id).toBe('support');
    });

    it('never gives the table a role, a tab stop or a style', () => {
      const { tableProps } = renderTableProps();

      expect(tableProps).not.toHaveProperty('role');
      expect(tableProps).not.toHaveProperty('tabIndex');
      expect(tableProps).not.toHaveProperty('style');
    });
  });
});

describe('getTablePartProps', () => {
  describe('validating children', () => {
    it.each(TABLE_PARTS)('accepts valid children in the %s', (part) => {
      expect(() => renderPartProps({ part })).not.toThrow();
    });

    it.each([
      ['no Row', [], 0],
      ['only skipped values', [null, false], 0],
      ['two Rows', [row, row], 2],
    ])('throws when Head holds %s', (_case, children, count) => {
      expect(() => renderPartProps({ children, part: 'head' })).toThrow(
        TABLE_ERROR,
      );
      expect(() => renderPartProps({ children, part: 'head' })).toThrow(
        `Table.Head needs exactly one Table.Row, but found ${String(count)}.`,
      );
    });

    it.each([
      ['no Rows', []],
      ['many Rows', [row, row, row]],
      ['Rows in a nested array', [[row, row], row]],
      ['skipped values', [null, undefined, false, true, row]],
    ])('accepts %s in Body', (_case, children) => {
      expect(() => renderPartProps({ children, part: 'body' })).not.toThrow();
    });

    it('accepts an empty Row', () => {
      expect(() =>
        renderPartProps({ children: null, part: 'row' }),
      ).not.toThrow();
    });

    it.each(UNSUPPORTED_CHILDREN)(
      'throws when Head, Body or Row holds %s',
      (_case, child, description) => {
        const owners = [
          ['head', /Table\.Head accepts only Table\.Row /],
          ['body', /Table\.Body accepts only Table\.Row /],
          [
            'row',
            /Table\.Row accepts only Table\.ColumnHeader, Table\.RowHeader, Table\.Cell /,
          ],
        ] satisfies [TablePart, RegExp][];

        for (const [part, message] of owners) {
          const render = () => renderPartProps({ children: child, part });

          expect(render).toThrow(TABLE_ERROR);
          expect(render).toThrow(message);
          expect(render).toThrow(description);
        }
      },
    );

    it('throws when Head or Body holds a cell, or Row holds a Row', () => {
      expect(() => renderPartProps({ children: cell, part: 'head' })).toThrow(
        /found <TableCell>/,
      );
      expect(() => renderPartProps({ children: cell, part: 'body' })).toThrow(
        /found <TableCell>/,
      );
      expect(() => renderPartProps({ children: row, part: 'row' })).toThrow(
        /found <TableRow>/,
      );
    });

    it.each(CELL_PARTS)('accepts anything in the %s', (part) => {
      expect(() =>
        renderPartProps({
          children: ['Text ', createElement('code', null, 'code'), 42],
          part,
        }),
      ).not.toThrow();
    });
  });

  describe('resolving props', () => {
    it.each(TABLE_PARTS)('resolves the %s class', (part) => {
      const { rootProps } = renderPartProps({ part });

      expect(rootProps.className).toContain(part);
    });

    it('fixes the scope of the two headers, and sets none elsewhere', () => {
      expect(renderPartProps({ part: 'column-header' }).rootProps.scope).toBe(
        'col',
      );
      expect(renderPartProps({ part: 'row-header' }).rootProps.scope).toBe(
        'row',
      );
      for (const part of UNSCOPED_PARTS) {
        expect(renderPartProps({ part }).rootProps).not.toHaveProperty('scope');
      }
    });

    it.each(TABLE_PARTS)('keeps a native attribute on the %s', (part) => {
      const { rootProps } = renderPartProps({
        htmlAttributes: { 'aria-describedby': 'note', id: 'part' },
        part,
      });

      expect(rootProps.id).toBe('part');
      expect(rootProps['aria-describedby']).toBe('note');
      expect(rootProps).not.toHaveProperty('role');
      expect(rootProps).not.toHaveProperty('tabIndex');
    });

    it('keeps the attributes that span and relate cells', () => {
      const { rootProps } = getTablePartProps({
        children: 'From version 147',
        htmlAttributes: { colSpan: 2, headers: 'support', rowSpan: 3 },
        part: 'cell',
      });

      expect(rootProps.colSpan).toBe(2);
      expect(rootProps.headers).toBe('support');
      expect(rootProps.rowSpan).toBe(3);
    });
  });
});
