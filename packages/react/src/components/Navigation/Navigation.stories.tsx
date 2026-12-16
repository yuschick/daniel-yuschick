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
  readPixels,
  readStyle,
} from '@package-internal/utils/storybook';
import type {
  ConformanceCases,
  ConformanceFacts,
  ConformanceLayers,
} from '@package-internal/utils/storybook';
import itemFacts from '@package-specs/navigation/navigation-item.facts.json';
import facts from '@package-specs/navigation/navigation.facts.json';
import { Fragment, useState } from 'react';
import { createPortal } from 'react-dom';
import { renderToString } from 'react-dom/server';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Button } from '../Button';
import { Popover } from '../Popover';
import type { PopoverTriggerRenderProps } from '../Popover';
import { ScrollRegion } from '../ScrollRegion';
import { Navigation } from './Navigation';
import type {
  NavigationItemAsProps,
  NavigationItemProps,
  NavigationProps,
} from './Navigation.types';

const TRANSPARENT = 'rgba(0, 0, 0, 0)';
/** `transform: scaleX(0)` and `scaleX(1)`, as the browser computes them. */
const COLLAPSED = 'matrix(0, 0, 0, 1, 0, 0)';
const EXPANDED = 'matrix(1, 0, 0, 1, 0, 0)';

/** Figma's item axes, as `getConformanceAxis` reads them. */
const ITEM_LAYOUTS = ['inline', 'stacked'] as const;
const CURRENT_STATES = ['false', 'true'] as const;

/** The page the stories are on. */
const CURRENT_PATH = '/work';

/** The type `Navigation` and `Navigation.Item` extend, for the props table (TS-01, D8, D13). */
const NAVIGATION_HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLElement>, 'aria-label' | 'aria-labelledby' | 'children' | 'dangerouslySetInnerHTML' | 'role'>";
const ITEM_HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'aria-current' | 'aria-disabled' | 'children' | 'href'>";

/** The site's pages, as Figma draws them. */
const LINKS = [
  { href: '/work', label: 'Work' },
  { href: '/speaking', label: 'Speaking' },
  { href: '/writing', label: 'Writing' },
  { href: '/about', label: 'About' },
] as const;

interface RenderItemsOptions {
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

/** One `Navigation.Item` per page, each marked with a test id named after its path. */
const renderItems = ({ onClick }: RenderItemsOptions = {}) =>
  LINKS.map(({ href, label }) => (
    <Navigation.Item
      key={href}
      data-testid={href.slice(1)}
      href={href}
      onClick={onClick}
    >
      {label}
    </Navigation.Item>
  ));

/** The menu trigger a stacked Navigation sits behind. */
const renderMenuTrigger = (props: PopoverTriggerRenderProps) => (
  <Button {...props} intent="subtle" variant="ghost">
    Menu
  </Button>
);

interface InPopoverProps {
  children: React.ReactNode;
}

/** A Navigation's stacked home: the content of an open Popover (D5, D15). */
function InPopover({ children }: InPopoverProps) {
  return (
    <Popover defaultIsOpen>
      <Popover.Trigger render={renderMenuTrigger} />
      <Popover.Content>{children}</Popover.Content>
    </Popover>
  );
}

/** The shown popover panel in a scope. */
const readPanel = (scope: ParentNode) =>
  readElement({
    description: 'the popover panel',
    node: scope.querySelector('[popover]'),
  });

const isShown = (panel: Element) => panel.matches(':popover-open');

/** Waits until the story's popover has opened, so the stacked layout applies. */
async function waitForPanel(scope: ParentNode) {
  const panel = readPanel(scope);
  await waitFor(() => expect(isShown(panel)).toBe(true));
  return panel;
}

/** A frame's own document, which loads once, so the story never portals into a replaced one. */
const FRAME_DOCUMENT = '<!DOCTYPE html><html><head></head><body></body></html>';

interface StoryFrameProps {
  children: React.ReactNode;
  height: number;
  width: number;
}

/** Copies the page's styles and theme into a same-origin frame, and returns its body. */
async function prepareFrame(frame: HTMLIFrameElement) {
  const frameDocument = frame.contentDocument;
  if (!frameDocument) {
    return null;
  }
  if (frameDocument.head.childElementCount === 0) {
    for (const attribute of document.documentElement.attributes) {
      frameDocument.documentElement.setAttribute(
        attribute.name,
        attribute.value,
      );
    }
    // A built Storybook links its styles, and a copied link loads again in
    // the frame, so the frame renders only once every copy has loaded.
    const loads: Promise<void>[] = [];
    for (const sheet of document.querySelectorAll(
      'style, link[rel="stylesheet"]',
    )) {
      const copy = sheet.cloneNode(true);
      if (copy.nodeName === 'LINK') {
        loads.push(
          new Promise((resolveLoad) => {
            const handleSettle = () => {
              resolveLoad();
            };
            copy.addEventListener('load', handleSettle, { once: true });
            copy.addEventListener('error', handleSettle, { once: true });
          }),
        );
      }
      frameDocument.head.append(copy);
    }
    await Promise.all(loads);
  }
  return frameDocument.body;
}

/**
 * Renders its children in a same-origin frame of a fixed size. The compact gap
 * reads the viewport's width (D4), so a story that needs a known width needs a
 * viewport of its own, as Popover's stories do.
 */
function StoryFrame({ children, height, width }: StoryFrameProps) {
  const [frameBody, setFrameBody] = useState<HTMLElement | null>(null);
  // The frame keeps its width, so a narrower page, such as a docs page,
  // scrolls it in a region a keyboard can reach too.
  return (
    <>
      <ScrollRegion aria-label={`${String(width)}px viewport`}>
        <iframe
          height={height}
          // Same origin, so the story can reach its document; no scripts.
          sandbox="allow-same-origin"
          srcDoc={FRAME_DOCUMENT}
          style={{ border: 0, display: 'block' }}
          title={`${String(width)}px viewport`}
          width={width}
          onLoad={(event) => {
            void prepareFrame(event.currentTarget).then(setFrameBody);
          }}
        />
      </ScrollRegion>
      {frameBody && createPortal(children, frameBody)}
    </>
  );
}

/** The body of the frame of a width, once a Navigation has rendered into it. */
async function readFrameBody({
  canvasElement,
  width,
}: {
  canvasElement: HTMLElement;
  width: number;
}) {
  let frameBody: HTMLElement | null = null;
  await waitFor(() => {
    const body = canvasElement.querySelector<HTMLIFrameElement>(
      `iframe[title="${String(width)}px viewport"]`,
    )?.contentDocument?.body;
    readElement({
      description: 'the framed nav',
      node: body?.querySelector('nav'),
    });
    frameBody = body ?? null;
  });
  return readElement({ description: 'the frame', node: frameBody });
}

/** The list inside a scope's first `<nav>`. */
const readList = (scope: ParentNode) =>
  readElement({
    description: 'the list',
    node: scope.querySelector('nav > ul'),
  });

/** The label `<span>` of an item. */
const readLabel = (item: HTMLElement) =>
  readElement({
    description: 'the label',
    node: item.querySelector(':scope > span'),
  });

/** A color token as the browser computes it in a scope. */
function resolveColor({
  container,
  token,
}: {
  container: HTMLElement;
  token: string;
}) {
  const probe = container.ownerDocument.createElement('div');
  probe.style.color = `var(${token})`;
  container.append(probe);
  const color = readStyle({ cssProperty: 'color', element: probe });
  probe.remove();
  return color;
}

/** Facts whose layout values Figma writes raw, and how they read in CSS. */
function toCheckedValue(value: string | undefined): string | undefined {
  const pixels = /^raw:(-?\d+(?:\.\d+)?)$/.exec(value ?? '');
  if (pixels) {
    return `${pixels[1] ?? ''}px`;
  }
  // Figma's 0% letter spacing is CSS's `normal`, which the label leaves unset.
  if (value === 'raw:{"unit":"PERCENT","value":0}') {
    return 'normal';
  }
  return value;
}

interface Fact {
  dependsOn?: string[];
  field: string;
  value?: string;
  values?: Record<string, string | undefined>;
}

interface PrepareFactsOptions {
  payload: {
    axes: string[];
    properties: Record<string, object>;
    summarized: { facts: Fact[]; path: string }[];
  };
  /** Rewrites one layer's fact into the facts the check compares, by Decision. */
  rewrite?: (options: { fact: Fact; path: string }) => Fact[];
}

/**
 * The facts as the check reads them: every property's default `undefined`
 * when it has none (the `Items` slot isn't a variant axis), raw pixel values
 * as lengths, and any fact a Decision maps to more than one CSS property split.
 */
function prepareFacts({
  payload,
  rewrite = ({ fact }) => [fact],
}: PrepareFactsOptions): ConformanceFacts {
  return {
    axes: payload.axes,
    properties: Object.fromEntries(
      Object.entries(payload.properties).map(([name, property]) => [
        name,
        {
          defaultValue:
            'defaultValue' in property ? property.defaultValue : undefined,
        },
      ]),
    ),
    summarized: payload.summarized.map(({ facts: layerFacts, path }) => ({
      path,
      facts: layerFacts.flatMap((fact) =>
        rewrite({ fact, path }).map((checkedFact) => ({
          ...checkedFact,
          value: toCheckedValue(checkedFact.value),
          values:
            checkedFact.values &&
            Object.fromEntries(
              Object.entries(checkedFact.values).map(([key, value]) => [
                key,
                toCheckedValue(value),
              ]),
            ),
        })),
      ),
    })),
  };
}

// The item's rows in the root's facts are the Navigation.Item instances in the
// Items slot. Their own values are the part's, checked in full by
// ItemConformance, so these rows check the instances Navigation renders (D9).
const INSTANCE_LAYERS: ConformanceLayers = Object.fromEntries(
  [0, 1, 2, 3].flatMap((index): [string, ConformanceLayers[string]][] => {
    const instance = `root/0:Items/${String(index)}:NavigationItem`;
    const item = `:scope > ul > li:nth-child(${String(index + 1)}) > a`;
    const label = `${item} > span`;
    return [
      [
        instance,
        {
          fields: {
            fill: CONFORMANCE_BOX_FIELDS.fill,
            minHeight: 'min-block-size',
            paddingBottom: CONFORMANCE_BOX_FIELDS.paddingBottom,
            paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
            paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
            paddingTop: CONFORMANCE_BOX_FIELDS.paddingTop,
            radius: CONFORMANCE_BOX_FIELDS.radius,
          },
          // alignCounter, alignPrimary and layoutMode: the item's flex layout,
          // checked by the Inline and Stacked stories (Anatomy, D15).
          // itemSpacing: the label is the item's only child, so it has no gap
          // (Anatomy).
          ignored: [
            'alignCounter',
            'alignPrimary',
            'itemSpacing',
            'layoutMode',
          ],
          // radius: a stacked item's inline-start corners are square (D15).
          none: { fill: CONFORMANCE_BOX_NONE.fill, radius: '0px' },
          part: item,
        },
      ],
      [
        `${instance}/0:Label`,
        {
          fields: {
            fill: CONFORMANCE_BOX_FIELDS.fill,
            paddingBottom: CONFORMANCE_BOX_FIELDS.paddingBottom,
            paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
            paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
            paddingTop: CONFORMANCE_BOX_FIELDS.paddingTop,
          },
          // alignCounter, alignPrimary, itemSpacing and layoutMode: the label
          // is one run of text in the item's flex layout (Anatomy).
          ignored: [
            'alignCounter',
            'alignPrimary',
            'itemSpacing',
            'layoutMode',
          ],
          none: { fill: CONFORMANCE_BOX_NONE.fill },
          part: label,
        },
      ],
      [
        `${instance}/0:Label/0:Label text`,
        {
          fields: {
            ...CONFORMANCE_TEXT_FIELDS,
            letterSpacing: 'letter-spacing',
          },
          // lineHeight and textStyle: --dy-font-line-height-default and the
          // style's bound tokens (D9, D19).
          ignored: ['lineHeight', 'textStyle'],
          part: label,
        },
      ],
      [
        `${instance}/0:Label text`,
        {
          // Figma draws the stacked label without its frame.
          axes: { layout: 'stacked' },
          fields: {
            ...CONFORMANCE_TEXT_FIELDS,
            letterSpacing: 'letter-spacing',
          },
          // lineHeight and textStyle: --dy-font-line-height-default and the
          // style's bound tokens (D9, D19).
          ignored: ['lineHeight', 'textStyle'],
          part: label,
        },
      ],
    ];
  }),
);

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: prepareFacts({ payload: facts.payload }),
  layers: {
    root: {
      fields: {
        fill: CONFORMANCE_BOX_FIELDS.fill,
        paddingBottom: CONFORMANCE_BOX_FIELDS.paddingBottom,
        paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
        paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
        paddingTop: CONFORMANCE_BOX_FIELDS.paddingTop,
      },
      // alignCounter, alignPrimary, itemSpacing and layoutMode: the <nav> is a
      // block, and its <ul> lays out the items (Anatomy, D1).
      // width: Figma's 280px stacked width is the Popover panel's content box (D5).
      ignored: [
        'alignCounter',
        'alignPrimary',
        'itemSpacing',
        'layoutMode',
        'width',
      ],
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: 'root',
    },
    'root/0:Items': {
      fields: {
        fill: CONFORMANCE_BOX_FIELDS.fill,
        itemSpacing: 'column-gap',
        paddingBottom: CONFORMANCE_BOX_FIELDS.paddingBottom,
        paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
        paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
        paddingTop: CONFORMANCE_BOX_FIELDS.paddingTop,
      },
      // alignCounter, alignPrimary and layoutMode: the component tokens for
      // flex-direction and align-items, checked by the Inline, Compact and
      // Stacked stories, where the stacked column stretches its items (D5, D10).
      ignored: ['alignCounter', 'alignPrimary', 'layoutMode'],
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: ':scope > ul',
    },
    ...INSTANCE_LAYERS,
  },
});

/** The current-page bar's side in each layout, which Figma binds per side (D17). */
const BAR_FIELDS = {
  inline: 'strokeBlockEnd',
  stacked: 'strokeInlineStart',
} as const;

const ITEM_CONFORMANCE_CASES = deriveConformanceCases({
  facts: prepareFacts({
    payload: itemFacts.payload,
    rewrite: ({ fact, path }) => {
      if (path !== 'root') {
        return [fact];
      }
      // stroke: Figma binds the bar's color per side, so it's checked on the
      // block end inline and the inline start stacked (D17).
      if (fact.field === 'stroke') {
        return Object.entries(BAR_FIELDS).map(([layout, field]) => ({
          dependsOn: ['layout', 'current'],
          field,
          values: Object.fromEntries(
            Object.entries(fact.values ?? {}).map(([current, value]) => [
              `${layout}|${current}`,
              value,
            ]),
          ),
        }));
      }
      // strokeWidth: the extractor reads the top side, whose current value
      // Figma leaves at 0; the bar's width is the Additional tokens' (D17),
      // checked by the Inline and Stacked stories.
      if (fact.field === 'strokeWidth') {
        return [{ ...fact, values: { false: fact.values?.false } }];
      }
      return [fact];
    },
  }),
  layers: {
    root: {
      fields: {
        fill: CONFORMANCE_BOX_FIELDS.fill,
        minHeight: 'min-block-size',
        paddingBottom: CONFORMANCE_BOX_FIELDS.paddingBottom,
        paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
        paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
        paddingTop: CONFORMANCE_BOX_FIELDS.paddingTop,
        radius: CONFORMANCE_BOX_FIELDS.radius,
        [BAR_FIELDS.inline]: 'border-block-end-color',
        [BAR_FIELDS.stacked]: 'border-inline-start-color',
        strokeWidth: CONFORMANCE_BOX_FIELDS.strokeWidth,
      },
      // alignCounter, alignPrimary and layoutMode: the item's flex layout,
      // checked by the Inline and Stacked stories (Anatomy, D15).
      // itemSpacing: the label is the item's only child, so it has no gap
      // (Anatomy).
      // width: Figma's 280px stacked width is the Popover panel's content box (D15).
      ignored: [
        'alignCounter',
        'alignPrimary',
        'itemSpacing',
        'layoutMode',
        'width',
      ],
      none: {
        ...CONFORMANCE_BOX_NONE,
        [BAR_FIELDS.inline]: CONFORMANCE_BOX_NONE.stroke,
        [BAR_FIELDS.stacked]: CONFORMANCE_BOX_NONE.stroke,
        // radius: a stacked item's inline-start corners are square (D15).
        radius: '0px',
      },
      part: 'root',
    },
    'root/0:Label': {
      axes: { layout: 'inline' },
      fields: {
        fill: CONFORMANCE_BOX_FIELDS.fill,
        paddingBottom: CONFORMANCE_BOX_FIELDS.paddingBottom,
        paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
        paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
        paddingTop: CONFORMANCE_BOX_FIELDS.paddingTop,
      },
      // alignCounter, alignPrimary, itemSpacing and layoutMode: the label is
      // one run of text in the item's flex layout (Anatomy).
      ignored: ['alignCounter', 'alignPrimary', 'itemSpacing', 'layoutMode'],
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: ':scope > span',
    },
    'root/0:Label/0:Label text': {
      axes: { layout: 'inline' },
      fields: { ...CONFORMANCE_TEXT_FIELDS, letterSpacing: 'letter-spacing' },
      // lineHeight and textStyle: --dy-font-line-height-default and the
      // style's bound tokens (D19).
      ignored: ['lineHeight', 'textStyle'],
      part: ':scope > span',
    },
    'root/0:Label/1:Hover underline': {
      axes: { layout: 'inline' },
      fields: {},
      // fill and height: the label's ::after, which a computed style of the
      // <span> can't read, checked by the HoverUnderline story (D16).
      ignored: ['fill', 'height'],
      part: ':scope > span',
    },
    'root/0:Label text': {
      // Figma draws the stacked label without its frame.
      axes: { layout: 'stacked' },
      fields: { ...CONFORMANCE_TEXT_FIELDS, letterSpacing: 'letter-spacing' },
      // lineHeight and textStyle: --dy-font-line-height-default and the
      // style's bound tokens (D19).
      ignored: ['lineHeight', 'textStyle'],
      part: ':scope > span',
    },
    'root/1:Focus ring': {
      fields: { stroke: 'outline-color', strokeWidth: 'outline-width' },
      // fill: the ring is the item's own outline, which has no fill (D18).
      // radius: the outline follows the item's border-radius, so code doesn't
      // use --dy-border-radius-rounded-focus (D18).
      // x and y: the offset is --dy-space-2xs from the border edge (D18).
      ignored: ['fill', 'radius', 'x', 'y'],
      part: 'root',
      state: 'focus',
    },
  },
});

/** The cases of the variants in some layouts, so each set is checked where it renders. */
const pickLayouts = ({
  cases,
  layouts,
}: {
  cases: ConformanceCases;
  layouts: string[];
}): ConformanceCases => ({
  ...cases,
  cases: cases.cases.filter(({ axes }) => layouts.includes(axes.layout ?? '')),
});

// These only compile while the types reject an unnamed Navigation, both names
// at once, the attributes the <nav> removes, and the ones an item removes
// (TS-01, TS-08, D8, D13).
interface UnnamedProps {
  children: React.ReactNode;
  currentPath: string;
}
interface DoublyNamedProps extends UnnamedProps {
  'aria-label': string;
  'aria-labelledby': string;
}
const REJECTS_UNNAMED: UnnamedProps extends NavigationProps ? false : true =
  true;
const REJECTS_BOTH_NAMES: DoublyNamedProps extends NavigationProps
  ? false
  : true = true;
/** Every key of every member of a union, so a key one member accepts counts. */
type KeysOfEach<Union> = Union extends unknown ? keyof Union : never;
const REJECTS_NAV_ATTRIBUTES: Extract<
  KeysOfEach<NavigationProps>,
  'className' | 'dangerouslySetInnerHTML' | 'role' | 'style'
> extends never
  ? true
  : false = true;
const REJECTS_ITEM_ATTRIBUTES: Extract<
  keyof NavigationItemProps,
  'aria-current' | 'aria-disabled' | 'className' | 'style'
> extends never
  ? true
  : false = true;

/** `aria-current` for each kind of path, by what makes it current or not (D13). */
const CURRENT_CASES = [
  {
    currentPath: '/work',
    expected: 'page',
    href: '/work',
    name: 'Exact match',
  },
  {
    currentPath: '/work/case-study',
    expected: 'true',
    href: '/work',
    name: 'Ancestor',
  },
  {
    currentPath: '/workshop',
    expected: null,
    href: '/work',
    name: 'Prefix past no slash',
  },
  {
    currentPath: '/work/?page=2#top',
    expected: 'page',
    href: '/work',
    name: 'Query, hash and trailing slash',
  },
  { currentPath: '/', expected: 'page', href: '/', name: 'Home on Home' },
  {
    currentPath: '/work',
    expected: null,
    href: '/',
    name: 'Home is never an ancestor',
  },
  {
    currentPath: '/work',
    expected: null,
    href: 'https://example.com/work',
    name: 'Absolute href',
  },
  { currentPath: '/work', expected: null, href: 'work', name: 'Relative href' },
  {
    currentPath: '/work',
    expected: null,
    href: '#work',
    name: 'Hash-only href',
  },
] as const;

/**
 * Stands in for a router's link: a module-level component that spreads every
 * prop it's given on an `<a>`, with a marker that shows it rendered the root.
 */
function StandInLink({ children, ...htmlAttributes }: NavigationItemAsProps) {
  return (
    <a data-stand-in="true" {...htmlAttributes}>
      {children}
    </a>
  );
}

/** Children Navigation rejects, by what's wrong with them (RX-08, D1). */
const INVALID_CHILDREN = [
  ['text', ['Home']],
  ['a number', [3]],
  ['a Fragment', [<Fragment key="fragment">{renderItems()}</Fragment>]],
  [
    'an <a>',
    [
      <a key="talk" href="/talk">
        Talk
      </a>,
    ],
  ],
  [
    'a wrapped item',
    [
      <div key="wrapped">
        <Navigation.Item href="/work">Work</Navigation.Item>
      </div>,
    ],
  ],
] as const satisfies readonly (readonly [string, readonly React.ReactNode[]])[];

/**
 * The part's props, under a `Navigation.Item Props` category. They aren't
 * Navigation's own props, so they're spread in like the native attribute groups.
 */
const PART_ARG_TYPES = {
  itemAs: createArgType({
    category: 'Navigation.Item Props',
    defaultValue: 'a',
    description:
      'What the item renders as: its own `<a>`, or a component such as the app’s router link. A component receives the finished props, including `ref`, `aria-current` and the label, and must render an `<a href>` that spreads every one of them. Declare it once at module level, never inline, or the link remounts on every render.',
    type: "'a' | React.ComponentType<NavigationItemAsProps>",
  }),
  itemChildren: createArgType({
    category: 'Navigation.Item Props',
    description: 'The label, which is also the accessible name. Required.',
    type: 'React.ReactNode',
  }),
  itemHref: createArgType({
    category: 'Navigation.Item Props',
    description:
      'The page the link goes to. Only a root-relative path, such as `/work`, can be current: it gets `aria-current="page"` when it is `currentPath`, and `"true"` when `currentPath` is a page under it. Required.',
    type: 'string',
  }),
  itemRef: createArgType({
    category: 'Navigation.Item Props',
    description: 'A ref to the rendered `<a>`.',
    type: 'React.Ref<HTMLAnchorElement>',
  }),
  itemHtmlAttributes: createArgType({
    category: 'Navigation.Item Props',
    description:
      'The native attributes merged onto the `<a>`. `aria-current` is derived from `currentPath`, so it can’t be set.',
    type: ITEM_HTML_ATTRIBUTES,
  }),
};

const meta = preview.meta({
  title: 'Components/Navigation',
  component: Navigation,
  // Each part gets its own tab in the props table.
  subcomponents: {
    'Navigation.Item': Navigation.Item,
  },
  args: {
    'aria-label': 'Primary',
    children: renderItems(),
    currentPath: CURRENT_PATH,
  },
  argTypes: {
    'aria-label': createArgType({
      control: 'text',
      description:
        'The landmark’s name, such as "Primary". Required unless `aria-labelledby` is set, and can’t be set with it.',
      type: 'string',
    }),
    'aria-labelledby': createArgType({
      control: 'text',
      description:
        'The id of an element whose text names the landmark. Required unless `aria-label` is set, and can’t be set with it.',
      type: 'string',
    }),
    children: createArgType({
      description:
        '`Navigation.Item` elements, each wrapped in an `<li>`. Anything else throws in development, and `null` and booleans are skipped. Required.',
      type: 'React.ReactNode',
    }),
    currentPath: createArgType({
      control: 'text',
      description:
        'The current URL’s path, such as `usePathname()`’s value. Each item derives `aria-current` from it. Required.',
      type: 'string',
    }),
    ref: createArgType({
      description: 'A ref to the rendered `<nav>`.',
      type: 'React.Ref<HTMLElement>',
    }),
    ...createAdditionalTableGroups({
      htmlAttributes: NAVIGATION_HTML_ATTRIBUTES,
    }),
    ...PART_ARG_TYPES,
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `The site's primary navigation: a named \`<nav>\` landmark holding a list of page links. It's a compound component: \`Navigation\` takes the current path once, and each \`Navigation.Item\` marks itself current from it, so the current page is never set by hand.

An item whose \`href\` is the current path gets \`aria-current="page"\`, and one whose \`href\` is a section the path is under, such as \`/work\` on \`/work/case-study\`, gets \`aria-current="true"\`. Only a root-relative \`href\` can be current, the query, hash and trailing slash are ignored, and \`/\` is never a section.

The list is a row, and its gap tightens below a 58rem viewport. Inside a popover, such as a Popover's content, it stacks into a column and its items fill the panel. There's no layout prop: it follows its place in CSS. Navigation has no menu button and no collapse logic, so the app decides when to show the Popover.

**Router links.** Pass your router's link wrapper to each item's \`as\`. It must render an \`<a href>\` that spreads every prop it's given, and be declared once at module level.

\`\`\`tsx
import { Navigation } from '@dy/react';

<Navigation aria-label="Primary" currentPath={usePathname()}>
  <Navigation.Item as={AppLink} href="/work">Work</Navigation.Item>
  <Navigation.Item as={AppLink} href="/speaking">Speaking</Navigation.Item>
  <Navigation.Item as={AppLink} href="/writing">Writing</Navigation.Item>
  <Navigation.Item as={AppLink} href="/about">About</Navigation.Item>
</Navigation>;
\`\`\``,
      },
    },
  },
});

/**
 * The navigation in its bare minimum use: a `<nav>` named Primary with four
 * page links, on the Work page, so Work is marked as the current page.
 */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation', { name: 'Primary' });

    await expect(
      within(nav).getByRole('link', { name: 'Work' }),
    ).toHaveAttribute('aria-current', 'page');
    await expect(
      within(nav).getByRole('link', { name: 'About' }),
    ).not.toHaveAttribute('aria-current');
  },
});

/**
 * The parts and their semantics: a `<nav>` landmark named by `aria-label`,
 * holding a `<ul role="list">` with each item in its own `<li>`. Each item is
 * a native link to its `href`, holding its label in one `<span>`, with no
 * role or tabindex of its own.
 */
export const Semantics = meta.story({
  tags: ['test-only'],
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', {
      name: 'Primary',
    });
    const list = within(nav).getByRole('list');
    const listItems = within(list).getAllByRole('listitem');

    await expect(nav.tagName).toBe('NAV');
    await expect(nav.children).toHaveLength(1);
    await expect(list.tagName).toBe('UL');
    await expect(list).toHaveAttribute('role', 'list');
    await expect(list.children).toHaveLength(LINKS.length);
    await expect(listItems).toHaveLength(LINKS.length);

    for (const [index, { href, label }] of LINKS.entries()) {
      const listItem = readElement({
        description: `list item ${String(index)}`,
        node: list.children[index],
      });
      const link = within(listItem).getByRole('link', { name: label });

      await expect(listItem.tagName).toBe('LI');
      await expect(listItem.children).toHaveLength(1);
      await expect(link.parentElement).toBe(listItem);
      await expect(link.tagName).toBe('A');
      await expect(link).toHaveAttribute('href', href);
      await expect(link).not.toHaveAttribute('role');
      await expect(link).not.toHaveAttribute('tabindex');
      await expect(readLabel(link)).toHaveTextContent(label);
    }
  },
});

/**
 * The landmark can be named by another element's text through
 * `aria-labelledby` instead of `aria-label`.
 */
export const LabelledBy = meta.story({
  render: () => (
    <>
      <h2 id="site-sections">Site sections</h2>
      <Navigation aria-labelledby="site-sections" currentPath={CURRENT_PATH}>
        {renderItems()}
      </Navigation>
    </>
  ),
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', {
      name: 'Site sections',
    });

    await expect(nav).toHaveAttribute('aria-labelledby', 'site-sections');
    await expect(nav).not.toHaveAttribute('aria-label');
    await expect(within(nav).getAllByRole('listitem')).toHaveLength(
      LINKS.length,
    );
  },
});

/**
 * Tab reaches every link in order and then leaves the navigation, with no
 * key handling of Navigation's own. Enter activates the focused link.
 */
export const Keyboard = meta.story({
  tags: ['test-only'],
  render: function Keyboard(args) {
    const [handleClick] = useState(() =>
      fn((event: React.MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        event.currentTarget.dataset.activated = 'true';
      }),
    );
    return (
      <>
        <Navigation {...args}>
          {renderItems({ onClick: handleClick })}
        </Navigation>
        <button type="button">After</button>
      </>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step('Tab reaches every link in order', async () => {
      for (const { label } of LINKS) {
        await userEvent.tab();
        const link = canvas.getByRole('link', { name: label });
        await expect(link).toHaveFocus();
        await expect(link.parentElement?.tagName).toBe('LI');
      }
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
    });

    await step('Enter activates the focused link', async () => {
      const about = canvas.getByRole('link', { name: 'About' });
      await userEvent.tab({ shift: true });
      await expect(about).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(about).toHaveAttribute('data-activated', 'true');
      await expect(
        canvas.getByRole('link', { name: 'Work' }),
      ).not.toHaveAttribute('data-activated');
    });
  },
});

/**
 * `aria-current` flows from `currentPath` to each item: `"page"` on an exact
 * match, `"true"` on a section the path is under, and none on `/workshop` for
 * `/work`, for `/` on any other page, or for an absolute, relative or
 * hash-only `href`. The query, hash and trailing slash are ignored.
 */
export const CurrentPage = meta.story({
  render: () => (
    <>
      {CURRENT_CASES.map(({ currentPath, href, name }) => (
        <Navigation key={name} aria-label={name} currentPath={currentPath}>
          <Navigation.Item href={href}>{name}</Navigation.Item>
        </Navigation>
      ))}
    </>
  ),
  play: async ({ canvasElement, step }) => {
    for (const { expected, name } of CURRENT_CASES) {
      await step(name, async () => {
        const nav = within(canvasElement).getByRole('navigation', { name });
        const link = within(nav).getByRole('link', { name });

        if (expected === null) {
          await expect(link).not.toHaveAttribute('aria-current');
        } else {
          await expect(link).toHaveAttribute('aria-current', expected);
        }
      });
    }
  },
});

/**
 * More than one item can be current: on `/work/studies/x`, `/work` and
 * `/work/studies` are both sections the page is under, so both are marked
 * and both show the current-page visuals, while `/about` isn't.
 */
export const SeveralCurrent = meta.story({
  tags: ['test-only'],
  args: { currentPath: '/work/studies/x' },
  render: (args) => (
    <Navigation {...args}>
      <Navigation.Item href="/work">Work</Navigation.Item>
      <Navigation.Item href="/work/studies">Studies</Navigation.Item>
      <Navigation.Item href="/about">About</Navigation.Item>
    </Navigation>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const work = canvas.getByRole('link', { name: 'Work' });
    const studies = canvas.getByRole('link', { name: 'Studies' });
    const about = canvas.getByRole('link', { name: 'About' });
    const currentFill = resolveColor({
      container: canvasElement,
      token: '--dy-color-surface-sunken',
    });

    await expect(work).toHaveAttribute('aria-current', 'true');
    await expect(studies).toHaveAttribute('aria-current', 'true');
    await expect(about).not.toHaveAttribute('aria-current');
    for (const link of [work, studies]) {
      await expect(
        readStyle({ cssProperty: 'background-color', element: link }),
      ).toBe(currentFill);
    }
    await expect(
      readStyle({ cssProperty: 'background-color', element: about }),
    ).toBe(TRANSPARENT);
  },
});

/**
 * In a viewport of 58rem or more, the list is a centered row with a
 * `--dy-space-xl` gap. Each item centers its label, carries a strong
 * transparent bar on its block end and a default border on its other sides,
 * and is rounded on every corner, except the current item's squared block-end
 * corners.
 */
export const Inline = meta.story({
  render: (args) => (
    <StoryFrame height={120} width={1024}>
      <Navigation {...args} />
    </StoryFrame>
  ),
  play: async ({ canvasElement }) => {
    const frameBody = await readFrameBody({ canvasElement, width: 1024 });
    const list = readList(frameBody);
    const work = within(frameBody).getByRole('link', { name: 'Work' });
    const about = within(frameBody).getByRole('link', { name: 'About' });
    const measure = (token: string) =>
      measureToken({ container: frameBody, token });

    await expect(
      readStyle({ cssProperty: 'flex-direction', element: list }),
    ).toBe('row');
    await expect(readStyle({ cssProperty: 'align-items', element: list })).toBe(
      'center',
    );
    await expect(readStyle({ cssProperty: 'flex-wrap', element: list })).toBe(
      'wrap',
    );
    await expect(readPixels({ cssProperty: 'column-gap', element: list })).toBe(
      measure('--dy-space-xl'),
    );
    await expect(readPixels({ cssProperty: 'row-gap', element: list })).toBe(
      measure('--dy-space-2xs'),
    );
    await expect(work.offsetTop).toBe(about.offsetTop);

    for (const link of [work, about]) {
      await expect(readStyle({ cssProperty: 'display', element: link })).toBe(
        'flex',
      );
      await expect(
        readStyle({ cssProperty: 'justify-content', element: link }),
      ).toBe('center');
      await expect(
        readStyle({ cssProperty: 'text-align', element: link }),
      ).toBe('center');
      await expect(
        readStyle({ cssProperty: 'text-decoration-line', element: link }),
      ).toBe('none');
      await expect(
        readPixels({ cssProperty: 'border-block-end-width', element: link }),
      ).toBe(measure('--dy-border-width-strong'));
      for (const side of ['block-start', 'inline-start', 'inline-end']) {
        await expect(
          readPixels({ cssProperty: `border-${side}-width`, element: link }),
        ).toBe(measure('--dy-border-width-default'));
        await expect(
          readStyle({ cssProperty: `border-${side}-style`, element: link }),
        ).toBe('solid');
      }
      for (const corner of ['start-start', 'start-end']) {
        await expect(
          readPixels({ cssProperty: `border-${corner}-radius`, element: link }),
        ).toBe(measure('--dy-border-radius-rounded'));
      }
    }
    await expect(
      readStyle({ cssProperty: 'border-block-end-color', element: about }),
    ).toBe(TRANSPARENT);
    for (const corner of ['end-start', 'end-end']) {
      await expect(
        readPixels({ cssProperty: `border-${corner}-radius`, element: about }),
      ).toBe(measure('--dy-border-radius-rounded'));
      await expect(
        readPixels({ cssProperty: `border-${corner}-radius`, element: work }),
      ).toBe(0);
    }
  },
});

/**
 * Below a 58rem viewport, the row's column gap tightens to `--dy-space-2xs`:
 * a 920px viewport is compact and a 936px one isn't, at the default 16px
 * root size.
 */
export const Compact = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <>
      <StoryFrame height={120} width={920}>
        <Navigation {...args} />
      </StoryFrame>
      <StoryFrame height={120} width={936}>
        <Navigation {...args} />
      </StoryFrame>
    </>
  ),
  play: async ({ canvasElement }) => {
    const compact = await readFrameBody({ canvasElement, width: 920 });
    const wide = await readFrameBody({ canvasElement, width: 936 });

    await expect(
      readPixels({ cssProperty: 'column-gap', element: readList(compact) }),
    ).toBe(measureToken({ container: compact, token: '--dy-space-2xs' }));
    await expect(
      readStyle({ cssProperty: 'flex-direction', element: readList(compact) }),
    ).toBe('row');
    await expect(
      readPixels({ cssProperty: 'column-gap', element: readList(wide) }),
    ).toBe(measureToken({ container: wide, token: '--dy-space-xl' }));
  },
});

/**
 * Inside a popover, such as a Popover's content, the list is a column with a
 * `--dy-space-2xs` gap whose items fill its inline size. Each item aligns its
 * label to the start, carries its bar on the inline start, and has square
 * inline-start and rounded inline-end corners, current or not.
 */
export const Stacked = meta.story({
  render: (args) => (
    <InPopover>
      <Navigation {...args} />
    </InPopover>
  ),
  play: async ({ canvasElement }) => {
    const panel = await waitForPanel(canvasElement);
    const list = readList(panel);
    const work = within(panel).getByRole('link', { name: 'Work' });
    const about = within(panel).getByRole('link', { name: 'About' });
    const measure = (token: string) =>
      measureToken({ container: panel, token });

    await expect(
      readStyle({ cssProperty: 'flex-direction', element: list }),
    ).toBe('column');
    await expect(readStyle({ cssProperty: 'align-items', element: list })).toBe(
      'stretch',
    );
    for (const gap of ['column-gap', 'row-gap']) {
      await expect(readPixels({ cssProperty: gap, element: list })).toBe(
        measure('--dy-space-2xs'),
      );
    }
    await expect(work.offsetTop).toBeLessThan(about.offsetTop);

    for (const link of [work, about]) {
      await expect(link.offsetWidth).toBe(list.clientWidth);
      await expect(
        readStyle({ cssProperty: 'justify-content', element: link }),
      ).toBe('flex-start');
      await expect(
        readStyle({ cssProperty: 'text-align', element: link }),
      ).toBe('start');
      await expect(
        readPixels({ cssProperty: 'border-inline-start-width', element: link }),
      ).toBe(measure('--dy-border-width-strong'));
      await expect(
        readPixels({ cssProperty: 'border-block-end-width', element: link }),
      ).toBe(measure('--dy-border-width-default'));
      for (const corner of ['start-start', 'end-start']) {
        await expect(
          readPixels({ cssProperty: `border-${corner}-radius`, element: link }),
        ).toBe(0);
      }
      for (const corner of ['start-end', 'end-end']) {
        await expect(
          readPixels({ cssProperty: `border-${corner}-radius`, element: link }),
        ).toBe(measure('--dy-border-radius-rounded'));
      }
    }
  },
});

/**
 * In a 320px viewport the inline row wraps onto more rows, with a
 * `--dy-space-2xs` row gap, so no link overflows.
 */
export const Wrapping = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <StoryFrame height={240} width={320}>
      <Navigation {...args} />
    </StoryFrame>
  ),
  play: async ({ canvasElement }) => {
    const frameBody = await readFrameBody({ canvasElement, width: 320 });
    const list = readList(frameBody);
    const links = within(frameBody).getAllByRole('link');
    const rows = new Set(links.map((link) => link.offsetTop));

    await expect(rows.size).toBeGreaterThan(1);
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    await expect(readPixels({ cssProperty: 'row-gap', element: list })).toBe(
      measureToken({ container: frameBody, token: '--dy-space-2xs' }),
    );
  },
});

/**
 * A long label wraps, breaking even a long word, so the item grows taller
 * instead of overflowing a 320px viewport, and no item is shorter than 44px.
 */
export const LongLabel = meta.story({
  tags: ['test-only'],
  render: () => (
    <StoryFrame height={320} width={320}>
      <Navigation aria-label="Primary" currentPath={CURRENT_PATH}>
        <Navigation.Item href="/work">
          Supercalifragilisticexpialidociousdesignsystemsarchitecture
        </Navigation.Item>
        <Navigation.Item href="/about">About</Navigation.Item>
      </Navigation>
    </StoryFrame>
  ),
  play: async ({ canvasElement }) => {
    const frameBody = await readFrameBody({ canvasElement, width: 320 });
    const list = readList(frameBody);
    const long = within(frameBody).getAllByRole('link')[0];
    const short = within(frameBody).getByRole('link', { name: 'About' });
    const item = readElement({ description: 'the long item', node: long });

    await expect(
      readStyle({ cssProperty: 'overflow-wrap', element: readLabel(item) }),
    ).toBe('anywhere');
    await expect(item.scrollWidth).toBeLessThanOrEqual(item.clientWidth);
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    await expect(item.offsetHeight).toBeGreaterThan(short.offsetHeight);
    await expect(short.offsetHeight).toBeGreaterThanOrEqual(
      measureToken({ container: frameBody, token: '--dy-size-component-m' }),
    );
  },
});

/** Each inline item's underline color: strong at rest, primary when current (D16). */
const UNDERLINE_COLORS = [
  ['about', '--dy-color-border-strong'],
  ['work', '--dy-color-border-primary'],
] as const;

/**
 * Inline, hover and active grow an underline under the label: its `::after`,
 * a `--dy-border-width-default` border in `--dy-color-border-strong`, or
 * `--dy-color-border-primary` on the current item, scaled to nothing at rest.
 * Stacked items draw no underline.
 */
export const HoverUnderline = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <>
      <Navigation {...args} />
      <InPopover>
        <Navigation aria-label="Menu" currentPath={CURRENT_PATH}>
          <Navigation.Item data-testid="stacked-about" href="/about">
            About
          </Navigation.Item>
        </Navigation>
      </InPopover>
    </>
  ),
  play: async ({ canvasElement, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    await waitForPanel(canvasElement);
    const canvas = within(canvasElement);
    const readUnderline = ({
      cssProperty,
      testId,
    }: {
      cssProperty: string;
      testId: string;
    }) =>
      getComputedStyle(
        readLabel(canvas.getByTestId(testId)),
        '::after',
      ).getPropertyValue(cssProperty);
    const width = measureToken({
      container: canvasElement,
      token: '--dy-border-width-default',
    });

    await commands.emulateMedia({ reducedMotion: 'reduce' });
    try {
      for (const [testId, token] of UNDERLINE_COLORS) {
        await step(`${testId}'s underline`, async () => {
          const selector = `[data-testid="${testId}"]`;
          await expect(
            readUnderline({ cssProperty: 'transform', testId }),
          ).toBe(COLLAPSED);
          await expect(
            Number.parseFloat(
              readUnderline({ cssProperty: 'border-block-end-width', testId }),
            ),
          ).toBe(width);
          await expect(
            readUnderline({ cssProperty: 'border-block-end-color', testId }),
          ).toBe(resolveColor({ container: canvasElement, token }));

          for (const state of ['hover', 'active']) {
            await commands.forcePseudoState(selector, [state]);
            await expect(
              readUnderline({ cssProperty: 'transform', testId }),
            ).toBe(EXPANDED);
          }
          await commands.forcePseudoState(selector, []);
        });
      }

      await step('A stacked item draws no underline', async () => {
        const selector = '[data-testid="stacked-about"]';
        await commands.forcePseudoState(selector, ['hover']);
        await expect(
          readUnderline({ cssProperty: 'transform', testId: 'stacked-about' }),
        ).toBe(COLLAPSED);
        await commands.forcePseudoState(selector, []);
      });
    } finally {
      await commands.emulateMedia({ reducedMotion: null });
    }
  },
});

/**
 * Color, background and border changes, and the underline's growth,
 * transition only when motion is welcome; with reduced motion they're instant.
 */
export const ReducedMotion = meta.story({
  tags: ['test-only'],
  play: async ({ canvasElement }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const link = within(canvasElement).getByRole('link', { name: 'About' });
    const label = readLabel(link);

    await commands.emulateMedia({ reducedMotion: 'no-preference' });
    try {
      await expect(
        readStyle({ cssProperty: 'transition-property', element: link }),
      ).toBe('background-color, border-color, color');
      await expect(
        getComputedStyle(label, '::after').getPropertyValue(
          'transition-property',
        ),
      ).toBe('transform');
    } finally {
      await commands.emulateMedia({ reducedMotion: 'reduce' });
    }
    try {
      await expect(
        readStyle({ cssProperty: 'transition-duration', element: link }),
      ).toBe('0s');
      await expect(
        getComputedStyle(label, '::after').getPropertyValue(
          'transition-duration',
        ),
      ).toBe('0s');
    } finally {
      await commands.emulateMedia({ reducedMotion: null });
    }
  },
});

/**
 * In forced-colors mode the browser repaints every border. A resting item's
 * bar matches its other borders, and the current item's bar is a different,
 * visible color, so only the current item shows a bar.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  play: async ({ canvasElement }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const canvas = within(canvasElement);
    const work = canvas.getByRole('link', { name: 'Work' });
    const about = canvas.getByRole('link', { name: 'About' });

    // Reduced motion, so no color is read mid-transition.
    await commands.emulateMedia({
      forcedColors: 'active',
      reducedMotion: 'reduce',
    });
    try {
      const restingBar = readStyle({
        cssProperty: 'border-block-end-color',
        element: about,
      });
      const currentBar = readStyle({
        cssProperty: 'border-block-end-color',
        element: work,
      });

      await expect(currentBar).not.toBe(restingBar);
      await expect(currentBar).not.toBe(TRANSPARENT);
      await expect(
        readStyle({ cssProperty: 'border-block-start-color', element: about }),
      ).toBe(restingBar);
    } finally {
      await commands.emulateMedia({ forcedColors: null, reducedMotion: null });
    }
  },
});

/**
 * With `as` set to a component, such as a router's link, that component is
 * the item's root: it gets the same classes, `href`, derived `aria-current`,
 * attributes, ref and label as the item's own `<a>`.
 */
export const AsComponent = meta.story({
  render: (args) => (
    <Navigation {...args}>
      <Navigation.Item href="/about">About</Navigation.Item>
      <Navigation.Item
        ref={(element) => {
          element?.setAttribute('data-ref-attached', 'true');
        }}
        as={StandInLink}
        href="/work"
        target="_self"
      >
        Work
      </Navigation.Item>
    </Navigation>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const native = canvas.getByRole('link', { name: 'About' });
    const rendered = canvas.getByRole('link', { name: 'Work' });

    await expect(rendered).toHaveAttribute('data-stand-in', 'true');
    await expect(rendered.tagName).toBe('A');
    await expect(rendered).not.toHaveAttribute('as');
    await expect(rendered.parentElement?.tagName).toBe('LI');
    await expect(rendered).toHaveAttribute('href', '/work');
    await expect(rendered).toHaveAttribute('aria-current', 'page');
    await expect(rendered).toHaveAttribute('target', '_self');
    await expect(rendered).toHaveAttribute('data-ref-attached', 'true');
    await expect(rendered.className).not.toBe('');
    await expect(rendered.className).toBe(native.className);
    await expect(readLabel(rendered).className).toBe(
      readLabel(native).className,
    );
    await expect(
      canvasElement.querySelectorAll('[data-stand-in]'),
    ).toHaveLength(1);
  },
});

/**
 * Native attributes merge onto the `<nav>` and each item's `<a>`, beside the
 * component's own classes and the derived `aria-current`, and their handlers
 * run. The `<nav>` doesn't accept `className`, `style`, `role` or
 * `dangerouslySetInnerHTML`, and must be named once, by `aria-label` or
 * `aria-labelledby`. An item doesn't accept `className`, `style`,
 * `aria-current` or `aria-disabled`.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <Navigation {...args} data-testid="nav" id="site-nav" title="Site">
      <Navigation.Item
        data-testid="item"
        href="/work"
        lang="en"
        onKeyDown={(event) => {
          event.currentTarget.dataset.lastKey = event.key;
        }}
      >
        Work
      </Navigation.Item>
    </Navigation>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation', { name: 'Primary' });
    const item = canvas.getByRole('link', { name: 'Work' });

    await expect(REJECTS_UNNAMED).toBe(true);
    await expect(REJECTS_BOTH_NAMES).toBe(true);
    await expect(REJECTS_NAV_ATTRIBUTES).toBe(true);
    await expect(REJECTS_ITEM_ATTRIBUTES).toBe(true);
    await expect(nav).toHaveAttribute('id', 'site-nav');
    await expect(nav).toHaveAttribute('title', 'Site');
    await expect(nav).toHaveAttribute('data-testid', 'nav');
    await expect(nav.className).not.toBe('');
    await expect(item).toHaveAttribute('data-testid', 'item');
    await expect(item).toHaveAttribute('lang', 'en');
    await expect(item).toHaveAttribute('aria-current', 'page');
    await expect(item.className).not.toBe('');

    item.focus();
    await userEvent.keyboard('a');
    await expect(item).toHaveAttribute('data-last-key', 'a');
  },
});

/**
 * A ref given to Navigation reaches its `<nav>`, and one given to an item
 * reaches its `<a>`.
 */
export const ForwardedRef = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <Navigation
      {...args}
      ref={(element) => {
        element?.setAttribute('data-nav-ref', 'true');
      }}
    >
      <Navigation.Item
        ref={(element) => {
          element?.setAttribute('data-item-ref', 'true');
        }}
        href="/work"
      >
        Work
      </Navigation.Item>
    </Navigation>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByRole('navigation', { name: 'Primary' }),
    ).toHaveAttribute('data-nav-ref', 'true');
    const item = canvas.getByRole('link', { name: 'Work' });
    await expect(item).toHaveAttribute('data-item-ref', 'true');
    // The ref reaches the finished root, not a bare element.
    await expect(item).toHaveAttribute('aria-current', 'page');
  },
});

/**
 * Navigation takes only `Navigation.Item` elements. Text, a number, a
 * Fragment, a plain link or a wrapped item throws in development, while
 * `null` and booleans are skipped. An item outside a Navigation throws an
 * error naming Navigation.
 */
export const ChildValidation = meta.story({
  tags: ['test-only'],
  play: async ({ step }) => {
    for (const [name, children] of INVALID_CHILDREN) {
      await step(`${name} throws`, async () => {
        await expect(() =>
          renderToString(
            <Navigation aria-label="Primary" currentPath={CURRENT_PATH}>
              {children}
            </Navigation>,
          ),
        ).toThrow('[@dy-react/navigation]');
      });
    }

    await step('null and booleans are skipped', async () => {
      const markup = renderToString(
        <Navigation aria-label="Primary" currentPath={CURRENT_PATH}>
          {null}
          {false}
          <Navigation.Item href="/work">Work</Navigation.Item>
          {true}
          {undefined}
        </Navigation>,
      );
      await expect(markup.match(/<li/g)).toHaveLength(1);
    });

    await step('An item outside a Navigation throws', async () => {
      await expect(() =>
        renderToString(<Navigation.Item href="/work">Work</Navigation.Item>),
      ).toThrow('Navigation');
    });
  },
});

/**
 * Every variant of Navigation's facts, compared with the rendered styles: the
 * inline row in a 1024px viewport, the compact row in an 800px one, and the
 * stacked column in an open Popover. It proves which tokens render where.
 * Layout and behavior rest on the other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: () => {
    const renderVariant = (layout: string) => (
      <Navigation
        aria-label={`Navigation ${layout}`}
        currentPath="/"
        data-conformance={layout}
      >
        {renderItems()}
      </Navigation>
    );
    return (
      <>
        <StoryFrame height={120} width={1024}>
          {renderVariant('inline')}
        </StoryFrame>
        <StoryFrame height={120} width={800}>
          {renderVariant('compact')}
        </StoryFrame>
        <InPopover>{renderVariant('stacked')}</InPopover>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const layouts = getConformanceVariants(CONFORMANCE_CASES).map(
      ({ layout }) => layout,
    );
    await expect([...layouts].sort()).toEqual(['compact', 'inline', 'stacked']);
    await waitForPanel(canvasElement);

    // One at a time: each check sets the page's motion preference and the
    // forced states for its run.
    const failures: string[] = [];
    for (const { container, layout } of [
      { container: canvasElement, layout: 'stacked' },
      {
        container: await readFrameBody({ canvasElement, width: 1024 }),
        layout: 'inline',
      },
      {
        container: await readFrameBody({ canvasElement, width: 800 }),
        layout: 'compact',
      },
    ]) {
      const layoutFailures = await checkConformance({
        canvasElement: container,
        cases: pickLayouts({ cases: CONFORMANCE_CASES, layouts: [layout] }),
      });
      failures.push(...(layoutFailures ?? []));
    }

    await expect(failures).toEqual([]);
  },
});

/**
 * Every variant of `Navigation.Item`'s facts, each forced into its state,
 * compared with the rendered styles: inline items in a Navigation, and
 * stacked items in a Navigation inside an open Popover. A current variant
 * links to the current page.
 */
export const ItemConformance = meta.story({
  tags: ['test-only'],
  render: () => {
    const variants = getConformanceVariants(ITEM_CONFORMANCE_CASES);
    const renderVariants = (layout: (typeof ITEM_LAYOUTS)[number]) =>
      variants
        .filter(
          (axes) =>
            getConformanceAxis({
              axes,
              name: 'layout',
              options: ITEM_LAYOUTS,
            }) === layout,
        )
        .map((axes, index) => {
          const key = getConformanceKey(axes);
          const isCurrent =
            getConformanceAxis({
              axes,
              name: 'current',
              options: CURRENT_STATES,
            }) === 'true';
          return (
            <Navigation.Item
              key={key}
              data-conformance={key}
              href={isCurrent ? CURRENT_PATH : `/page-${String(index)}`}
            >
              {key}
            </Navigation.Item>
          );
        });
    return (
      <>
        <Navigation aria-label="Inline items" currentPath={CURRENT_PATH}>
          {renderVariants('inline')}
        </Navigation>
        <InPopover>
          <Navigation aria-label="Stacked items" currentPath={CURRENT_PATH}>
            {renderVariants('stacked')}
          </Navigation>
        </InPopover>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    await waitForPanel(canvasElement);
    const failures = await checkConformance({
      canvasElement,
      cases: ITEM_CONFORMANCE_CASES,
    });

    await expect(failures ?? []).toEqual([]);
  },
});
