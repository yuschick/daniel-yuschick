import {
  CONFORMANCE_BOX_FIELDS,
  CONFORMANCE_BOX_NONE,
  CONFORMANCE_TEXT_FIELDS,
  checkConformance,
  createAdditionalTableGroups,
  createArgType,
  deriveConformanceCases,
  getBrowserCommands,
  getConformanceAxis,
  getConformanceKey,
  getConformanceVariants,
  measureToken,
  readElement,
  readStyle,
} from '@package-internal/utils/storybook';
import type {
  ConformanceFacts,
  ConformanceLayers,
} from '@package-internal/utils/storybook';
import facts from '@package-specs/table/table.facts.json';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Anchor } from '../Anchor';
import { Table } from './Table';
import type {
  TableBodyProps,
  TableCellProps,
  TableColumnHeaderProps,
  TableHeadProps,
  TableProps,
  TableRowHeaderProps,
  TableRowProps,
} from './Table.types';

// The types Table and its parts extend, for the props table (TS-01, D4).
const TABLE_HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLTableElement>, 'aria-hidden' | 'aria-label' | 'aria-labelledby' | 'children' | 'dangerouslySetInnerHTML' | 'hidden' | 'role' | 'tabIndex'>";
const SECTION_HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLTableSectionElement>, 'children' | 'dangerouslySetInnerHTML' | 'role' | 'tabIndex'>";
const ROW_HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLTableRowElement>, 'children' | 'dangerouslySetInnerHTML' | 'role' | 'tabIndex'>";
const HEADER_HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.ThHTMLAttributes<HTMLTableCellElement>, 'align' | 'children' | 'dangerouslySetInnerHTML' | 'role' | 'scope' | 'tabIndex'>";
const CELL_HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.TdHTMLAttributes<HTMLTableCellElement>, 'align' | 'children' | 'dangerouslySetInnerHTML' | 'height' | 'role' | 'scope' | 'tabIndex' | 'valign' | 'width'>";

const NAME = 'Browser support';

const BROWSERS = [
  { name: 'Chrome', support: 'From version 125' },
  { name: 'Firefox', support: 'From version 147' },
  { name: 'Safari', support: 'From version 26' },
  { name: 'Samsung Internet', support: 'From version 27' },
];

const LONG_ROW_HEADER = 'Chrome for Android, on phones and tablets';
const LONG_CELL =
  'Every version released in the last two and a half years, on every operating system that still gets security updates, and in every app that shows its pages in a web view.';

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

// Figma's `width` axis: the two containers it draws, not a prop (D8).
const WIDTH_AXIS = ['wide', 'narrow'] as const;
const CONTAINER_SIZES = {
  narrow: '342px',
  wide: '600px',
} satisfies Record<(typeof WIDTH_AXIS)[number], string>;

/** WCAG 1.4.12's text-spacing overrides, applied as a reader's style sheet would. */
const TEXT_SPACING = `[data-text-spacing="true"] * {
  letter-spacing: 0.12em !important;
  line-height: 1.5 !important;
  word-spacing: 0.16em !important;
}`;

const BOX_LAYOUT_FIELDS = [
  'alignCounter',
  'alignPrimary',
  'itemSpacing',
  'layoutMode',
  'paddingBottom',
  'paddingLeft',
  'paddingRight',
  'paddingTop',
];

const TEXT_STYLE_FIELDS = ['letterSpacing', 'lineHeight', 'textStyle'];

const TABLE_PATH = 'root/0:ScrollRegion › table';
const HEAD_PATH = `${TABLE_PATH}/0:Table.Head (thead) › Table.Row (tr)`;
const COLUMN_HEADER_NAME = 'Table.ColumnHeader (th scope="col")';
const ROW_HEADER_NAME = 'Table.RowHeader (th scope="row")';
const CELL_NAME = 'Table.Cell (td)';

/** A frame with no size or type of its own: only its fill reaches CSS. */
function createFillLayer(part: string): ConformanceLayers[string] {
  return {
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    // alignCounter, alignPrimary and layoutMode: Figma draws the table with
    // auto layout frames, and code uses the native table layout (D6).
    // itemSpacing and padding*: Figma pads the row and puts a gap between its
    // cells, and code pads the cells, checked by the Look story (D6).
    // width: the drawing's. The content sets the column widths (D8).
    ignored: [...BOX_LAYOUT_FIELDS, 'width'],
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    part,
  };
}

/** The text of a column header or a cell. */
function createTextLayer(part: string): ConformanceLayers[string] {
  return {
    fields: CONFORMANCE_TEXT_FIELDS,
    // letterSpacing: part of Figma's text style, whose 0 is the browser's
    // default, checked by the Look story (D7).
    // lineHeight: Figma's unbound 150% takes its token from D7, checked by the
    // Look story.
    // textStyle: no CSS equivalent; its bound tokens are checked here (D7).
    ignored: TEXT_STYLE_FIELDS,
    part,
  };
}

/** One body row, its row header and its cell, at their place in Figma's table. */
function createRowLayers({
  index,
  name,
}: {
  index: number;
  name: string;
}): ConformanceLayers {
  const path = `${TABLE_PATH}/${String(index)}:${name}`;
  const row = `tbody > tr:nth-child(${String(index)})`;

  return {
    [path]: createFillLayer(row),
    [`${path}/0:${ROW_HEADER_NAME}`]: createFillLayer(`${row} > th`),
    [`${path}/0:${ROW_HEADER_NAME}/0:Label`]: {
      ...createTextLayer(`${row} > th`),
      // fontFamily: the code font is Figma's sample content, not the part's
      // (D7). The rest are the same as every text layer's.
      ignored: [...TEXT_STYLE_FIELDS, 'fontFamily'],
    },
    [`${path}/1:${CELL_NAME}`]: createFillLayer(`${row} > td`),
    [`${path}/1:${CELL_NAME}/0:Label`]: createTextLayer(`${row} > td`),
  };
}

const CONFORMANCE_LAYERS: ConformanceLayers = {
  root: {
    fields: {
      fill: CONFORMANCE_BOX_FIELDS.fill,
      radius: CONFORMANCE_BOX_FIELDS.radius,
      stroke: CONFORMANCE_BOX_FIELDS.stroke,
    },
    // alignCounter, alignPrimary, itemSpacing, layoutMode and padding*: the
    // frame is a block with no spacing of its own (D2).
    // strokeWidth: Figma's unbound 1px takes its token from D9, checked by the
    // Look story.
    // width: the drawing's. The frame fills its container (D8).
    ignored: [...BOX_LAYOUT_FIELDS, 'strokeWidth', 'width'],
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    part: ':scope > div',
  },
  [TABLE_PATH]: createFillLayer('table'),
  [HEAD_PATH]: createFillLayer('thead'),
  [`${HEAD_PATH}/0:${COLUMN_HEADER_NAME}`]: createFillLayer(
    'thead th:nth-child(1)',
  ),
  [`${HEAD_PATH}/0:${COLUMN_HEADER_NAME}/0:Label`]: createTextLayer(
    'thead th:nth-child(1)',
  ),
  [`${HEAD_PATH}/1:${COLUMN_HEADER_NAME}`]: createFillLayer(
    'thead th:nth-child(2)',
  ),
  [`${HEAD_PATH}/1:${COLUMN_HEADER_NAME}/0:Label`]: createTextLayer(
    'thead th:nth-child(2)',
  ),
  ...createRowLayers({ index: 1, name: 'Table.Row (tr)' }),
  ...createRowLayers({ index: 2, name: 'Table.Row (tr, striped)' }),
  ...createRowLayers({ index: 3, name: 'Table.Row (tr)' }),
};

/**
 * Figma's compact token is the narrow end of the fluid token with the same
 * name, and only the fluid one reaches CSS (D14).
 */
const toFluidToken = (value: string | undefined) =>
  value?.replace('token:dy/compact/', 'token:dy/');

const FACTS: ConformanceFacts = facts.payload;

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: {
    ...FACTS,
    summarized: FACTS.summarized.map((layer) => ({
      ...layer,
      facts: layer.facts.map((fact) =>
        fact.values
          ? {
              ...fact,
              values: Object.fromEntries(
                Object.entries(fact.values).map(([variant, value]) => [
                  variant,
                  toFluidToken(value),
                ]),
              ),
            }
          : fact,
      ),
    })),
  },
  layers: CONFORMANCE_LAYERS,
});

// These only compile while the types reject an unnamed Table and the
// attributes D4 removes from it and from each part (TS-01, TS-08).
interface UnnamedProps {
  children: React.ReactNode;
}
type Rejects<Props, Attribute extends string> =
  Extract<keyof Props, Attribute> extends never ? true : false;
type PartAttribute =
  'className' | 'dangerouslySetInnerHTML' | 'role' | 'style' | 'tabIndex';

const REJECTS_UNNAMED: UnnamedProps extends TableProps ? false : true = true;
const REJECTS_TABLE_ATTRIBUTES: Rejects<
  TableProps,
  PartAttribute | 'aria-hidden' | 'aria-labelledby' | 'hidden'
> = true;
const REJECTS_HEAD_ATTRIBUTES: Rejects<TableHeadProps, PartAttribute> = true;
const REJECTS_BODY_ATTRIBUTES: Rejects<TableBodyProps, PartAttribute> = true;
const REJECTS_ROW_ATTRIBUTES: Rejects<TableRowProps, PartAttribute> = true;
const REJECTS_COLUMN_HEADER_ATTRIBUTES: Rejects<
  TableColumnHeaderProps,
  PartAttribute | 'align' | 'scope'
> = true;
const REJECTS_ROW_HEADER_ATTRIBUTES: Rejects<
  TableRowHeaderProps,
  PartAttribute | 'align' | 'scope'
> = true;
const REJECTS_CELL_ATTRIBUTES: Rejects<
  TableCellProps,
  PartAttribute | 'align' | 'height' | 'scope' | 'valign' | 'width'
> = true;

/** The head the stories share: one row with two column headers. */
const renderHead = () => (
  <Table.Head key="head">
    <Table.Row>
      <Table.ColumnHeader>Browser</Table.ColumnHeader>
      <Table.ColumnHeader>Support</Table.ColumnHeader>
    </Table.Row>
  </Table.Head>
);

/**
 * The head, then a body with a row for each browser. It returns an array, not
 * a Fragment, because Table accepts its parts only as direct children.
 */
const renderParts = (browsers = BROWSERS) => [
  renderHead(),
  <Table.Body key="body">
    {browsers.map(({ name, support }) => (
      <Table.Row key={name}>
        <Table.RowHeader>{name}</Table.RowHeader>
        <Table.Cell>{support}</Table.Cell>
      </Table.Row>
    ))}
  </Table.Body>,
];

const readContainer = (canvasElement: HTMLElement) =>
  readElement({ node: canvasElement.querySelector('[data-container]') });

/** The frame has no role and takes no attributes, so it's found from its container. */
const readFrame = (canvasElement: HTMLElement) =>
  readElement({ node: readContainer(canvasElement).firstElementChild });

/** The region appears once the browser has measured the table. */
const findRegion = (canvasElement: HTMLElement) =>
  within(canvasElement).findByRole('region', { name: NAME });

/** Checks that nothing wider than the container reaches the page. */
const expectNoPageScroll = async (canvasElement: HTMLElement) => {
  const container = readContainer(canvasElement);
  const page = document.documentElement;

  await expect(container.scrollWidth).toBe(container.clientWidth);
  await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
};

/** Checks that a narrow frame keeps the table's columns and scrolls them inside it. */
const expectScrollsInside = async (canvasElement: HTMLElement) => {
  const container = readContainer(canvasElement);
  const region = await findRegion(canvasElement);

  await expect(readFrame(canvasElement).offsetWidth).toBe(
    container.clientWidth,
  );
  await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
  await expectNoPageScroll(canvasElement);
};

/** Checks that every cell and the frame are as big as what they hold. */
const expectNothingCutOff = async (canvasElement: HTMLElement) => {
  const region = await findRegion(canvasElement);

  for (const cell of canvasElement.querySelectorAll('th, td')) {
    await expect(cell.scrollWidth).toBeLessThanOrEqual(cell.clientWidth);
    await expect(cell.scrollHeight).toBeLessThanOrEqual(cell.clientHeight);
  }
  await expect(region.scrollHeight).toBe(region.clientHeight);
};

/** The box of each line of text in an element, in order. */
const readLines = (element: HTMLElement) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  return [...range.getClientRects()];
};

/**
 * The parts' props, one `[Part] Props` category each. They aren't Table's own
 * props, so they're spread in like the native attribute groups.
 */
const PART_ARG_TYPES = {
  headChildren: createArgType({
    category: 'Table.Head Props',
    description:
      'One `Table.Row`, holding the column headers. Required. Anything else throws in development.',
    type: 'React.ReactNode',
  }),
  headRef: createArgType({
    category: 'Table.Head Props',
    description: 'A ref to the `<thead>`.',
    type: 'React.Ref<HTMLTableSectionElement>',
  }),
  headHtmlAttributes: createArgType({
    category: 'Table.Head Props',
    description: 'The native attributes merged onto the `<thead>`.',
    type: SECTION_HTML_ATTRIBUTES,
  }),
  bodyChildren: createArgType({
    category: 'Table.Body Props',
    description:
      '`Table.Row` elements. Required, but none, such as an empty array, is valid. Anything else throws in development.',
    type: 'React.ReactNode',
  }),
  bodyRef: createArgType({
    category: 'Table.Body Props',
    description: 'A ref to the `<tbody>`.',
    type: 'React.Ref<HTMLTableSectionElement>',
  }),
  bodyHtmlAttributes: createArgType({
    category: 'Table.Body Props',
    description: 'The native attributes merged onto the `<tbody>`.',
    type: SECTION_HTML_ATTRIBUTES,
  }),
  rowChildren: createArgType({
    category: 'Table.Row Props',
    description:
      '`Table.ColumnHeader`, `Table.RowHeader` and `Table.Cell` elements. Required. Anything else throws in development.',
    type: 'React.ReactNode',
  }),
  rowRef: createArgType({
    category: 'Table.Row Props',
    description: 'A ref to the `<tr>`.',
    type: 'React.Ref<HTMLTableRowElement>',
  }),
  rowHtmlAttributes: createArgType({
    category: 'Table.Row Props',
    description: 'The native attributes merged onto the `<tr>`.',
    type: ROW_HTML_ATTRIBUTES,
  }),
  columnHeaderChildren: createArgType({
    category: 'Table.ColumnHeader Props',
    description: 'What the column holds. Required.',
    type: 'React.ReactNode',
  }),
  columnHeaderRef: createArgType({
    category: 'Table.ColumnHeader Props',
    description: 'A ref to the `<th scope="col">`.',
    type: 'React.Ref<HTMLTableCellElement>',
  }),
  columnHeaderHtmlAttributes: createArgType({
    category: 'Table.ColumnHeader Props',
    description: 'The native attributes merged onto the `<th scope="col">`.',
    type: HEADER_HTML_ATTRIBUTES,
  }),
  rowHeaderChildren: createArgType({
    category: 'Table.RowHeader Props',
    description: 'What names the row. It stays on one line. Required.',
    type: 'React.ReactNode',
  }),
  rowHeaderRef: createArgType({
    category: 'Table.RowHeader Props',
    description: 'A ref to the `<th scope="row">`.',
    type: 'React.Ref<HTMLTableCellElement>',
  }),
  rowHeaderHtmlAttributes: createArgType({
    category: 'Table.RowHeader Props',
    description: 'The native attributes merged onto the `<th scope="row">`.',
    type: HEADER_HTML_ATTRIBUTES,
  }),
  cellChildren: createArgType({
    category: 'Table.Cell Props',
    description: 'The value. Required.',
    type: 'React.ReactNode',
  }),
  cellRef: createArgType({
    category: 'Table.Cell Props',
    description: 'A ref to the `<td>`.',
    type: 'React.Ref<HTMLTableCellElement>',
  }),
  cellHtmlAttributes: createArgType({
    category: 'Table.Cell Props',
    description:
      'The native attributes merged onto the `<td>`, such as `colSpan`.',
    type: CELL_HTML_ATTRIBUTES,
  }),
};

const meta = preview.meta({
  title: 'Components/Table',
  component: Table,
  // Each part gets its own tab in the props table.
  subcomponents: {
    'Table.Head': Table.Head,
    'Table.Body': Table.Body,
    'Table.Row': Table.Row,
    'Table.ColumnHeader': Table.ColumnHeader,
    'Table.RowHeader': Table.RowHeader,
    'Table.Cell': Table.Cell,
  },
  args: {
    'aria-label': NAME,
    children: renderParts(),
  },
  argTypes: {
    'aria-label': createArgType({
      control: 'text',
      description:
        'What the table compares, such as "Browser support". It names the table, and the region around it while it scrolls, so it has to be unique on the page and never empty. Required.',
      type: 'string',
    }),
    children: createArgType({
      description:
        'One `Table.Head`, then one `Table.Body`. Required. Anything else throws in development.',
      type: 'React.ReactNode',
    }),
    ref: createArgType({
      description: 'A ref to the `<table>`.',
      type: 'React.Ref<HTMLTableElement>',
    }),
    ...createAdditionalTableGroups({ htmlAttributes: TABLE_HTML_ATTRIBUTES }),
    ...PART_ARG_TYPES,
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `A data table, for comparing values across rows and columns. It's a compound component whose parts each render one native table element, so a screen reader can say which row and column a cell is in. Table draws the frame, stripes every second row of the body, and scrolls sideways inside a ScrollRegion when it's wider than its container. It isn't for layout, or for a simple list of terms.

\`\`\`tsx
import { Table } from '@dy/react';

<Table aria-label="Browser support">
  <Table.Head>
    <Table.Row>
      <Table.ColumnHeader>Browser</Table.ColumnHeader>
      <Table.ColumnHeader>Support</Table.ColumnHeader>
    </Table.Row>
  </Table.Head>
  <Table.Body>
    {browsers.map(({ name, support }) => (
      <Table.Row key={name}>
        <Table.RowHeader>{name}</Table.RowHeader>
        <Table.Cell>{support}</Table.Cell>
      </Table.Row>
    ))}
  </Table.Body>
</Table>;
\`\`\`

**Naming it.** \`aria-label\` says what the table compares, and is unique on the page. While the table scrolls, the name is also its region's, so a screen reader says it twice.

**Headers.** Give every column a \`Table.ColumnHeader\`, the first included. Give each row a \`Table.RowHeader\` when its first cell names the row, which is nearly always. Keep to one head row.

**Cells.** Don't leave a cell empty without saying why, for example "None". Wrap code in a row header or a cell in your app's own inline code style: Table doesn't style it.

**Mapping data.** Map your data straight to \`Table.Row\`. A component of your own around a row, or a Fragment, fails the validation and throws in development.

**Where it goes.** The frame and the odd rows have no fill, so put a Table on the page, raised or sunken surface, where its text has the contrast it needs.

**Narrow screens.** The table is at least \`34rem\` wide. In less space it keeps its columns and scrolls sideways inside its frame, and it becomes a tab stop, so the arrow keys can scroll it.

**Hiding it.** To hide a Table, hide the element around it. The \`<table>\` takes no \`hidden\`, because that would leave the frame behind.`,
      },
    },
  },
});

/**
 * Two columns in a container wide enough for them. The table, its headers and
 * its cells have their native roles and names, and nothing in it is a tab stop.
 */
export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const table = canvas.getByRole('table', { name: NAME });
    const [head, body] = within(table).getAllByRole('rowgroup');

    await expect(table.tagName).toBe('TABLE');
    await expect(head?.tagName).toBe('THEAD');
    await expect(body?.tagName).toBe('TBODY');
    await expect(within(table).getAllByRole('row')).toHaveLength(
      BROWSERS.length + 1,
    );
    for (const name of ['Browser', 'Support']) {
      const header = within(table).getByRole('columnheader', { name });
      await expect(header).toHaveAttribute('scope', 'col');
    }
    for (const { name, support } of BROWSERS) {
      const header = within(table).getByRole('rowheader', { name });
      await expect(header).toHaveAttribute('scope', 'row');
      await expect(
        within(table).getByRole('cell', { name: support }),
      ).toBeVisible();
    }
    for (const element of [table, ...table.querySelectorAll('*')]) {
      await expect(element).not.toHaveAttribute('role');
    }

    await expect(canvas.queryByRole('region')).toBeNull();
    await expect(
      canvasElement.querySelectorAll('[tabindex], a, button, input'),
    ).toHaveLength(0);
    await userEvent.tab();
    await expect(canvasElement).not.toContainElement(
      readElement({ node: document.activeElement }),
    );
  },
});

/**
 * The same table in a container 320px wide. It keeps its columns at their
 * 34rem minimum and scrolls inside the frame, and the page doesn't. Tab reaches
 * a region with the table's name, and the right arrow key scrolls it.
 */
export const Narrow = meta.story({
  render: (args) => (
    <>
      <button type="button">Before</button>
      <div data-container="" style={{ inlineSize: '320px' }}>
        <Table {...args} />
      </div>
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expectScrollsInside(canvasElement);
    const region = await findRegion(canvasElement);
    const table = canvas.getByRole('table', { name: NAME });
    const rootFontSize = Number.parseFloat(
      readStyle({
        cssProperty: 'font-size',
        element: document.documentElement,
      }),
    );
    await expect(table.offsetWidth).toBe(34 * rootFontSize);

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Before' })).toHaveFocus();
    await userEvent.tab();
    await expect(region).toHaveFocus();

    // The browser scrolls only for trusted input, which only a test run has.
    const commands = getBrowserCommands();
    if (commands) {
      await expect(region.scrollLeft).toBe(0);
      await commands.pressKey('ArrowRight');
      await waitFor(() => expect(region.scrollLeft).toBeGreaterThan(0));
    }
  },
});

/**
 * A Table as a flex item, in a parent 320px wide. The frame gets as narrow as
 * its parent, so the table scrolls inside it and the page doesn't.
 */
export const NarrowFlexParent = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div data-container="" style={{ display: 'flex', inlineSize: '320px' }}>
      <Table {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectScrollsInside(canvasElement);
  },
});

/**
 * A Table as a grid item, in a parent 320px wide. The frame gets as narrow as
 * its parent, so the table scrolls inside it and the page doesn't.
 */
export const NarrowGridParent = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div data-container="" style={{ display: 'grid', inlineSize: '320px' }}>
      <Table {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectScrollsInside(canvasElement);
  },
});

/**
 * Rows built by mapping over data. Every second row of the body has the raised
 * surface, the rows between them have no fill, and the head row isn't striped.
 */
export const MappedRows = meta.story({
  render: (args) => (
    <Table {...args}>
      {renderHead()}
      <Table.Body>
        {BROWSERS.map(({ name, support }) => (
          <Table.Row key={name}>
            <Table.RowHeader>{name}</Table.RowHeader>
            <Table.Cell>{support}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  ),
  play: async ({ canvas, canvasElement }) => {
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'var(--dy-color-surface-raised)';
    canvasElement.append(probe);
    const readFill = (element: Element) =>
      readStyle({ cssProperty: 'background-color', element });
    const raised = readFill(probe);
    probe.remove();
    const [headRow, ...bodyRows] = canvas.getAllByRole('row');

    await expect(raised).not.toBe(TRANSPARENT);
    await expect(readFill(readElement({ node: headRow }))).toBe(TRANSPARENT);
    await expect(bodyRows.map(readFill)).toEqual([
      TRANSPARENT,
      raised,
      TRANSPARENT,
      raised,
    ]);
  },
});

/**
 * A cell that spans two columns with the native `colSpan`, so it's as wide as
 * the two cells above it.
 */
export const ColumnSpan = meta.story({
  render: (args) => (
    <Table {...args}>
      <Table.Head>
        <Table.Row>
          <Table.ColumnHeader>Browser</Table.ColumnHeader>
          <Table.ColumnHeader>Desktop</Table.ColumnHeader>
          <Table.ColumnHeader>Mobile</Table.ColumnHeader>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.Row>
          <Table.RowHeader>Chrome</Table.RowHeader>
          <Table.Cell>From version 125</Table.Cell>
          <Table.Cell>From version 126</Table.Cell>
        </Table.Row>
        <Table.Row>
          <Table.RowHeader>Safari</Table.RowHeader>
          <Table.Cell colSpan={2}>From version 26 on both</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
  play: async ({ canvas }) => {
    const readInlineSize = (name: string) =>
      canvas.getByRole('cell', { name }).getBoundingClientRect().width;

    await expect(
      canvas.getByRole('cell', { name: 'From version 26 on both' }),
    ).toHaveAttribute('colspan', '2');
    await expect(readInlineSize('From version 26 on both')).toBeCloseTo(
      readInlineSize('From version 125') + readInlineSize('From version 126'),
      0,
    );
  },
});

/**
 * A link in a cell of a table that scrolls. Tab goes to the region first, then
 * to the link, then to what follows the table, and the link's focus ring fits
 * in the cell's padding.
 */
export const LinkInCell = meta.story({
  render: (args) => (
    <>
      <div data-container="" style={{ inlineSize: '320px' }}>
        <Table {...args}>
          {renderHead()}
          <Table.Body>
            <Table.Row>
              <Table.RowHeader>Firefox</Table.RowHeader>
              <Table.Cell>
                <Anchor href="#firefox">Release notes</Anchor>
              </Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
      </div>
      <button type="button">After</button>
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const region = await findRegion(canvasElement);
    const link = canvas.getByRole('link', { name: 'Release notes' });
    const cell = readElement({ node: link.closest('td') });

    await userEvent.tab();
    await expect(region).toHaveFocus();
    await userEvent.tab();
    await expect(link).toHaveFocus();

    const read = (cssProperty: string) =>
      Number.parseFloat(readStyle({ cssProperty, element: link }));
    const ring = read('outline-width') + read('outline-offset');
    const linkBox = link.getBoundingClientRect();
    const cellBox = cell.getBoundingClientRect();
    await expect(read('outline-width')).toBeGreaterThan(0);
    await expect(linkBox.top - ring).toBeGreaterThanOrEqual(cellBox.top);
    await expect(linkBox.left - ring).toBeGreaterThanOrEqual(cellBox.left);
    await expect(linkBox.bottom + ring).toBeLessThanOrEqual(cellBox.bottom);

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
  },
});

/**
 * A long row header beside a long cell. The row header stays on one line, the
 * cell wraps, and their first lines sit on the same baseline.
 */
export const LongContent = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div data-container="" style={{ inlineSize: '640px' }}>
      <Table {...args}>
        {renderHead()}
        <Table.Body>
          <Table.Row>
            <Table.RowHeader>{LONG_ROW_HEADER}</Table.RowHeader>
            <Table.Cell>{LONG_CELL}</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    </div>
  ),
  play: async ({ canvas }) => {
    const rowHeader = canvas.getByRole('rowheader', { name: LONG_ROW_HEADER });
    const cell = canvas.getByRole('cell', { name: LONG_CELL });
    const rowHeaderLines = readLines(rowHeader);
    const cellLines = readLines(cell);

    await expect(rowHeaderLines).toHaveLength(1);
    await expect(cellLines.length).toBeGreaterThan(1);
    for (const element of [rowHeader, cell]) {
      await expect(readStyle({ cssProperty: 'vertical-align', element })).toBe(
        'baseline',
      );
    }
    // Both cells have the same type, so the same baseline means the same box.
    await expect(rowHeaderLines[0]?.bottom).toBeCloseTo(
      cellLines[0]?.bottom ?? 0,
      0,
    );
  },
});

/**
 * A reader's own text spacing in a container 320px wide. The rows and the table
 * grow with the text, so nothing is cut off, and the page doesn't scroll.
 */
export const TextSpacing = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <>
      <style>{TEXT_SPACING}</style>
      <div
        data-container=""
        data-text-spacing="true"
        style={{ inlineSize: '320px' }}
      >
        <Table {...args}>
          {renderParts([
            ...BROWSERS,
            { name: LONG_ROW_HEADER, support: LONG_CELL },
          ])}
        </Table>
      </div>
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    // The spacing reaches the cells, so the checks below test something.
    await expect(
      readStyle({
        cssProperty: 'letter-spacing',
        element: canvas.getByRole('cell', { name: LONG_CELL }),
      }),
    ).not.toBe('normal');
    await expectScrollsInside(canvasElement);
    await expectNothingCutOff(canvasElement);
  },
});

/**
 * When the root font size doubles, the text, the rows and the table's minimum
 * width all grow. Nothing is cut off, and the table scrolls inside its frame.
 */
export const TextResize = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div data-container="" style={{ inlineSize: '640px' }}>
      <Table {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const table = canvas.getByRole('table', { name: NAME });
    const cell = canvas.getByRole('cell', { name: 'From version 147' });
    const measure = () => ({
      cellBlockSize: cell.offsetHeight,
      fontSize: Number.parseFloat(
        readStyle({ cssProperty: 'font-size', element: cell }),
      ),
      tableInlineSize: table.offsetWidth,
    });
    const rootStyle = document.documentElement.style;
    const originalFontSize = rootStyle.fontSize;
    const defaultFontSize = Number.parseFloat(
      readStyle({
        cssProperty: 'font-size',
        element: document.documentElement,
      }),
    );
    const before = measure();
    await expect(canvas.queryByRole('region')).toBeNull();

    rootStyle.fontSize = `${String(defaultFontSize * 2)}px`;
    try {
      const after = measure();

      await expect(after.fontSize).toBeGreaterThan(before.fontSize);
      await expect(after.cellBlockSize).toBeGreaterThan(before.cellBlockSize);
      await expect(after.tableInlineSize).toBe(34 * defaultFontSize * 2);
      await expectScrollsInside(canvasElement);
      await expectNothingCutOff(canvasElement);
    } finally {
      rootStyle.fontSize = originalFontSize;
    }
  },
});

/**
 * In a right-to-left container, the first column is on the right, the text
 * starts there, and a narrow table scrolls toward the left.
 */
export const RightToLeft = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div data-container="" dir="rtl" style={{ inlineSize: '320px' }}>
      <Table {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expectScrollsInside(canvasElement);
    const region = await findRegion(canvasElement);
    const readBox = (name: string) =>
      canvas.getByRole('columnheader', { name }).getBoundingClientRect();
    const firstText = readLines(
      canvas.getByRole('columnheader', { name: 'Browser' }),
    )[0];

    await expect(readBox('Browser').left).toBeGreaterThanOrEqual(
      readBox('Support').right - 1,
    );
    await expect(
      readBox('Browser').right - (firstText?.right ?? 0),
    ).toBeCloseTo(
      measureToken({ container: canvasElement, token: '--dy-space-m' }),
      0,
    );

    region.scrollLeft = -40;
    await expect(region.scrollLeft).toBe(-40);
    region.scrollLeft = 0;
  },
});

/**
 * In forced colors the browser drops the head's fill and the stripes. The frame
 * keeps its solid 1px border, and the column headers stay heavier than the rest.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div data-container="">
      <Table {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const readFrameStyle = (cssProperty: string) =>
      readStyle({ cssProperty, element: readFrame(canvasElement) });
    const readWeight = (element: Element) =>
      Number(readStyle({ cssProperty: 'font-weight', element }));

    await commands.emulateMedia({ forcedColors: 'active' });
    try {
      await expect(readFrameStyle('border-style')).toBe('solid');
      await expect(readFrameStyle('border-width')).toBe('1px');
      await expect(
        readWeight(canvas.getByRole('columnheader', { name: 'Browser' })),
      ).toBeGreaterThan(
        readWeight(canvas.getByRole('rowheader', { name: 'Chrome' })),
      );
    } finally {
      await commands.emulateMedia({ forcedColors: null });
    }
  },
});

/**
 * What Figma's frames and text styles can't say in CSS. The frame has the
 * default border width, clips its corners and is as wide as its container.
 * Every cell has the same padding, the body font and the default line height,
 * and its text starts at the start.
 */
export const Look = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div data-container="">
      <Table {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const measure = (token: string) =>
      `${String(measureToken({ container: canvasElement, token }))}px`;
    const frame = readFrame(canvasElement);
    const readFrameStyle = (cssProperty: string) =>
      readStyle({ cssProperty, element: frame });

    await expect(readFrameStyle('border-style')).toBe('solid');
    await expect(readFrameStyle('border-width')).toBe(
      measure('--dy-border-width-default'),
    );
    await expect(readFrameStyle('display')).toBe('block');
    await expect(readFrameStyle('overflow')).toBe('clip');
    await expect(frame).not.toHaveAttribute('role');
    await expect(frame.offsetWidth).toBe(
      readContainer(canvasElement).clientWidth,
    );
    await expect(canvas.getByRole('table').offsetWidth).toBe(frame.clientWidth);

    const cells = canvasElement.querySelectorAll('th, td');
    await expect(cells).toHaveLength((BROWSERS.length + 1) * 2);
    const probe = document.createElement('div');
    probe.style.font =
      'var(--dy-font-weight-regular) var(--dy-font-size-body-s) / var(--dy-font-line-height-default) var(--dy-font-family-body)';
    canvasElement.append(probe);
    const readProbe = (cssProperty: string) =>
      readStyle({ cssProperty, element: probe });
    const expected = {
      fontFamily: readProbe('font-family'),
      lineHeight: readProbe('line-height'),
    };
    probe.remove();

    for (const element of cells) {
      const read = (cssProperty: string) => readStyle({ cssProperty, element });

      await expect(read('display')).toBe('table-cell');
      await expect(read('padding')).toBe(
        `${measure('--dy-space-s')} ${measure('--dy-space-m')}`,
      );
      await expect(read('text-align')).toBe('start');
      await expect(read('vertical-align')).toBe('baseline');
      await expect(read('font-family')).toBe(expected.fontFamily);
      await expect(read('line-height')).toBe(expected.lineHeight);
      await expect(read('letter-spacing')).toBe('normal');
    }
  },
});

/**
 * `ref` and the native attributes reach the `<table>` and the native element of
 * every part, and the consumer's own handler runs. The frame takes nothing.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  args: { onClick: fn() },
  argTypes: {
    onClick: createArgType({
      category: 'HTML Attributes',
      description: 'A native attribute, here to show that they pass through.',
      type: 'React.MouseEventHandler<HTMLTableElement>',
    }),
  },
  render: ({ onClick }) => {
    const attach = (element: HTMLElement | null) => {
      element?.setAttribute('data-ref-attached', 'true');
    };
    return (
      <>
        <div data-container="">
          <Table
            aria-describedby="note"
            aria-label={NAME}
            id="table"
            onClick={onClick}
            ref={attach}
          >
            <Table.Head aria-describedby="note" id="head" ref={attach}>
              <Table.Row aria-describedby="note" id="row" ref={attach}>
                <Table.ColumnHeader
                  abbr="Browser"
                  aria-describedby="note"
                  id="column-header"
                  ref={attach}
                >
                  Browser name
                </Table.ColumnHeader>
                <Table.ColumnHeader>Support</Table.ColumnHeader>
              </Table.Row>
            </Table.Head>
            <Table.Body aria-describedby="note" id="body" ref={attach}>
              <Table.Row>
                <Table.RowHeader
                  aria-describedby="note"
                  id="row-header"
                  lang="en"
                  ref={attach}
                >
                  Firefox
                </Table.RowHeader>
                <Table.Cell
                  aria-describedby="note"
                  headers="column-header row-header"
                  id="cell"
                  ref={attach}
                >
                  From version 147
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
        </div>
        <p id="note">Checked in 2026</p>
      </>
    );
  },
  play: async ({ args, canvas, canvasElement }) => {
    const expectedElements = {
      table: 'TABLE',
      head: 'THEAD',
      row: 'TR',
      'column-header': 'TH',
      body: 'TBODY',
      'row-header': 'TH',
      cell: 'TD',
    };

    for (const [id, tagName] of Object.entries(expectedElements)) {
      const element = readElement({
        node: canvasElement.querySelector(`#${id}`),
      });

      await expect(element.tagName).toBe(tagName);
      await expect(element).toHaveAttribute('aria-describedby', 'note');
      await expect(element).toHaveAttribute('data-ref-attached', 'true');
    }
    await expect(canvas.getByText('Browser name')).toHaveAttribute(
      'abbr',
      'Browser',
    );
    await expect(canvas.getByText('Firefox')).toHaveAttribute('lang', 'en');
    await expect(canvas.getByText('From version 147')).toHaveAttribute(
      'headers',
      'column-header row-header',
    );
    await expect(readFrame(canvasElement).getAttributeNames()).toEqual([
      'class',
    ]);

    await userEvent.click(canvas.getByText('From version 147'));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

/**
 * Both containers Figma draws, wide and narrow, compared with the rendered
 * styles. It proves which tokens render where; layout, spacing and behavior
 * rest on the other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        const width = getConformanceAxis({
          axes,
          name: 'width',
          options: WIDTH_AXIS,
        });
        return (
          <div
            data-conformance={key}
            key={key}
            style={{ inlineSize: CONTAINER_SIZES[width] }}
          >
            <Table aria-label={`${NAME}, ${width}`}>
              {renderParts(BROWSERS.slice(0, 3))}
            </Table>
          </div>
        );
      })}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(REJECTS_UNNAMED).toBe(true);
    await expect(REJECTS_TABLE_ATTRIBUTES).toBe(true);
    await expect(REJECTS_HEAD_ATTRIBUTES).toBe(true);
    await expect(REJECTS_BODY_ATTRIBUTES).toBe(true);
    await expect(REJECTS_ROW_ATTRIBUTES).toBe(true);
    await expect(REJECTS_COLUMN_HEADER_ATTRIBUTES).toBe(true);
    await expect(REJECTS_ROW_HEADER_ATTRIBUTES).toBe(true);
    await expect(REJECTS_CELL_ATTRIBUTES).toBe(true);

    const failures = await checkConformance({
      canvasElement,
      cases: CONFORMANCE_CASES,
    });
    if (failures) {
      await expect(failures).toEqual([]);
    }
  },
});
