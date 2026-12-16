import { useEventListener } from '@package-hooks/useEventListener';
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
import type { ConformanceLayers } from '@package-internal/utils/storybook';
import facts from '@package-specs/pagination/pagination.facts.json';
import { createRef, useRef } from 'react';
import { renderToString } from 'react-dom/server';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import type { AnchorAsProps } from '../Anchor';
import { Pagination } from './Pagination';
import type { PaginationProps } from './Pagination.types';

/** The type Pagination extends, for the props table (TS-01, D5). */
const HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLElement>, 'aria-label' | 'aria-labelledby' | 'children' | 'dangerouslySetInnerHTML' | 'role'>";

const NAME = 'Articles pages';

/** Container widths, in rem so they follow the text size as the component does. */
const FITS_SEVEN_SLOTS = '37rem';
const FITS_EVERY_PAGE = '60rem';
/** Under 30rem, where the status replaces the page links. */
const NARROW = '25rem';

/**
 * The text spacing a reader can set, at WCAG 1.4.12's values. It's scoped to
 * one story's container, because every story shares the Documentation page.
 */
const TEXT_SPACING =
  '[data-text-spacing="true"] * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } [data-text-spacing="true"] p { margin-block-end: 2em !important; }';

/** Where each layer of the rendered pagination is. */
const PREVIOUS_SLOT = ':scope > div > div:first-child';
const NEXT_SLOT = ':scope > div > div:last-child';
const STATUS = ':scope > div > ol + div';
const readItemPart = (position: number) =>
  `:scope > div > ol > li:nth-child(${String(position)})`;

/**
 * A layer's auto layout and its raw zero paddings, which have no token. The
 * Layout story checks them (D9).
 */
const LAYOUT_FIELDS = ['alignCounter', 'alignPrimary', 'layoutMode'];
const ZERO_SPACING = [
  'itemSpacing',
  'paddingBottom',
  'paddingLeft',
  'paddingRight',
  'paddingTop',
];

interface LayerOptions {
  axes?: Record<string, string>;
  part: string;
}

const createAnchorLayer = ({ axes, part }: LayerOptions) => ({
  axes,
  fields: {
    ...CONFORMANCE_BOX_FIELDS,
    itemSpacing: 'column-gap',
    minHeight: 'min-block-size',
  },
  ignored: LAYOUT_FIELDS,
  none: { fill: CONFORMANCE_BOX_NONE.fill },
  part,
});

const createTextLayer = ({ axes, part }: LayerOptions) => ({
  axes,
  fields: CONFORMANCE_TEXT_FIELDS,
  // letterSpacing: stays unset, because Figma's value is 0.
  // lineHeight and textStyle: Anchor's (D2) and Typography's (D3).
  ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
  part,
});

/** A page's link and its label, at its place in the list. */
const createPageLayers = ({
  axes,
  name,
  position,
}: {
  axes?: Record<string, string>;
  name: string;
  position: number;
}): ConformanceLayers => {
  const path = `root/1:Pages (ol)/${String(position - 1)}:${name}`;
  const part = `${readItemPart(position)} > a`;
  return {
    [path]: createAnchorLayer({ axes, part }),
    [`${path}/1:Anchor`]: createTextLayer({ axes, part: `${part} > span` }),
  };
};

/** An ellipsis and its text, at its place in the list. */
const createSkippedLayers = ({
  axes,
  position,
}: {
  axes: Record<string, string>;
  position: number;
}): ConformanceLayers => {
  const path = `root/1:Pages (ol)/${String(position - 1)}:Skipped pages (li)`;
  const part = readItemPart(position);
  return {
    [path]: {
      axes,
      fields: {
        fill: CONFORMANCE_BOX_FIELDS.fill,
        paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
        paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
      },
      ignored: [...LAYOUT_FIELDS, 'itemSpacing', 'paddingBottom', 'paddingTop'],
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part,
    },
    [`${path}/0:Ellipsis (aria-hidden)`]: createTextLayer({
      axes,
      part: `${part} > [aria-hidden]`,
    }),
  };
};

/** The previous or next link, its label and its icon. */
const createSideLayers = ({
  axes,
  iconPosition,
  path,
  slot,
}: {
  axes?: Record<string, string>;
  iconPosition: number;
  path: string;
  slot: string;
}): ConformanceLayers => {
  const anchorPart = `${slot} > a`;
  const iconPart = `${anchorPart} > [aria-hidden] > span`;
  const iconPath = `${path}/${String(iconPosition)}:Icon`;
  return {
    [path]: createAnchorLayer({ axes, part: anchorPart }),
    [`${path}/1:Anchor`]: createTextLayer({
      axes,
      part: `${anchorPart} > span:not([aria-hidden])`,
    }),
    [iconPath]: {
      axes,
      fields: {
        fill: CONFORMANCE_BOX_FIELDS.fill,
        height: 'block-size',
        width: 'inline-size',
      },
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: iconPart,
    },
    [`${iconPath}/0:Glyph`]: {
      axes,
      fields: { fill: 'fill' },
      // height and width: the icon's own geometry, drawn by Icon (D2).
      ignored: ['height', 'width'],
      none: { fill: 'none' },
      part: `${iconPart} > svg`,
    },
    [`${iconPath}/0:Glyph/0:Vector`]: {
      axes,
      fields: { fill: 'fill', stroke: 'stroke' },
      // height and width: the icon's own geometry, drawn by Icon (D2).
      ignored: ['height', 'width'],
      none: { fill: 'none' },
      part: `${iconPart} > svg > :first-child`,
    },
  };
};

const END = { truncation: 'end' };
const BOTH = { truncation: 'both' };
const START = { truncation: 'start' };

const CONFORMANCE_LAYERS: ConformanceLayers = {
  root: {
    fields: {
      fill: CONFORMANCE_BOX_FIELDS.fill,
      paddingTop: CONFORMANCE_BOX_FIELDS.paddingTop,
      stroke: CONFORMANCE_BOX_FIELDS.stroke,
    },
    // itemSpacing: 0 in Figma, where the row has a gap (D9, Layout).
    // strokeWidth: an unbound 1px on the top side only (D1, Layout).
    // width: the drawing's, since the pagination fills its container (D1).
    ignored: [
      ...LAYOUT_FIELDS,
      'itemSpacing',
      'paddingBottom',
      'paddingLeft',
      'paddingRight',
      'strokeWidth',
      'width',
    ],
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    part: 'root',
  },
  'root/0:Previous slot (empty on page 1)': {
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    // width: the drawing's, since the slots share what the pages leave (D1).
    ignored: [...LAYOUT_FIELDS, ...ZERO_SPACING, 'width'],
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    part: PREVIOUS_SLOT,
  },
  'root/1:Pages (ol)': {
    fields: {
      fill: CONFORMANCE_BOX_FIELDS.fill,
      itemSpacing: 'column-gap',
    },
    ignored: [
      ...LAYOUT_FIELDS,
      'paddingBottom',
      'paddingLeft',
      'paddingRight',
      'paddingTop',
    ],
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    part: ':scope > div > ol',
  },
  'root/2:Next slot': {
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    // width: the drawing's, as the previous slot's (D1).
    ignored: [...LAYOUT_FIELDS, ...ZERO_SPACING, 'width'],
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    part: NEXT_SLOT,
  },
  'root/1:Status (Page 1 of 2)': {
    axes: { width: 'narrow' },
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    ignored: [...LAYOUT_FIELDS, ...ZERO_SPACING],
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    part: STATUS,
  },
  'root/1:Status (Page 1 of 2)/0:Label': createTextLayer({
    axes: { width: 'narrow' },
    part: `${STATUS} > p`,
  }),
  // Figma hides the previous link on page 1, so its facts come from page 2.
  ...createSideLayers({
    axes: END,
    iconPosition: 0,
    path: 'root/0:Previous slot (empty on page 1)/0:Previous (a rel="prev")',
    slot: PREVIOUS_SLOT,
  }),
  ...createSideLayers({
    iconPosition: 2,
    path: 'root/2:Next slot/0:Next (a rel="next")',
    slot: NEXT_SLOT,
  }),
  // Page 1 of 2.
  ...createPageLayers({ name: 'Page 1 (a aria-current=page)', position: 1 }),
  ...createPageLayers({ name: 'Page 2 (a)', position: 2 }),
  // Page 2 of 12.
  ...createPageLayers({ axes: END, name: 'Page 1 (a)', position: 1 }),
  ...createPageLayers({
    axes: END,
    name: 'Page 2 (a aria-current="page")',
    position: 2,
  }),
  ...createPageLayers({ axes: END, name: 'Page 3 (a)', position: 3 }),
  ...createPageLayers({ axes: END, name: 'Page 4 (a)', position: 4 }),
  ...createPageLayers({ axes: END, name: 'Page 5 (a)', position: 5 }),
  ...createSkippedLayers({ axes: END, position: 6 }),
  ...createPageLayers({ axes: END, name: 'Page 12 (a)', position: 7 }),
  // Page 6 of 12.
  ...createSkippedLayers({ axes: BOTH, position: 2 }),
  ...createPageLayers({ axes: BOTH, name: 'Page 5 (a)', position: 3 }),
  ...createPageLayers({
    axes: BOTH,
    name: 'Page 6 (a aria-current="page")',
    position: 4,
  }),
  ...createPageLayers({ axes: BOTH, name: 'Page 7 (a)', position: 5 }),
  // Page 11 of 12.
  ...createPageLayers({ axes: START, name: 'Page 8 (a)', position: 3 }),
  ...createPageLayers({ axes: START, name: 'Page 9 (a)', position: 4 }),
  ...createPageLayers({ axes: START, name: 'Page 10 (a)', position: 5 }),
  ...createPageLayers({
    axes: START,
    name: 'Page 11 (a aria-current="page")',
    position: 6,
  }),
};

const CONFORMANCE_CASES = deriveConformanceCases({
  // Only the variant axes have defaults that matter: hasPrevious and hasNext
  // are switches for the drawing (D17).
  facts: {
    ...facts.payload,
    properties: {
      truncation: facts.payload.properties.truncation,
      width: facts.payload.properties.width,
    },
  },
  layers: CONFORMANCE_LAYERS,
});

const CONFORMANCE_TRUNCATIONS = ['none', 'end', 'both', 'start'] as const;
const CONFORMANCE_WIDTHS = ['wide', 'narrow'] as const;

/** The page that gives each of Figma's truncations, which isn't a prop (D6). */
const CONFORMANCE_PAGES = {
  both: { currentPage: 6, pageCount: 12 },
  end: { currentPage: 2, pageCount: 12 },
  none: { currentPage: 1, pageCount: 2 },
  start: { currentPage: 11, pageCount: 12 },
} satisfies Record<
  (typeof CONFORMANCE_TRUNCATIONS)[number],
  Pick<PaginationProps, 'currentPage' | 'pageCount'>
>;

const CONFORMANCE_CONTAINERS = {
  narrow: NARROW,
  wide: FITS_SEVEN_SLOTS,
} satisfies Record<(typeof CONFORMANCE_WIDTHS)[number], string>;

// These only compile while the types require each of these props, and reject
// the attributes Pagination owns or removes (TS-01, D5).
type RequiredProps = Pick<
  PaginationProps,
  'aria-label' | 'currentPage' | 'getHref' | 'pageCount'
>;
const REJECTS_MISSING: {
  [Name in keyof RequiredProps]: Omit<
    RequiredProps,
    Name
  > extends PaginationProps
    ? false
    : true;
} = {
  'aria-label': true,
  currentPage: true,
  getHref: true,
  pageCount: true,
};
type RejectedAttribute =
  | 'aria-labelledby'
  | 'children'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'style';
const REJECTS_ATTRIBUTES: {
  [Name in RejectedAttribute]: Name extends keyof PaginationProps
    ? false
    : true;
} = {
  'aria-labelledby': true,
  children: true,
  className: true,
  dangerouslySetInnerHTML: true,
  role: true,
  style: true,
};

const readContainer = (canvasElement: HTMLElement) =>
  readElement({ node: canvasElement.querySelector('[data-container]') });

/** The row's four children, which the list and the status hide in turn. */
const readRow = (canvasElement: HTMLElement) => {
  const nav = readElement({ node: canvasElement.querySelector('nav') });
  const row = readElement({ node: nav.firstElementChild });
  const [previousSlot, list, status, nextSlot] = [...row.children].map((node) =>
    readElement({ node }),
  );
  return {
    list: readElement({ node: list }),
    nav,
    nextSlot: readElement({ node: nextSlot }),
    previousSlot: readElement({ node: previousSlot }),
    row,
    status: readElement({ node: status }),
  };
};

/** What each item of the list says, such as `5` or `…Skipped pages 2 to 4`. */
const readItems = (canvasElement: HTMLElement) =>
  [...readRow(canvasElement).list.children].map((item) => item.textContent);

const readCenter = (element: HTMLElement) => {
  const { left, width } = element.getBoundingClientRect();
  return left + width / 2;
};

/** A container of a set width, which is what the pagination responds to. */
const inContainer = (inlineSize: string) =>
  function ContainerDecorator(Story: React.ComponentType) {
    return (
      <div data-container="" style={{ inlineSize }}>
        <Story />
      </div>
    );
  };

// Every story's links point to a fragment of the canvas, `#page-2` and so on.
const PAGE_HASH_PREFIX = '#page-';

interface PageChangeListenerProps {
  children: React.ReactNode;
  onPageChange: (page: number) => void;
}

/**
 * Stands in for an app's router in the sandbox: a click on a page link passes
 * the page its URL names to `onPageChange`, instead of following the link.
 */
function PageChangeListener({
  children,
  onPageChange,
}: PageChangeListenerProps) {
  const internalRef = useRef<HTMLDivElement>(null);

  useEventListener({
    element: internalRef,
    eventName: 'click',
    handler: (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }
      const hash = event.target.closest('a')?.hash ?? '';
      if (!hash.startsWith(PAGE_HASH_PREFIX)) {
        return;
      }
      event.preventDefault();
      onPageChange(Number(hash.slice(PAGE_HASH_PREFIX.length)));
    },
  });

  return <div ref={internalRef}>{children}</div>;
}

/** Moves the sandbox to the page a clicked link names, through its args. */
function PageChangeDecorator(Story: React.ComponentType) {
  const [, updateArgs] = useArgs<PaginationProps>();
  return (
    <PageChangeListener
      onPageChange={(page) => {
        updateArgs({ currentPage: page });
      }}
    >
      <Story />
    </PageChangeListener>
  );
}

/**
 * Stands in for a router's link: a module-level component that spreads every
 * prop it's given on an `<a>`, with a marker that shows it rendered the link.
 */
function StandInLink({ children, ...htmlAttributes }: AnchorAsProps) {
  return (
    <a data-stand-in="true" {...htmlAttributes}>
      {children}
    </a>
  );
}

const meta = preview.meta({
  title: 'Components/Pagination',
  component: Pagination,
  args: {
    'aria-label': NAME,
    currentPage: 1,
    getHref: ({ page }) => `${PAGE_HASH_PREFIX}${String(page)}`,
    pageCount: 2,
  },
  argTypes: {
    'aria-label': createArgType({
      control: 'text',
      description:
        'The name of the landmark, saying which list it belongs to, such as "Articles pages". Required.',
      type: 'string',
    }),
    currentPage: createArgType({
      description:
        'The page being shown, a whole number from 1. One outside the list is moved to the nearest page, with a warning in development. Required.',
      type: 'number',
    }),
    getHref: createArgType({
      description:
        'Returns the URL of a page. It’s called for every page. Required.',
      type: '(options: { page: number }) => string',
    }),
    linkAs: createArgType({
      defaultValue: "'a'",
      description:
        'What every link renders as: the native `<a>`, or a component such as the app’s router link.',
      type: "'a' | React.ComponentType<AnchorAsProps>",
    }),
    nextText: createArgType({
      control: 'text',
      defaultValue: "'Next'",
      description: 'The label of the link to the page after.',
      type: 'string',
    }),
    pageCount: createArgType({
      description:
        'How many pages there are, a whole number. With 1 or fewer, nothing renders. Required.',
      type: 'number',
    }),
    previousText: createArgType({
      control: 'text',
      defaultValue: "'Previous'",
      description: 'The label of the link to the page before.',
      type: 'string',
    }),
    ref: createArgType({
      description: 'A ref to the `<nav>`.',
      type: 'React.Ref<HTMLElement>',
    }),
    ...createAdditionalTableGroups({ htmlAttributes: HTML_ATTRIBUTES }),
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `Links between the pages of a long list, such as an article archive: the page before, the page numbers and the page after. When the numbers don't all fit, some collapse into an ellipsis that says which pages it skips, and in a narrow container they become "Page 2 of 12". It measures itself, so there's nothing to set.

\`\`\`tsx
import { Pagination } from '@dy/react';

<Pagination
  aria-label="Articles pages"
  currentPage={2}
  getHref={({ page }) => \`/articles/page/\${page}\`}
  linkAs={Link}
  pageCount={12}
/>;
\`\`\`

**Naming it.** \`aria-label\` says which list the pages belong to, such as "Articles pages", because a page can have several navigation landmarks.

**URLs.** It's links only, so every page needs its own URL, and it works without JavaScript. \`currentPage\` and \`pageCount\` have to be whole numbers. A \`currentPage\` the list doesn't have still renders, on the nearest page, but the app should answer such a URL with its not-found page.

**After a page change.** Put the page number in the document title. That's how a screen reader announces the new page, and only the app knows when its route changed, so Pagination announces nothing and never moves focus.

**Server Components.** Pagination renders in a Server Component, so \`getHref\` can be a plain function there and \`linkAs\` any component. Declare a component for \`linkAs\` once, at module level. It has to render an \`<a href>\` that receives every prop it's given.

**What goes around it.** It fills its container and responds to that width, not to the viewport's, so its parent has to give it one. Inside a flex container or anything else that sizes to its content, it would collapse. It draws a divider above itself and no fill, so use it on \`--dy-color-surface-page\`, \`--dy-color-surface-raised\` or \`--dy-color-surface-sunken\`.`,
      },
    },
  },
});

/**
 * The first of two pages: a named landmark with a link for each page and one to
 * the next. There's no previous link, and its empty slot keeps the numbers
 * centered. Clicking a link moves the sandbox to its page, as an app's router
 * would, and the `currentPage` control follows.
 */
export const Default = meta.story({
  // The page decorator sits inside the container, so the links still fill it.
  decorators: [PageChangeDecorator, inContainer(FITS_SEVEN_SLOTS)],
  play: async ({ canvas, canvasElement }) => {
    const nav = canvas.getByRole('navigation', { name: NAME });
    const { list, nextSlot, previousSlot } = readRow(canvasElement);
    const currentPage = canvas.getByRole('link', { name: 'Page 1' });
    const next = canvas.getByRole('link', { name: 'Next' });

    await expect(nav.tagName).toBe('NAV');
    await expect(list.tagName).toBe('OL');
    await expect(list).toHaveAttribute('role', 'list');
    await expect(within(list).getAllByRole('listitem')).toHaveLength(2);

    await expect(currentPage).toHaveAttribute('aria-current', 'page');
    await expect(currentPage).toHaveAttribute('href', '#page-1');
    await expect(currentPage).toHaveTextContent('1');
    await expect(
      canvas.getByRole('link', { name: 'Page 2' }),
    ).not.toHaveAttribute('aria-current');

    await expect(next).toHaveAttribute('rel', 'next');
    await expect(next).toHaveAttribute('href', '#page-2');
    await expect(nextSlot).toContainElement(next);

    await expect(canvas.queryByRole('link', { name: 'Previous' })).toBeNull();
    await expect(previousSlot).toBeEmptyDOMElement();
    await expect(previousSlot.attributes).toHaveLength(1);
    await expect(readCenter(list)).toBeCloseTo(readCenter(nav), 0);
  },
});

/**
 * Page 2 of 12 in a container that fits 7 slots. The pages near the end are
 * skipped, and the ellipsis says which, for a screen reader.
 */
export const SkippedAtEnd = meta.story({
  args: { currentPage: 2, pageCount: 12 },
  decorators: [inContainer(FITS_SEVEN_SLOTS)],
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(readItems(canvasElement)).toEqual([
        '1',
        '2',
        '3',
        '4',
        '5',
        '…Skipped pages 6 to 11',
        '12',
      ]),
    );
    await expect(
      canvas.getByRole('link', { current: 'page' }),
    ).toHaveTextContent('2');
  },
});

/**
 * Page 6 of 12: the current page sits in the middle, with an ellipsis on each
 * side. An ellipsis isn't a link. It holds a "…" hidden from
 * assistive technology, and text that's hidden from sight.
 */
export const SkippedAtBothEnds = meta.story({
  args: { currentPage: 6, pageCount: 12 },
  decorators: [inContainer(FITS_SEVEN_SLOTS)],
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(readItems(canvasElement)).toEqual([
        '1',
        '…Skipped pages 2 to 4',
        '5',
        '6',
        '7',
        '…Skipped pages 8 to 11',
        '12',
      ]),
    );
    const skipped = canvas.getByText('Skipped pages 2 to 4');
    const item = readElement({ node: skipped.closest('li') });

    await expect(item.firstElementChild).toHaveTextContent('…');
    await expect(item.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    await expect(item.querySelector('a, button, [tabindex]')).toBeNull();
    await expect(skipped.offsetWidth).toBeLessThanOrEqual(1);
    await expect(skipped.offsetParent).toBe(item);

    await expect(
      canvas.getByRole('link', { name: 'Previous' }),
    ).toHaveAttribute('href', '#page-5');
    await expect(canvas.getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '#page-7',
    );
  },
});

/** Page 11 of 12: the pages near the start are skipped. */
export const SkippedAtStart = meta.story({
  args: { currentPage: 11, pageCount: 12 },
  decorators: [inContainer(FITS_SEVEN_SLOTS)],
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(readItems(canvasElement)).toEqual([
        '1',
        '…Skipped pages 2 to 7',
        '8',
        '9',
        '10',
        '11',
        '12',
      ]),
    );
    await expect(
      canvas.getByRole('link', { current: 'page' }),
    ).toHaveTextContent('11');
  },
});

/** The same 12 pages in a container wide enough for all of them. */
export const EveryPageFits = meta.story({
  tags: ['test-only'],
  args: { currentPage: 6, pageCount: 12 },
  decorators: [inContainer(FITS_EVERY_PAGE)],
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(readItems(canvasElement)).toEqual(
        Array.from({ length: 12 }, (_page, index) => String(index + 1)),
      ),
    );
  },
});

/**
 * A container that gets wider, then narrower. The numbers follow it without
 * changing the row's height, and the current page's link keeps its element and
 * its focus. Under `30rem` the numbers become the status, which drops focus
 * from the link it hides.
 */
export const ContainerChanges = meta.story({
  tags: ['test-only'],
  args: { currentPage: 6, pageCount: 12 },
  decorators: [inContainer(FITS_SEVEN_SLOTS)],
  play: async ({ canvas, canvasElement, step }) => {
    const container = readContainer(canvasElement);
    const { list, row, status } = readRow(canvasElement);
    const currentPage = canvas.getByRole('link', { name: 'Page 6' });
    await waitFor(() => expect(list.children).toHaveLength(7));
    const blockSize = row.offsetHeight;
    currentPage.focus();

    await step('Every page fits a wider container', async () => {
      container.style.inlineSize = FITS_EVERY_PAGE;
      await waitFor(() => expect(list.children).toHaveLength(12));
      await expect(currentPage).toHaveFocus();
      await expect(row.offsetHeight).toBe(blockSize);
    });

    await step('Five slots are the fewest', async () => {
      container.style.inlineSize = '31rem';
      await waitFor(() =>
        expect(readItems(canvasElement)).toEqual([
          '1',
          '…Skipped pages 2 to 5',
          '6',
          '…Skipped pages 7 to 11',
          '12',
        ]),
      );
      await expect(currentPage).toHaveFocus();
      await expect(canvas.getByRole('link', { name: 'Page 6' })).toBe(
        currentPage,
      );
      await expect(row.offsetHeight).toBe(blockSize);
    });

    await step('Under 30rem the status replaces them', async () => {
      container.style.inlineSize = '29.9rem';
      await expect(list).not.toBeVisible();
      await expect(status).toBeVisible();
      await waitFor(() => expect(document.body).toHaveFocus());

      container.style.inlineSize = '30rem';
      await expect(list).toBeVisible();
      await expect(status).not.toBeVisible();
      await expect(list.children).toHaveLength(5);
    });
  },
});

/**
 * In a container narrower than `30rem`, the status says which page it is. The
 * page links are gone for everyone, so Tab goes from the previous link to the
 * next.
 */
export const NarrowStatus = meta.story({
  args: { currentPage: 2, pageCount: 12 },
  decorators: [inContainer(NARROW)],
  play: async ({ canvas, canvasElement }) => {
    const { status } = readRow(canvasElement);

    await expect(canvas.getByText('Page 2 of 12')).toBeVisible();
    await expect(canvas.getByText('Page 2 of 12').tagName).toBe('P');
    await expect(canvas.queryByRole('list')).toBeNull();
    await expect(canvas.queryByRole('link', { current: 'page' })).toBeNull();
    await expect(canvas.getAllByRole('link')).toHaveLength(2);
    // A page change is a navigation, so it isn't a live region (D15).
    await expect(status).not.toHaveAttribute('role');
    await expect(canvasElement.querySelector('[aria-live]')).toBeNull();

    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Previous' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Next' })).toHaveFocus();
  },
});

/**
 * The last page has no next link, and its empty slot keeps the numbers
 * centered.
 */
export const LastPage = meta.story({
  args: { currentPage: 5, pageCount: 5 },
  decorators: [inContainer(FITS_SEVEN_SLOTS)],
  play: async ({ canvas, canvasElement }) => {
    const { list, nav, nextSlot } = readRow(canvasElement);
    const previous = canvas.getByRole('link', { name: 'Previous' });

    await expect(previous).toHaveAttribute('rel', 'prev');
    await expect(previous).toHaveAttribute('href', '#page-4');
    await expect(canvas.queryByRole('link', { name: 'Next' })).toBeNull();
    await expect(nextSlot).toBeEmptyDOMElement();
    await expect(canvas.getByRole('link', { current: 'page' })).toBe(
      canvas.getByRole('link', { name: 'Page 5' }),
    );
    await expect(readCenter(list)).toBeCloseTo(readCenter(nav), 0);
  },
});

/** `previousText` and `nextText` name the links for the list they belong to. */
export const CustomLabels = meta.story({
  args: {
    currentPage: 2,
    nextText: 'Older',
    pageCount: 3,
    previousText: 'Newer',
  },
  decorators: [inContainer(FITS_SEVEN_SLOTS)],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Newer' })).toHaveAttribute(
      'rel',
      'prev',
    );
    await expect(canvas.getByRole('link', { name: 'Older' })).toHaveAttribute(
      'rel',
      'next',
    );
  },
});

/**
 * A label wider than a 320px container wraps inside its own link, and nothing
 * overflows sideways.
 */
export const LongLabels = meta.story({
  tags: ['test-only'],
  args: {
    currentPage: 2,
    nextText: 'Older articles about accessibility and design systems',
    pageCount: 3,
    previousText: 'Newer articles about accessibility and design systems',
  },
  decorators: [inContainer('320px')],
  play: async ({ canvas, canvasElement }) => {
    const container = readContainer(canvasElement);
    const links = canvas.getAllByRole('link');

    await expect(links).toHaveLength(2);
    for (const link of links) {
      await expect(link.offsetWidth).toBeLessThanOrEqual(container.clientWidth);
      await expect(link.offsetHeight).toBeGreaterThan(
        measureToken({
          container: canvasElement,
          token: '--dy-size-component-m',
        }),
      );
    }
    await expect(container.scrollWidth).toBe(container.clientWidth);
  },
});

/**
 * Keyboard use: Tab reaches the previous link, the page links and the next link
 * in that order, goes past the ellipses, and Enter follows a link.
 */
export const Keyboard = meta.story({
  tags: ['test-only'],
  args: {
    currentPage: 6,
    // Stays on this page, so the rest of the story can run.
    onClick: fn((event: React.MouseEvent) => {
      event.preventDefault();
    }),
    pageCount: 12,
  },
  argTypes: {
    onClick: createArgType({
      category: 'HTML Attributes',
      description: 'A native attribute, here to count the links followed.',
      type: 'React.MouseEventHandler<HTMLElement>',
    }),
  },
  decorators: [inContainer(FITS_SEVEN_SLOTS)],
  render: (args) => (
    <>
      <button type="button">Before</button>
      <Pagination {...args} />
      <button type="button">After</button>
    </>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    await waitFor(() =>
      expect(readRow(canvasElement).list.children).toHaveLength(7),
    );

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Before' })).toHaveFocus();
    for (const name of [
      'Previous',
      'Page 1',
      'Page 5',
      'Page 6',
      'Page 7',
      'Page 12',
      'Next',
    ]) {
      await userEvent.tab();
      await expect(canvas.getByRole('link', { name })).toHaveFocus();
    }
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
  },
});

/**
 * With `linkAs` set to a component, such as a router's link, every link renders
 * as it, and each one gets its `href`, its name and its place in the list.
 */
export const LinkAsComponent = meta.story({
  args: { currentPage: 2, linkAs: StandInLink, pageCount: 3 },
  decorators: [inContainer(FITS_SEVEN_SLOTS)],
  play: async ({ canvas }) => {
    const links = canvas.getAllByRole('link');

    await expect(
      links.map((link) => [
        link.dataset.standIn,
        link.getAttribute('href'),
        link.getAttribute('aria-label') ?? link.textContent,
      ]),
    ).toEqual([
      ['true', '#page-1', 'Previous'],
      ['true', '#page-1', 'Page 1'],
      ['true', '#page-2', 'Page 2'],
      ['true', '#page-3', 'Page 3'],
      ['true', '#page-3', 'Next'],
    ]);
    await expect(links[2]).toHaveAttribute('aria-current', 'page');
  },
});

/** A list with one page has nowhere to go, so nothing renders. */
export const SinglePage = meta.story({
  tags: ['test-only'],
  args: { pageCount: 1 },
  decorators: [inContainer(FITS_SEVEN_SLOTS)],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole('navigation')).toBeNull();
    await expect(readContainer(canvasElement)).toBeEmptyDOMElement();
  },
});

/**
 * Page 99 of 12, as a hand-typed URL could ask for. It renders as the last
 * page, so every link goes to a page that exists, and warns in development.
 */
export const PageOutOfRange = meta.story({
  tags: ['test-only'],
  args: { currentPage: 99, pageCount: 12 },
  decorators: [inContainer(FITS_SEVEN_SLOTS)],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { current: 'page' })).toBe(
      canvas.getByRole('link', { name: 'Page 12' }),
    );
    await expect(
      canvas.getByRole('link', { name: 'Previous' }),
    ).toHaveAttribute('href', '#page-11');
    await expect(canvas.queryByRole('link', { name: 'Next' })).toBeNull();
  },
});

/**
 * A 320px container with the text at 200% and a reader's own text spacing on
 * top. The row wraps onto more lines, the labels stay whole, and nothing
 * overflows sideways.
 */
export const NarrowWithLargeText = meta.story({
  tags: ['test-only'],
  args: { currentPage: 2, pageCount: 12 },
  decorators: [inContainer('320px')],
  render: (args) => (
    <div data-text-spacing="true">
      <style>{TEXT_SPACING}</style>
      <Pagination {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const container = readContainer(canvasElement);
    const { nav, nextSlot, previousSlot } = readRow(canvasElement);
    const previous = canvas.getByRole('link', { name: 'Previous' });
    const rootStyle = document.documentElement.style;
    const originalFontSize = rootStyle.fontSize;
    const defaultFontSize = Number.parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    );
    const blockSizeBefore = previous.offsetHeight;

    rootStyle.fontSize = `${String(defaultFontSize * 2)}px`;
    try {
      // The text grew, so the checks below test something.
      await expect(previous.offsetHeight).toBeGreaterThan(blockSizeBefore);
      await expect(
        readStyle({ cssProperty: 'letter-spacing', element: previous }),
      ).not.toBe('normal');

      await expect(nextSlot.offsetTop).toBeGreaterThan(previousSlot.offsetTop);
      await expect(container.scrollWidth).toBe(container.clientWidth);
      await expect(nav.scrollWidth).toBe(nav.clientWidth);
      await expect(nav.scrollHeight).toBe(nav.clientHeight);

      // "Previous" is on one line: its label is no taller than its line height.
      const label = readElement({
        node: previous.querySelector('span:not([aria-hidden])'),
      });
      await expect(label.offsetHeight).toBeLessThan(
        2 *
          Number.parseFloat(
            readStyle({ cssProperty: 'font-size', element: label }),
          ),
      );
    } finally {
      rootStyle.fontSize = originalFontSize;
    }
  },
});

/**
 * In forced-colors mode the browser replaces the current link's fill, so a bar
 * under it marks the page instead. The other links' bars match the background.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  args: { currentPage: 6, pageCount: 12 },
  decorators: [inContainer(FITS_SEVEN_SLOTS)],
  play: async ({ canvas, canvasElement }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    await waitFor(() =>
      expect(readRow(canvasElement).list.children).toHaveLength(7),
    );
    const readBar = (item: Element | null) => ({
      color: readStyle({
        cssProperty: 'border-block-end-color',
        element: readElement({ node: item }),
      }),
      style: readStyle({
        cssProperty: 'border-block-end-style',
        element: readElement({ node: item }),
      }),
      width: readStyle({
        cssProperty: 'border-block-end-width',
        element: readElement({ node: item }),
      }),
    });
    const current = canvas.getByRole('link', { name: 'Page 6' }).closest('li');
    const other = canvas.getByRole('link', { name: 'Page 7' }).closest('li');
    const skipped = canvas.getByText('Skipped pages 2 to 4').closest('li');
    const width = `${String(measureToken({ container: canvasElement, token: '--dy-border-width-strong' }))}px`;

    await expect(readBar(current).style).toBe('none');

    // Reduced motion, so no color is read mid-transition.
    await commands.emulateMedia({
      forcedColors: 'active',
      reducedMotion: 'reduce',
    });
    try {
      await expect(readBar(current)).toMatchObject({ style: 'solid', width });
      await expect(readBar(other)).toMatchObject({ style: 'solid', width });
      await expect(readBar(current).color).not.toBe(readBar(other).color);
      await expect(readBar(skipped).style).toBe('none');
    } finally {
      await commands.emulateMedia({ forcedColors: null, reducedMotion: null });
    }
  },
});

/** In a right-to-left page, the previous link is on the right. */
export const RightToLeft = meta.story({
  tags: ['test-only'],
  args: { currentPage: 2, pageCount: 3 },
  decorators: [inContainer(FITS_SEVEN_SLOTS)],
  render: (args) => (
    <div dir="rtl">
      <Pagination {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const { nav } = readRow(canvasElement);
    const edges = nav.getBoundingClientRect();

    await expect(
      canvas.getByRole('link', { name: 'Previous' }).getBoundingClientRect()
        .right,
    ).toBeCloseTo(edges.right, 0);
    await expect(
      canvas.getByRole('link', { name: 'Next' }).getBoundingClientRect().left,
    ).toBeCloseTo(edges.left, 0);
  },
});

const navRef = createRef<HTMLElement>();

/** `ref` and the native attributes reach the `<nav>`. */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  args: { onClick: fn() },
  argTypes: {
    onClick: createArgType({
      category: 'HTML Attributes',
      description: 'A native attribute, here to show that they pass through.',
      type: 'React.MouseEventHandler<HTMLElement>',
    }),
  },
  decorators: [inContainer(FITS_SEVEN_SLOTS)],
  render: (args) => (
    <Pagination {...args} data-analytics="pages" id="pages" ref={navRef} />
  ),
  play: async ({ args, canvas }) => {
    const nav = canvas.getByRole('navigation', { name: NAME });

    await expect(navRef.current).toBe(nav);
    await expect(nav).toHaveAttribute('id', 'pages');
    await expect(nav).toHaveAttribute('data-analytics', 'pages');

    await userEvent.click(nav);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

/**
 * What the server sends: 7 slots, since only the browser knows how many fit.
 * The pagination shown is the same one once it has been measured.
 */
export const ServerMarkup = meta.story({
  tags: ['test-only'],
  args: { currentPage: 6, pageCount: 12 },
  decorators: [inContainer(FITS_EVERY_PAGE)],
  play: async ({ args, canvasElement }) => {
    const server = document.createElement('div');
    server.innerHTML = renderToString(<Pagination {...args} />);

    await expect(readItems(server)).toEqual([
      '1',
      '…Skipped pages 2 to 4',
      '5',
      '6',
      '7',
      '…Skipped pages 8 to 11',
      '12',
    ]);
    await expect(server.querySelectorAll('a')).toHaveLength(7);
    await waitFor(() => expect(readItems(canvasElement)).toHaveLength(12));
  },
});

/**
 * The divider sits above one row. Both side slots are equally wide whatever
 * their labels, so the numbers stay centered, with the same gap between
 * everything in the row.
 */
export const Layout = meta.story({
  tags: ['test-only'],
  args: {
    currentPage: 3,
    nextText: 'Next',
    pageCount: 5,
    previousText: 'The page before',
  },
  decorators: [inContainer('50rem')],
  play: async ({ canvas, canvasElement }) => {
    const { list, nav, nextSlot, previousSlot, row } = readRow(canvasElement);
    const readAll = (element: HTMLElement, properties: string[]) =>
      properties.map((cssProperty) => readStyle({ cssProperty, element }));
    const measure = (token: string) =>
      `${String(measureToken({ container: canvasElement, token }))}px`;
    const gap = measure('--dy-space-xs');

    await expect(
      readAll(nav, [
        'border-block-start-style',
        'border-block-start-width',
        'border-block-end-style',
        'border-inline-start-style',
        'padding-inline-start',
        'padding-inline-end',
        'padding-block-end',
      ]),
    ).toEqual([
      'solid',
      measure('--dy-border-width-default'),
      'none',
      'none',
      '0px',
      '0px',
      '0px',
    ]);
    await expect(nav.offsetWidth).toBe(
      readContainer(canvasElement).offsetWidth,
    );

    for (const element of [row, list]) {
      await expect(
        readAll(element, [
          'display',
          'flex-direction',
          'flex-wrap',
          'align-items',
          'row-gap',
          'column-gap',
          'padding-inline-start',
          'padding-block-start',
        ]),
      ).toEqual(['flex', 'row', 'wrap', 'center', gap, gap, '0px', '0px']);
    }
    for (const slot of [previousSlot, nextSlot]) {
      await expect(
        readAll(slot, [
          'display',
          'padding-inline-start',
          'padding-block-start',
        ]),
      ).toEqual(['flex', '0px', '0px']);
    }

    await expect(previousSlot.offsetWidth).toBe(nextSlot.offsetWidth);
    await expect(readCenter(list)).toBeCloseTo(readCenter(nav), 0);

    const edges = nav.getBoundingClientRect();
    await expect(
      canvas
        .getByRole('link', { name: 'The page before' })
        .getBoundingClientRect().left,
    ).toBeCloseTo(edges.left, 0);
    await expect(
      canvas.getByRole('link', { name: 'Next' }).getBoundingClientRect().right,
    ).toBeCloseTo(edges.right, 0);
  },
});

/**
 * The five variants Figma draws, compared with the rendered styles. It proves
 * which tokens render where; layout and behavior rest on the other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: ({ getHref }) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        const truncation = getConformanceAxis({
          axes,
          name: 'truncation',
          options: CONFORMANCE_TRUNCATIONS,
        });
        const width = getConformanceAxis({
          axes,
          name: 'width',
          options: CONFORMANCE_WIDTHS,
        });
        return (
          <div key={key} style={{ inlineSize: CONFORMANCE_CONTAINERS[width] }}>
            <Pagination
              {...CONFORMANCE_PAGES[truncation]}
              aria-label={key}
              data-conformance={key}
              getHref={getHref}
            />
          </div>
        );
      })}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(Object.values(REJECTS_MISSING)).not.toContain(false);
    await expect(Object.values(REJECTS_ATTRIBUTES)).not.toContain(false);

    const failures = await checkConformance({
      canvasElement,
      cases: CONFORMANCE_CASES,
    });
    if (failures) {
      await expect(failures).toEqual([]);
    }
  },
});
