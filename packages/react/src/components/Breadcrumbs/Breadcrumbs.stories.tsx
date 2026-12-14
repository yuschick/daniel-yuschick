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
  readStyle,
} from '@package-internal/utils/storybook';
import itemFacts from '@package-specs/breadcrumbs/breadcrumbs-item.facts.json';
import facts from '@package-specs/breadcrumbs/breadcrumbs.facts.json';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import type { AnchorAsProps } from '../Anchor';
import { Typography } from '../Typography';
import { Breadcrumbs } from './Breadcrumbs';
import type {
  BreadcrumbsItemProps,
  BreadcrumbsProps,
} from './Breadcrumbs.types';

const COLOR_SCHEMES = ['light', 'dark'] as const;
/** The surfaces the trail's text has contrast with (A11Y-08). */
const SURFACES = [
  'var(--dy-color-surface-page)',
  'var(--dy-color-surface-raised)',
  'var(--dy-color-surface-sunken)',
] as const;
const CURRENT_STATES = ['false', 'true'] as const;
const DEFAULT_NAME = 'Breadcrumb';

/** The types `Breadcrumbs` and `Breadcrumbs.Item` extend, for the props table (TS-01, D3, D9). */
const HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLElement>, 'aria-label' | 'aria-labelledby' | 'children' | 'dangerouslySetInnerHTML' | 'role' | 'tabIndex'>";
const ITEM_HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLLIElement>, 'aria-current' | 'aria-label' | 'aria-labelledby' | 'children' | 'dangerouslySetInnerHTML' | 'role' | 'tabIndex'>";

/** The Separator's content as the browser computes it, with empty alternative text (D7). */
const SLASH = '"/" / ""';

const LONG_LABEL = 'Everything that happened at the design systems conference';
const LONG_WORD =
  'Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft';

/** The text spacing a reader can set, at WCAG 1.4.12's values. A trail has no paragraph to space. */
const TEXT_SPACING = `[data-text-spacing="true"] * {
  letter-spacing: 0.12em !important;
  line-height: 1.5 !important;
  word-spacing: 0.16em !important;
}`;

const readElement = ({
  description,
  node,
}: {
  description: string;
  node: Element | null | undefined;
}): HTMLElement => {
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Expected ${description} to be rendered.`);
  }
  return node;
};

/** The trail's `<nav>` and its list and items, found by their roles. */
function readTrail({
  canvasElement,
  name = DEFAULT_NAME,
}: {
  canvasElement: HTMLElement;
  name?: string;
}) {
  const nav = within(canvasElement).getByRole('navigation', { name });
  const list = within(nav).getByRole('list');
  return { items: within(list).getAllByRole('listitem'), list, nav };
}

/** A token's value as the browser computes it for a property, in a scope. */
function resolveToken({
  container,
  cssProperty,
  token,
}: {
  container: HTMLElement;
  cssProperty: string;
  token: string;
}) {
  const probe = document.createElement('div');
  probe.style.setProperty(cssProperty, `var(${token})`);
  container.append(probe);
  const value = readStyle({ cssProperty, element: probe });
  probe.remove();
  return value;
}

const CONFORMANCE_PADDING_FIELDS = {
  paddingBottom: CONFORMANCE_BOX_FIELDS.paddingBottom,
  paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
  paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
  paddingTop: CONFORMANCE_BOX_FIELDS.paddingTop,
};

/** The raw zeros Figma writes for a layer with no padding, as CSS computes them. */
const toCheckedValue = (value: string | undefined) =>
  value === 'raw:0' ? '0px' : value;

/** The facts of a text layer whose type is the `<li>`'s, and so inherited (D4). */
const TYPE_FIELDS = {
  fontFamily: CONFORMANCE_TEXT_FIELDS.fontFamily,
  fontSize: CONFORMANCE_TEXT_FIELDS.fontSize,
  fontStyle: CONFORMANCE_TEXT_FIELDS.fontStyle,
};

// letterSpacing, lineHeight and textCase: Figma's unbound values take their
// tokens from D4, checked by the Type story. textStyle: the style's bound
// tokens, checked one by one (D4).
const IGNORED_TYPE_FIELDS = [
  'letterSpacing',
  'lineHeight',
  'textCase',
  'textStyle',
];

const LIST_ITEM_LAYER = {
  fields: { ...CONFORMANCE_PADDING_FIELDS, fill: CONFORMANCE_BOX_FIELDS.fill },
  // alignCounter, alignPrimary and layoutMode: an item's content is inline
  // text, with no layout of its own (Anatomy).
  // itemSpacing: the separator's margin, which is on the <li>'s ::before,
  // checked by the Separators story (D7).
  ignored: ['alignCounter', 'alignPrimary', 'itemSpacing', 'layoutMode'],
  none: { fill: CONFORMANCE_BOX_NONE.fill },
};

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: {
    axes: facts.payload.axes,
    // Figma's Items slot is `children`, not a variant axis.
    properties: {},
    summarized: facts.payload.summarized.map(({ facts: layerFacts, path }) => ({
      path,
      facts: layerFacts.map((fact) => ({
        ...fact,
        value: toCheckedValue(fact.value),
      })),
    })),
  },
  layers: {
    root: {
      fields: {
        ...CONFORMANCE_PADDING_FIELDS,
        fill: CONFORMANCE_BOX_FIELDS.fill,
      },
      // alignCounter, alignPrimary, itemSpacing and layoutMode: the <nav> has
      // no styles, and its one child is the list that lays out the items
      // (Anatomy, D1).
      ignored: ['alignCounter', 'alignPrimary', 'itemSpacing', 'layoutMode'],
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: 'root',
    },
    'root/0:Items': {
      fields: {
        ...CONFORMANCE_PADDING_FIELDS,
        fill: CONFORMANCE_BOX_FIELDS.fill,
        itemSpacing: 'column-gap',
      },
      // alignCounter, alignPrimary and layoutMode: the list's wrapping flex
      // row, checked by the Semantics story (D1).
      ignored: ['alignCounter', 'alignPrimary', 'layoutMode'],
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: ':scope > ol',
    },
    'root/0:Items/0:Breadcrumbs.Item (li)': {
      ...LIST_ITEM_LAYER,
      part: ':scope > ol > li:first-child',
    },
    'root/0:Items/0:Breadcrumbs.Item (li)/1:Link (a)': {
      fields: { ...TYPE_FIELDS, fill: CONFORMANCE_TEXT_FIELDS.fill },
      // textDecoration: Anchor's own underline, checked by the Default story (D5).
      ignored: [...IGNORED_TYPE_FIELDS, 'textDecoration'],
      part: ':scope > ol > li:first-child > a',
    },
    'root/0:Items/1:Breadcrumbs.Item (li)': {
      ...LIST_ITEM_LAYER,
      part: ':scope > ol > li:last-child',
    },
    'root/0:Items/1:Breadcrumbs.Item (li)/0:Separator (CSS, no text for assistive tech)':
      {
        // The slash is the <li>'s ::before and inherits its type (D4, D7).
        fields: TYPE_FIELDS,
        // fill: a computed style of the <li> can't read its ::before, so the
        // Separators story checks the color (D7).
        ignored: [...IGNORED_TYPE_FIELDS, 'fill'],
        part: ':scope > ol > li:last-child',
      },
    'root/0:Items/1:Breadcrumbs.Item (li)/1:Current page (span aria-current="page")':
      {
        fields: { ...TYPE_FIELDS, fill: CONFORMANCE_TEXT_FIELDS.fill },
        ignored: IGNORED_TYPE_FIELDS,
        part: ':scope > ol > li:last-child > span',
      },
  },
});

const ITEM_CONFORMANCE_CASES = deriveConformanceCases({
  facts: {
    axes: itemFacts.payload.axes,
    // Only the variant axes have a value to render. The text properties are
    // `children`, and `separator` is a Figma switch (D7).
    properties: {
      current: itemFacts.payload.properties.current,
      state: itemFacts.payload.properties.state,
    },
    summarized: itemFacts.payload.summarized.map(
      ({ facts: layerFacts, path }) => ({
        path,
        facts: layerFacts.map((fact) => ({
          ...fact,
          value: toCheckedValue(fact.value),
        })),
      }),
    ),
  },
  layers: {
    root: { ...LIST_ITEM_LAYER, part: 'root' },
    'root/1:Link (a)': {
      fields: TYPE_FIELDS,
      // fill and textDecoration: the link's colors and its underline in each
      // state are Anchor's own, checked by its Conformance story (D5).
      ignored: [...IGNORED_TYPE_FIELDS, 'fill', 'textDecoration'],
      part: ':scope > a',
    },
    'root/2:Focus ring': {
      fields: {},
      // Every field: the ring is Anchor's own (D5).
      ignored: ['fill', 'radius', 'stroke', 'strokeWidth', 'x', 'y'],
      part: ':scope > a',
      state: 'focus',
    },
    'root/1:Current page (span aria-current="page")': {
      axes: { current: 'true' },
      fields: { ...TYPE_FIELDS, fill: CONFORMANCE_TEXT_FIELDS.fill },
      ignored: IGNORED_TYPE_FIELDS,
      part: ':scope > span',
    },
  },
});

// These only compile while the types reject `as` without `href`, children that
// aren't a string, and the attributes the item and the root remove (TS-01,
// TS-08, D3, D6, D9). `aria-label` has a default, so it stays optional (D9).
interface AsWithoutHrefProps {
  as: 'a';
  children: string;
}
interface ElementChildrenProps {
  children: React.ReactElement;
  href: string;
}
interface UnnamedProps {
  children: React.ReactNode;
}
/** Every key of every member of a union, so a key one member accepts counts. */
type KeysOfEach<Union> = Union extends unknown ? keyof Union : never;

const REJECTS_AS_WITHOUT_HREF: AsWithoutHrefProps extends BreadcrumbsItemProps
  ? false
  : true = true;
const REJECTS_ELEMENT_CHILDREN: ElementChildrenProps extends BreadcrumbsItemProps
  ? false
  : true = true;
const REJECTS_ITEM_ATTRIBUTES: Extract<
  KeysOfEach<BreadcrumbsItemProps>,
  | 'aria-current'
  | 'aria-label'
  | 'aria-labelledby'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'style'
  | 'tabIndex'
> extends never
  ? true
  : false = true;
const REJECTS_ROOT_ATTRIBUTES: Extract<
  keyof BreadcrumbsProps,
  | 'aria-labelledby'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'style'
  | 'tabIndex'
> extends never
  ? true
  : false = true;
const ACCEPTS_NO_ARIA_LABEL: UnnamedProps extends BreadcrumbsProps
  ? true
  : false = true;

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

/**
 * The part's props, under a `Breadcrumbs.Item Props` category. They aren't
 * Breadcrumbs' own props, so they're spread in like the native attribute groups.
 */
const PART_ARG_TYPES = {
  itemAs: createArgType({
    category: 'Breadcrumbs.Item Props',
    defaultValue: 'a',
    description:
      'What the link renders as: Anchor’s own `<a>`, or a component such as the app’s router link. A component must render an `<a href>` that spreads every prop it’s given. Declare it once at module level, never inline, or the link remounts on every render. Only with `href`.',
    type: "AnchorProps['as']",
  }),
  itemChildren: createArgType({
    category: 'Breadcrumbs.Item Props',
    description:
      'The page’s name, which is also the link’s accessible name. Write it in sentence case; CSS uppercases it. Required.',
    type: 'string',
  }),
  itemHref: createArgType({
    category: 'Breadcrumbs.Item Props',
    description:
      'The page the link goes to. Left out, the item is the current page: plain text with `aria-current="page"`.',
    type: 'string',
  }),
  itemRef: createArgType({
    category: 'Breadcrumbs.Item Props',
    description: 'A ref to the rendered `<li>`.',
    type: 'React.Ref<HTMLLIElement>',
  }),
  itemHtmlAttributes: createArgType({
    category: 'Breadcrumbs.Item Props',
    description:
      'The native attributes merged onto the `<li>`. None of them reaches the link inside it.',
    type: ITEM_HTML_ATTRIBUTES,
  }),
};

const meta = {
  title: 'Components/Breadcrumbs',
  component: Breadcrumbs,
  args: {
    children: [
      <Breadcrumbs.Item key="work" href="/work">
        Work
      </Breadcrumbs.Item>,
      <Breadcrumbs.Item key="posti">Posti</Breadcrumbs.Item>,
    ],
  },
  argTypes: {
    'aria-label': createArgType({
      control: 'text',
      defaultValue: DEFAULT_NAME,
      description:
        'The landmark’s name. Pass a translated one on a page in another language, and never an empty one: it type-checks, but leaves the landmark unnamed.',
      type: 'string',
    }),
    children: createArgType({
      description:
        '`Breadcrumbs.Item` elements, from the top of the site down. Anything else throws in development, and so does an item with no `href` before the last one. `null` and booleans are skipped. Required.',
      type: 'React.ReactNode',
    }),
    ref: createArgType({
      description: 'A ref to the rendered `<nav>`.',
      type: 'React.Ref<HTMLElement>',
    }),
    ...createAdditionalTableGroups({ htmlAttributes: HTML_ATTRIBUTES }),
    ...PART_ARG_TYPES,
  },
  parameters: {
    docs: {
      description: {
        component: `Where a page sits in the site: a trail of links from the top down, which can end with the current page's name. It stands above a page's title, where an eyebrow would, and is exactly as tall as one. It's a compound component: \`Breadcrumbs\` is the named landmark and the list, and each \`Breadcrumbs.Item\` is one step.

\`\`\`tsx
import { Breadcrumbs } from '@dy/react';

<Breadcrumbs>
  <Breadcrumbs.Item href="/work">Work</Breadcrumbs.Item>
  <Breadcrumbs.Item>Posti</Breadcrumbs.Item>
</Breadcrumbs>;
\`\`\`

**When to use it.** On pages two or more levels deep, not on top-level ones.

**Links and the current page.** An item with an \`href\` is a link. An item without one is the current page, so it can only be the last. Leave the current page out when the title right below says the same thing, as on an article, and end the trail with a link.

**Labels.** Write them in sentence case, such as "Case studies". CSS uppercases them, so screen readers, search and copied text get the real words.

**Naming it.** The landmark is called "Breadcrumb". On a page in another language, pass a translated \`aria-label\`. Never pass an empty one, which type-checks but leaves the landmark unnamed.

**Router links.** Pass your router's link wrapper to each item's \`as\`. It must render an \`<a href>\` that spreads every prop it's given, and be declared once at module level.

**Where it goes.** Put it on \`--dy-color-surface-page\`, \`--dy-color-surface-raised\` or \`--dy-color-surface-sunken\`, the surfaces its brand text has contrast with, not on an overlay or brand surface. A link's focus ring reaches \`--dy-space-2xs\` plus \`--dy-border-width-focus\` past its text, so a container that clips needs at least that much padding.

**The separator.** The slash is decoration from CSS, so it's never read out. A browser that can't hide it from screen readers shows a space instead.`,
      },
    },
  },
} satisfies Meta<typeof Breadcrumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The trail in its bare minimum use: a link to Work, then the current page,
 * Posti. Only the link is underlined, because the two can share a color.
 */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const { items } = readTrail({ canvasElement });
    const link = canvas.getByRole('link', { name: 'Work' });
    const current = canvas.getByText('Posti');

    await expect(items).toHaveLength(2);
    await expect(canvas.getAllByRole('link')).toHaveLength(1);
    await expect(link).toHaveAttribute('href', '/work');
    await expect(link).not.toHaveAttribute('aria-current');
    await expect(current.tagName).toBe('SPAN');
    await expect(current).toHaveAttribute('aria-current', 'page');
    await expect(
      readStyle({ cssProperty: 'text-decoration-line', element: link }),
    ).toBe('underline');
    await expect(
      readStyle({ cssProperty: 'text-decoration-line', element: current }),
    ).toBe('none');
  },
};

/**
 * The parts and their semantics: a `<nav>` landmark named "Breadcrumb", with no
 * class, holding an `<ol role="list">` that lays out its `<li>`s in a wrapping
 * row. Each `<li>` holds one element and no role of its own.
 */
export const Semantics: Story = {
  play: async ({ canvasElement }) => {
    const { items, list, nav } = readTrail({ canvasElement });
    const readList = (cssProperty: string) =>
      readStyle({ cssProperty, element: list });

    await expect(nav.tagName).toBe('NAV');
    await expect(nav).not.toHaveAttribute('class');
    await expect(nav.children).toHaveLength(1);
    await expect(list.tagName).toBe('OL');
    await expect(list.parentElement).toBe(nav);
    await expect(list).toHaveAttribute('role', 'list');
    await expect(list.children).toHaveLength(items.length);
    await expect(readList('display')).toBe('flex');
    await expect(readList('flex-direction')).toBe('row');
    await expect(readList('flex-wrap')).toBe('wrap');
    await expect(readList('align-items')).toBe('center');

    for (const item of items) {
      await expect(item.tagName).toBe('LI');
      await expect(item.parentElement).toBe(list);
      await expect(item).not.toHaveAttribute('role');
      await expect(item.children).toHaveLength(1);
      await expect(
        readStyle({ cssProperty: 'overflow-wrap', element: item }),
      ).toBe('anywhere');
    }
  },
};

/**
 * A trail that ends with a link, for a page whose title right below already
 * says its name. Nothing is marked as the current page.
 */
export const EndsWithLink: Story = {
  args: {
    children: [
      <Breadcrumbs.Item key="writing" href="/writing">
        Writing
      </Breadcrumbs.Item>,
      <Breadcrumbs.Item key="css" href="/writing/css">
        CSS
      </Breadcrumbs.Item>,
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('link')).toHaveLength(2);
    await expect(canvasElement.querySelector('[aria-current]')).toBeNull();
  },
};

/**
 * A trail four levels deep. A slash comes before every item but the first, with
 * the same space on either side, in the subtle text color. Its alternative text
 * is empty, so each link's name is its label alone.
 */
export const Separators: Story = {
  args: {
    children: [
      <Breadcrumbs.Item key="work" href="/work">
        Work
      </Breadcrumbs.Item>,
      <Breadcrumbs.Item key="studies" href="/work/studies">
        Case studies
      </Breadcrumbs.Item>,
      <Breadcrumbs.Item key="posti" href="/work/studies/posti">
        Posti
      </Breadcrumbs.Item>,
      <Breadcrumbs.Item key="research">Research</Breadcrumbs.Item>,
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    const { items, list } = readTrail({ canvasElement });
    const space = `${String(measureToken({ container: canvasElement, token: '--dy-space-xs' }))}px`;
    const readSeparator = (item: HTMLElement) =>
      getComputedStyle(item, '::before');
    const [first, ...others] = items;

    await expect(items).toHaveLength(4);
    await expect(
      readSeparator(readElement({ description: 'an item', node: first }))
        .content,
    ).toBe('none');
    await expect(readStyle({ cssProperty: 'column-gap', element: list })).toBe(
      space,
    );
    for (const item of others) {
      const separator = readSeparator(item);

      await expect(separator.content).toBe(SLASH);
      await expect(separator.marginInlineEnd).toBe(space);
      await expect(separator.color).toBe(
        resolveToken({
          container: canvasElement,
          cssProperty: 'color',
          token: '--dy-color-text-subtle',
        }),
      );
    }
    await expect(
      canvas.getAllByRole('link').map((link) => link.textContent),
    ).toEqual(['Work', 'Case studies', 'Posti']);
    for (const name of ['Work', 'Case studies', 'Posti']) {
      await expect(canvas.getByRole('link', { name })).toBeVisible();
    }
  },
};

/**
 * Labels are written in sentence case, and CSS uppercases and spaces them out.
 * The link, the current page and the slash all take their type from the `<li>`.
 */
export const Type: Story = {
  play: async ({ canvas, canvasElement }) => {
    const { items } = readTrail({ canvasElement });
    const link = canvas.getByRole('link', { name: 'Work' });
    const current = canvas.getByText('Posti');

    await expect(link).toHaveTextContent('Work');
    for (const element of [...items, link, current]) {
      const read = (cssProperty: string) => readStyle({ cssProperty, element });
      const fontSize = Number.parseFloat(read('font-size'));

      await expect(read('text-transform')).toBe('uppercase');
      await expect(Number.parseFloat(read('letter-spacing'))).toBeCloseTo(
        fontSize * 0.1,
        2,
      );
      await expect(Number.parseFloat(read('line-height'))).toBeCloseTo(
        fontSize * 1.5,
        2,
      );
    }
  },
};

/**
 * A trail is exactly as tall as the uppercase eyebrow it stands in for, whether
 * it ends with a link or the current page, so swapping one for the other moves
 * nothing. Each link's target is still at least 24px tall.
 */
export const RowHeight: Story = {
  render: () => (
    <>
      <Typography casing="uppercase" size="s" weight="strong">
        Case study
      </Typography>
      <Breadcrumbs aria-label="Links">
        <Breadcrumbs.Item href="/work">Work</Breadcrumbs.Item>
        <Breadcrumbs.Item href="/work/studies">Studies</Breadcrumbs.Item>
      </Breadcrumbs>
      <Breadcrumbs aria-label="Current page">
        <Breadcrumbs.Item href="/work">Work</Breadcrumbs.Item>
        <Breadcrumbs.Item>Posti</Breadcrumbs.Item>
      </Breadcrumbs>
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const eyebrow = canvas.getByText('Case study');
    await expect(eyebrow.tagName).toBe('P');

    for (const name of ['Links', 'Current page']) {
      const { list } = readTrail({ canvasElement, name });
      await expect(list.getBoundingClientRect().height).toBe(
        eyebrow.getBoundingClientRect().height,
      );
    }
    for (const link of canvas.getAllByRole('link')) {
      await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(
        24,
      );
    }
  },
};

/**
 * On a page in another language, `aria-label` gives the landmark a translated
 * name.
 */
export const CustomName: Story = {
  args: { 'aria-label': 'Murupolku' },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      readTrail({ canvasElement, name: 'Murupolku' }).items,
    ).toHaveLength(2);
    await expect(
      canvas.queryByRole('navigation', { name: DEFAULT_NAME }),
    ).toBeNull();
  },
};

/**
 * Tab reaches each link in order and skips the current page, which isn't
 * focusable. Enter activates the focused link, and a click handler on its item
 * hears it.
 */
export const Keyboard: Story = {
  render: function Keyboard() {
    const [handleClick] = useState(() =>
      fn((event: React.MouseEvent<HTMLLIElement>) => {
        event.preventDefault();
        event.currentTarget.dataset.activated = 'true';
      }),
    );
    return (
      <>
        <Breadcrumbs>
          <Breadcrumbs.Item href="/work" onClick={handleClick}>
            Work
          </Breadcrumbs.Item>
          <Breadcrumbs.Item href="/work/studies" onClick={handleClick}>
            Case studies
          </Breadcrumbs.Item>
          <Breadcrumbs.Item>Posti</Breadcrumbs.Item>
        </Breadcrumbs>
        <button type="button">After</button>
      </>
    );
  },
  play: async ({ canvas, canvasElement, step }) => {
    const { items } = readTrail({ canvasElement });

    await step('Tab reaches each link, and only the links', async () => {
      for (const name of ['Work', 'Case studies']) {
        await userEvent.tab();
        await expect(canvas.getByRole('link', { name })).toHaveFocus();
      }
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
    });

    await step('Enter activates the focused link', async () => {
      await userEvent.tab({ shift: true });
      await expect(
        canvas.getByRole('link', { name: 'Case studies' }),
      ).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(items[1]).toHaveAttribute('data-activated', 'true');
      await expect(items[0]).not.toHaveAttribute('data-activated');
    });
  },
};

/**
 * With `as` set to a component, such as a router's link, that component renders
 * the link. It looks the same and gets the same `href` and label, and the
 * current page doesn't use it.
 */
export const AsRouterLink: Story = {
  render: () => (
    <>
      <Breadcrumbs aria-label="Router link">
        <Breadcrumbs.Item as={StandInLink} href="/work">
          Work
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>Posti</Breadcrumbs.Item>
      </Breadcrumbs>
      <Breadcrumbs aria-label="Native link">
        <Breadcrumbs.Item href="/work">Work</Breadcrumbs.Item>
        <Breadcrumbs.Item>Posti</Breadcrumbs.Item>
      </Breadcrumbs>
    </>
  ),
  play: async ({ canvasElement }) => {
    const readLink = (name: string) =>
      within(readTrail({ canvasElement, name }).nav).getByRole('link', {
        name: 'Work',
      });
    const routerLink = readLink('Router link');
    const nativeLink = readLink('Native link');

    await expect(routerLink).toHaveAttribute('data-stand-in', 'true');
    await expect(nativeLink).not.toHaveAttribute('data-stand-in');
    await expect(
      canvasElement.querySelectorAll('[data-stand-in]'),
    ).toHaveLength(1);
    await expect(routerLink).toHaveAttribute('href', '/work');
    await expect(routerLink.className).toBe(nativeLink.className);
  },
};

const navRef = createRef<HTMLElement>();
const linkItemRef = createRef<HTMLLIElement>();
const currentItemRef = createRef<HTMLLIElement>();

/**
 * `ref` and the native attributes reach the `<nav>` from `Breadcrumbs`, and the
 * `<li>` from each item, whether it's a link or the current page. None of them
 * reaches the link.
 */
export const NativeAttributes: Story = {
  render: () => (
    <Breadcrumbs data-analytics="trail" id="trail" ref={navRef}>
      <Breadcrumbs.Item
        data-analytics="work"
        href="/work"
        id="work"
        ref={linkItemRef}
      >
        Work
      </Breadcrumbs.Item>
      <Breadcrumbs.Item data-analytics="posti" id="posti" ref={currentItemRef}>
        Posti
      </Breadcrumbs.Item>
    </Breadcrumbs>
  ),
  play: async ({ canvas, canvasElement }) => {
    const { items, nav } = readTrail({ canvasElement });
    const link = canvas.getByRole('link', { name: 'Work' });

    await expect(navRef.current).toBe(nav);
    await expect(nav).toHaveAttribute('id', 'trail');
    await expect(nav).toHaveAttribute('data-analytics', 'trail');
    await expect(linkItemRef.current).toBe(items[0]);
    await expect(items[0]).toHaveAttribute('id', 'work');
    await expect(items[0]).toHaveAttribute('data-analytics', 'work');
    await expect(currentItemRef.current).toBe(items[1]);
    await expect(items[1]).toHaveAttribute('id', 'posti');
    await expect(items[1]).toHaveAttribute('data-analytics', 'posti');
    await expect(link).not.toHaveAttribute('id');
    await expect(link).not.toHaveAttribute('data-analytics');
  },
};

/**
 * The trail in light and dark mode, on each surface it's for: page, raised and
 * sunken. Axe checks the contrast of its text on every one.
 */
export const ColorSchemes: Story = {
  render: () => (
    <>
      {COLOR_SCHEMES.map((colorScheme) => (
        <div key={colorScheme} style={{ colorScheme }}>
          {SURFACES.map((backgroundColor) => (
            <div
              key={backgroundColor}
              style={{ backgroundColor, padding: 'var(--dy-space-m)' }}
            >
              <Breadcrumbs aria-label={`${colorScheme} ${backgroundColor}`}>
                <Breadcrumbs.Item href="/work">Work</Breadcrumbs.Item>
                <Breadcrumbs.Item>Posti</Breadcrumbs.Item>
              </Breadcrumbs>
            </div>
          ))}
        </div>
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    const colors = canvas
      .getAllByText('Posti')
      .map((element) => readStyle({ cssProperty: 'color', element }));

    // One color per mode, so the modes really differ here.
    await expect(colors).toHaveLength(6);
    await expect(new Set(colors).size).toBe(COLOR_SCHEMES.length);
  },
};

/**
 * Trails in a container 320px wide: one with many long steps, and two with a
 * word that's too long for it, as a link and as the current page. Items wrap
 * onto new rows, the word breaks, and nothing overflows, with a reader's own
 * text spacing and at twice the root font size too.
 */
export const Reflow: Story = {
  render: () => (
    <div data-testid="container" style={{ inlineSize: '320px' }}>
      <Breadcrumbs aria-label="Long trail">
        <Breadcrumbs.Item href="/speaking">Speaking</Breadcrumbs.Item>
        <Breadcrumbs.Item href="/speaking/conferences">
          Conferences and meetups
        </Breadcrumbs.Item>
        <Breadcrumbs.Item href="/speaking/conferences/2026">
          2026
        </Breadcrumbs.Item>
        <Breadcrumbs.Item>{LONG_LABEL}</Breadcrumbs.Item>
      </Breadcrumbs>
      <Breadcrumbs aria-label="Long link">
        <Breadcrumbs.Item href="/work">Work</Breadcrumbs.Item>
        <Breadcrumbs.Item href="/work/long">{LONG_WORD}</Breadcrumbs.Item>
      </Breadcrumbs>
      <Breadcrumbs aria-label="Long current page">
        <Breadcrumbs.Item href="/work">Work</Breadcrumbs.Item>
        <Breadcrumbs.Item>{LONG_WORD}</Breadcrumbs.Item>
      </Breadcrumbs>
    </div>
  ),
  play: async ({ canvas, canvasElement, step }) => {
    const container = canvas.getByTestId('container');
    const rootStyle = document.documentElement.style;
    const originalFontSize = rootStyle.fontSize;
    const defaultFontSize = Number.parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    );
    const textSpacing = document.createElement('style');
    textSpacing.textContent = TEXT_SPACING;
    document.head.append(textSpacing);

    const expectReflow = async () => {
      const end = container.getBoundingClientRect().right;
      await expect(container.scrollWidth).toBe(container.clientWidth);
      for (const name of ['Long trail', 'Long link', 'Long current page']) {
        const { items, list } = readTrail({ canvasElement, name });
        const lineHeight = Number.parseFloat(
          readStyle({
            cssProperty: 'line-height',
            element: readElement({ description: 'an item', node: items[0] }),
          }),
        );
        const last = readElement({
          description: 'the last item',
          node: items.at(-1),
        });
        const tops = items.map((item) => item.getBoundingClientRect().top);

        // The items are on more than one row, and the last one's text wraps.
        await expect(new Set(tops).size).toBeGreaterThan(1);
        await expect(last.getBoundingClientRect().height).toBeGreaterThan(
          lineHeight * 1.5,
        );
        await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
        for (const item of items) {
          const content = readElement({
            description: "the item's content",
            node: item.firstElementChild,
          });
          await expect(item.getBoundingClientRect().right).toBeLessThanOrEqual(
            end,
          );
          await expect(
            content.getBoundingClientRect().right,
          ).toBeLessThanOrEqual(end);
          await expect(
            readStyle({ cssProperty: 'overflow-x', element: item }),
          ).toBe('visible');
        }
      }
    };

    try {
      await step('At the default text size', async () => {
        const { items, list } = readTrail({
          canvasElement,
          name: 'Long link',
        });
        const [first, second] = items.map((item) =>
          item.getBoundingClientRect(),
        );
        await expectReflow();
        // Rows are as far apart as the items in one (D1).
        await expect((second?.top ?? 0) - (first?.bottom ?? 0)).toBeCloseTo(
          Number.parseFloat(
            readStyle({ cssProperty: 'column-gap', element: list }),
          ),
          1,
        );
      });

      await step("With a reader's text spacing", async () => {
        container.dataset.textSpacing = 'true';
        await expectReflow();
      });

      await step('And at twice the root font size', async () => {
        const link = canvas.getAllByRole('link', { name: 'Work' })[0];
        const readFontSize = () =>
          Number.parseFloat(
            readStyle({
              cssProperty: 'font-size',
              element: readElement({ description: 'a link', node: link }),
            }),
          );
        const before = readFontSize();
        rootStyle.fontSize = `${String(defaultFontSize * 2)}px`;
        await expect(readFontSize()).toBeGreaterThan(before);
        await expectReflow();
      });
    } finally {
      rootStyle.fontSize = originalFontSize;
      delete container.dataset.textSpacing;
      textSpacing.remove();
    }
  },
};

/**
 * In a right-to-left page the trail runs from the right, and the space after
 * each slash is on its other side.
 */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <Breadcrumbs aria-label="مسار التنقل">
        <Breadcrumbs.Item href="/work">الأعمال</Breadcrumbs.Item>
        <Breadcrumbs.Item>بوستي</Breadcrumbs.Item>
      </Breadcrumbs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { items } = readTrail({ canvasElement, name: 'مسار التنقل' });
    const [first, second] = items.map((item) =>
      readElement({ description: 'an item', node: item }),
    );
    const separator = getComputedStyle(
      readElement({ description: 'the second item', node: second }),
      '::before',
    );

    await expect(second?.getBoundingClientRect().right).toBeLessThan(
      first?.getBoundingClientRect().left ?? 0,
    );
    await expect(separator.marginRight).toBe('0px');
    await expect(separator.marginLeft).toBe(
      `${String(measureToken({ container: canvasElement, token: '--dy-space-xs' }))}px`,
    );
  },
};

/**
 * In forced colors the browser gives links and text its own colors. The link
 * keeps its underline and, when focused, its ring, so it still stands apart
 * from the current page.
 */
export const ForcedColors: Story = {
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Work' });
    const current = canvas.getByText('Posti');
    const readUnderline = (element: HTMLElement) =>
      readStyle({ cssProperty: 'text-decoration-line', element });
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }

    // Reduced motion, so no color is read mid-transition.
    await commands.emulateMedia({
      forcedColors: 'active',
      reducedMotion: 'reduce',
    });
    try {
      await expect(readStyle({ cssProperty: 'color', element: link })).not.toBe(
        readStyle({ cssProperty: 'color', element: current }),
      );
      await expect(readUnderline(link)).toBe('underline');
      await expect(readUnderline(current)).toBe('none');

      await userEvent.tab();
      await expect(link).toHaveFocus();
      await expect(
        readStyle({ cssProperty: 'outline-style', element: link }),
      ).toBe('solid');
    } finally {
      await commands.emulateMedia({ forcedColors: null, reducedMotion: null });
    }
  },
};

/**
 * The trail Figma draws, a link and the current page, compared with the
 * rendered styles. It proves which tokens render where; layout and behavior
 * rest on the other stories.
 */
export const Conformance: Story = {
  render: () => (
    <>
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        return (
          <Breadcrumbs data-conformance={key} key={key}>
            <Breadcrumbs.Item href="/work">Work</Breadcrumbs.Item>
            <Breadcrumbs.Item>Posti</Breadcrumbs.Item>
          </Breadcrumbs>
        );
      })}
    </>
  ),
  play: async ({ canvasElement }) => {
    await expect(REJECTS_ROOT_ATTRIBUTES).toBe(true);
    await expect(ACCEPTS_NO_ARIA_LABEL).toBe(true);

    const failures = await checkConformance({
      canvasElement,
      cases: CONFORMANCE_CASES,
    });
    if (failures) {
      await expect(failures).toEqual([]);
    }
  },
};

/**
 * Both kinds of item Figma draws, a link and the current page, compared with the
 * rendered styles. The link's colors, underline and ring are Anchor's, so its
 * own stories check them.
 */
export const ItemConformance: Story = {
  render: () => (
    <>
      {getConformanceVariants(ITEM_CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        const isCurrent =
          getConformanceAxis({
            axes,
            name: 'current',
            options: CURRENT_STATES,
          }) === 'true';
        return (
          <Breadcrumbs aria-label={key} key={key}>
            {isCurrent ? (
              <Breadcrumbs.Item data-conformance={key}>Posti</Breadcrumbs.Item>
            ) : (
              <Breadcrumbs.Item data-conformance={key} href="/work">
                Work
              </Breadcrumbs.Item>
            )}
          </Breadcrumbs>
        );
      })}
    </>
  ),
  play: async ({ canvasElement }) => {
    await expect(REJECTS_AS_WITHOUT_HREF).toBe(true);
    await expect(REJECTS_ELEMENT_CHILDREN).toBe(true);
    await expect(REJECTS_ITEM_ATTRIBUTES).toBe(true);

    const failures = await checkConformance({
      canvasElement,
      cases: ITEM_CONFORMANCE_CASES,
    });
    if (failures) {
      await expect(failures).toEqual([]);
    }
  },
};
