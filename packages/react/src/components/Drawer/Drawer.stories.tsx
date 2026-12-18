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
  readElement,
  readStyle,
  withControlledArg,
} from '@package-internal/utils/storybook';
import type { ConformanceFacts } from '@package-internal/utils/storybook';
import facts from '@package-specs/drawer/drawer.facts.json';
import { createRef, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Drawer } from './Drawer';
import { DRAWER_MODES } from './Drawer.types';
import type { DrawerMode, DrawerProps } from './Drawer.types';
import { useDrawer } from './useDrawer';
import type { UseDrawerReturn } from './useDrawer';

const DRAWER_PLACEMENTS = [
  'left',
  'right',
] as const satisfies readonly NonNullable<DrawerProps['placement']>[];

/** The edge strip and the size unit: `--dy-size-component-m` at the default root size (D10). */
const EDGE_STRIP = 44;
const MIN_INLINE_SIZE = 6 * EDGE_STRIP;
const MAX_INLINE_SIZE = 9 * EDGE_STRIP;

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

/** Each mode's root role: a modal `dialog`, or the `complementary` landmark of an `<aside>` (D1). */
const MODE_ROLES = [
  ['temporary', 'dialog'],
  ['persistent', 'complementary'],
] as const satisfies readonly (readonly [DrawerMode, string])[];

const CONTENT = (
  <ul>
    <li>
      <a href="#about">About</a>
    </li>
    <li>
      <a href="#speaking">Speaking</a>
    </li>
    <li>
      <a href="#writing">Writing</a>
    </li>
  </ul>
);

// A glyph layer's fill is the SVG `fill` property, which Figma's `none` leaves at `none`.
const GLYPH_NONE = { fill: 'none' };

/** The close button's layers, the same for both placements: only its position in the row moves (D2). */
const closeButtonLayers = ({
  path,
  placement,
}: {
  path: string;
  placement: (typeof DRAWER_PLACEMENTS)[number];
}) => ({
  [path]: {
    axes: { placement },
    fields: {
      fill: CONFORMANCE_BOX_FIELDS.fill,
      height: 'block-size',
      radius: CONFORMANCE_BOX_FIELDS.radius,
      width: 'inline-size',
    },
    // alignCounter, alignPrimary, layoutMode, itemSpacing and padding*: IconButton's
    // own layout, which Drawer doesn't set (Anatomy, D14).
    ignored: [
      'alignCounter',
      'alignPrimary',
      'itemSpacing',
      'layoutMode',
      'paddingBottom',
      'paddingLeft',
      'paddingRight',
      'paddingTop',
    ],
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    part: ':scope > :first-child > button',
  },
  [`${path}/0:icon`]: {
    axes: { placement },
    fields: {
      fill: CONFORMANCE_BOX_FIELDS.fill,
      height: 'block-size',
      width: 'inline-size',
    },
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    part: ':scope > :first-child > button > span',
  },
  [`${path}/0:icon/0:Glyph`]: {
    axes: { placement },
    fields: { fill: 'fill' },
    // height and width: SVG geometry inside the Icon (D14).
    ignored: ['height', 'width'],
    none: GLYPH_NONE,
    part: ':scope > :first-child > button > span > svg',
  },
  [`${path}/0:icon/0:Glyph/0:Vector`]: {
    axes: { placement },
    // stroke: the button's color, which the glyph draws with currentColor.
    fields: { fill: 'fill', stroke: 'stroke' },
    // height and width: path data in the Icon's viewBox (D14).
    ignored: ['height', 'width'],
    none: GLYPH_NONE,
    part: ':scope > :first-child > button > span > svg > :first-child',
  },
});

/** The title's layer, the same for both placements (D2, D17, D31). */
const titleLayer = ({
  path,
  placement,
}: {
  path: string;
  placement: (typeof DRAWER_PLACEMENTS)[number];
}) => ({
  [path]: {
    axes: { placement },
    fields: CONFORMANCE_TEXT_FIELDS,
    // lineHeight, letterSpacing and textStyle: Heading's display/xs, which has
    // no CSS equivalent, so its bound tokens stand for it (D14, D17).
    ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
    part: ':scope > :first-child > div > h2',
  },
});

/**
 * The facts, with every property's default read as `undefined` when it has
 * none: the `Content` slot is the only one, and it isn't a variant axis.
 */
const CONFORMANCE_FACTS = {
  ...facts.payload,
  properties: Object.fromEntries(
    Object.entries(facts.payload.properties).map(([name, property]) => [
      name,
      {
        defaultValue:
          'defaultValue' in property ? property.defaultValue : undefined,
      },
    ]),
  ),
} satisfies ConformanceFacts;

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: CONFORMANCE_FACTS,
  layers: {
    root: {
      fields: {
        ...CONFORMANCE_BOX_FIELDS,
        itemSpacing: 'row-gap',
      },
      // alignCounter, alignPrimary and layoutMode: Anatomy's flex column. The
      // root sets no cross-axis alignment of its own, so the header and content
      // stretch by default, and the header centers its own items (D2).
      // height and width: Figma's specimen frame; the size comes from D10 (D14).
      // paddingTop: the block-start strip is the header row's, checked by the
      // Layout story (D35).
      // stroke and strokeWidth: Figma's stroke has no width, so the drawer keeps
      // a transparent border instead, checked by the Layout story (D12).
      ignored: [
        'alignCounter',
        'alignPrimary',
        'height',
        'layoutMode',
        'paddingTop',
        'stroke',
        'strokeWidth',
        'width',
      ],
      none: { ...CONFORMANCE_BOX_NONE, radius: '0px' },
      part: 'root',
    },
    'root/0:Header': {
      fields: { itemSpacing: 'column-gap' },
      // alignCounter, alignPrimary, layoutMode and the right, bottom and left
      // padding: Anatomy, checked by the Layout story.
      // fill: the header row fills with the drawer's surface, so sticky content
      // scrolls beneath it (D32).
      // paddingTop: Figma puts the block-start strip on the root, and the header
      // carries it here, checked by the Layout story (D35).
      ignored: [
        'alignCounter',
        'alignPrimary',
        'fill',
        'layoutMode',
        'paddingBottom',
        'paddingLeft',
        'paddingRight',
        'paddingTop',
      ],
      part: ':scope > :first-child',
    },
    ...titleLayer({ path: 'root/0:Header/0:Title', placement: 'right' }),
    ...titleLayer({ path: 'root/0:Header/1:Title', placement: 'left' }),
    ...closeButtonLayers({
      path: 'root/0:Header/1:IconButton',
      placement: 'right',
    }),
    ...closeButtonLayers({
      path: 'root/0:Header/0:IconButton',
      placement: 'left',
    }),
    'root/1:Content': {
      fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
      // layoutMode: the content is vertical, as Figma's Content slot is (Anatomy
      // 5), a flex column the Layout story asserts. alignCounter, alignPrimary
      // and itemSpacing: the content sets no gap or cross-axis alignment of its
      // own (D15). Its padding is checked by the Layout story.
      ignored: [
        'alignCounter',
        'alignPrimary',
        'itemSpacing',
        'layoutMode',
        'paddingBottom',
        'paddingLeft',
        'paddingRight',
        'paddingTop',
      ],
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: ':scope > :nth-child(2)',
    },
  },
});

/** Drawer portals out of the story's canvas, so stories query the whole document. */
const page = () => within(document.body);

const readRoot = (root: Element | null | undefined) =>
  readElement({ description: 'the drawer', node: root });

/** The parts of a rendered drawer, in Anatomy order. */
function readParts(root: HTMLElement) {
  const header = readRoot(root.firstElementChild);
  const content = readRoot(header.nextElementSibling);
  const closeButton = within(header).getByRole('button', { name: 'Close' });
  return { closeButton, content, header };
}

const conformanceTargetRef = createRef<HTMLDivElement>();
const narrowFrameRef = createRef<HTMLElement>();
const wideFrameRef = createRef<HTMLElement>();
const spacingFrameRef = createRef<HTMLElement>();

/** A frame's own document, which loads once, so the drawer never portals into a replaced one. */
const FRAME_DOCUMENT = '<!DOCTYPE html><html><head></head><body></body></html>';

const EDGE_FRAMES = [
  { targetRef: narrowFrameRef, width: 320 },
  { targetRef: wideFrameRef, width: 1280 },
];

/** Enough lines to make the content taller than the 480px frame. */
const LONG_CONTENT_LINES = Array.from(
  { length: 40 },
  (_, index) => `Line ${String(index + 1)}`,
);

/** WCAG 1.4.12's text-spacing overrides. */
const TEXT_SPACING_CSS =
  '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }';

/**
 * Copies the page's styles and theme into a same-origin frame and points a ref
 * at its body, so a drawer portaled there takes the frame's viewport.
 */
function attachFrame({
  css,
  frame,
  targetRef,
}: {
  css?: string;
  frame: HTMLIFrameElement;
  targetRef: React.RefObject<HTMLElement | null>;
}) {
  const frameDocument = frame.contentDocument;
  if (!frameDocument || targetRef.current === frameDocument.body) {
    return;
  }
  for (const attribute of document.documentElement.attributes) {
    frameDocument.documentElement.setAttribute(attribute.name, attribute.value);
  }
  for (const sheet of document.querySelectorAll(
    'style, link[rel="stylesheet"]',
  )) {
    frameDocument.head.append(sheet.cloneNode(true));
  }
  if (css) {
    const extra = frameDocument.createElement('style');
    extra.textContent = css;
    frameDocument.head.append(extra);
  }
  targetRef.current = frameDocument.body;
}

/** The drawer inside a frame, once the frame's styles apply. */
async function readFramedDrawer(
  targetRef: React.RefObject<HTMLElement | null>,
) {
  let root: HTMLElement | null = null;
  await waitFor(async () => {
    root = readRoot(targetRef.current?.querySelector('dialog'));
    await expect(readStyle({ cssProperty: 'position', element: root })).toBe(
      'fixed',
    );
  });
  return readRoot(root);
}

interface UnnamedProps {
  children: React.ReactNode;
}

interface BothStatesProps {
  'aria-label': string;
  children: React.ReactNode;
  defaultIsOpen: boolean;
  isOpen: boolean;
}

interface StoreAndStateProps {
  'aria-label': string;
  children: React.ReactNode;
  onIsOpenChange: (isOpen: boolean) => void;
  store: UseDrawerReturn;
}

// These only compile while `DrawerProps` rejects a drawer with no name, one
// that is controlled and uncontrolled at once, and a store beside its own
// state (TS-08, RX-07, RX-09, D6, D16).
const REJECTS_UNNAMED: UnnamedProps extends DrawerProps ? false : true = true;
const REJECTS_BOTH_STATES: BothStatesProps extends DrawerProps ? false : true =
  true;
const REJECTS_STORE_AND_STATE: StoreAndStateProps extends DrawerProps
  ? false
  : true = true;
const REJECTS_CLASS_NAME: 'className' extends keyof DrawerProps ? false : true =
  true;

const meta = preview.meta({
  title: 'Components/Drawer',
  component: Drawer,
  args: {
    children: CONTENT,
    defaultIsOpen: true,
    onIsOpenChange: fn(),
    title: 'Menu',
  },
  argTypes: {
    'aria-label': createArgType({
      control: 'text',
      description:
        'The accessible name. Required without a `title`, and the fallback name when `title` is empty or only whitespace.',
      type: 'string',
    }),
    children: createArgType({
      description:
        "The drawer's content, such as a Navigation, under the header row. Required.",
      type: 'React.ReactNode',
    }),
    defaultIsOpen: createArgType({
      control: 'boolean',
      defaultValue: 'false',
      description:
        'Whether the drawer starts open, uncontrolled. Can’t be set with `isOpen` or `store`.',
      type: 'boolean',
    }),
    htmlTitle: createArgType({
      control: 'text',
      description:
        'The native `title` attribute on the root, a tooltip only. It never names the drawer.',
      type: 'string',
    }),
    isOpen: createArgType({
      control: 'boolean',
      description:
        'Whether the drawer is open, controlled. Can’t be set with `defaultIsOpen` or `store`.',
      type: 'boolean',
    }),
    mode: createArgType({
      defaultValue: 'temporary',
      description:
        '`temporary` is a modal dialog over a backdrop. `persistent` overlays an interactive page.',
      options: DRAWER_MODES,
      type: 'DrawerMode',
    }),
    onIsOpenChange: createArgType({
      description:
        'Called with `false` when the close button, Escape or, in `temporary`, a backdrop click asks to close it. Fires controlled and uncontrolled. With a `store`, pass it to `useDrawer` instead.',
      type: '(isOpen: boolean) => void',
    }),
    placement: createArgType({
      defaultValue: 'right',
      description:
        "The viewport edge it's pinned to: `left` is the inline start and `right` the inline end, so they flip in a right-to-left page.",
      options: DRAWER_PLACEMENTS,
      type: 'Placement',
    }),
    ref: createArgType({
      description: 'A ref to the rendered root, the `<dialog>` or `<aside>`.',
      type: 'React.Ref<HTMLElement>',
    }),
    renderInRef: createArgType({
      defaultValue: 'document.body',
      description:
        'The portal target. Falls back to `document.body`, with a warning, when its `current` is `null`.',
      type: 'React.RefObject<HTMLElement | null>',
    }),
    store: createArgType({
      description:
        'A store from `useDrawer`, which takes precedence over local state, so a trigger elsewhere can control the drawer.',
      type: 'UseDrawerReturn',
    }),
    title: createArgType({
      control: 'text',
      description:
        'The visible heading, a fixed `h2`, which names the drawer. Empty or whitespace-only counts as no title.',
      type: 'string',
    }),
    ...createAdditionalTableGroups({
      htmlAttributes:
        "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLElement>, 'aria-label' | 'aria-labelledby' | 'aria-modal' | 'children' | 'hidden' | 'popover' | 'role' | 'tabIndex' | 'title'>",
    }),
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `A panel pinned to the left or right edge of the viewport, holding content such as a Navigation. It always shows a close button on the viewport edge, and an optional title beside it.

\`mode\` sets how it relates to the page. \`temporary\`, the default, is a native modal \`<dialog>\` over a backdrop: the page is inert and doesn't scroll, focus moves to the close button, and the close button, Escape or a click on the backdrop closes it. \`persistent\` is an \`<aside>\` in the top layer that leaves the page interactive. Only the close button, or Escape while focus is inside it, closes it, and opening it moves focus to the close button.

A \`persistent\` drawer overlays the page and takes no layout space, so the app must reserve inline space beside it, so it never covers focusable content.

The title is always an \`h2\`, because a drawer is its own region, like a dialog. It names the drawer. Without a \`title\`, pass an \`aria-label\`, and pass one too when a dynamic title can be empty. Open state is controlled with \`isOpen\`, uncontrolled with \`defaultIsOpen\`, or held in a store from \`useDrawer\`, so a trigger elsewhere can open it.

\`\`\`tsx
import { Drawer, useDrawer } from '@dy/react';

const drawer = useDrawer();

<button type="button" onClick={drawer.open}>Menu</button>
<Drawer store={drawer} title="Menu">
  <Navigation />
</Drawer>;
\`\`\``,
      },
      // Each story renders in its own frame, so a modal drawer can't make the
      // Documentation page inert.
      story: { iframeHeight: '480px', inline: false },
    },
  },
});

/**
 * The drawer in its bare minimum use, opened with `defaultIsOpen`: a
 * `temporary` modal `<dialog>` on the `right`, portaled into `document.body`,
 * named by its `h2` title. Focus moves to the close button, named `Close`.
 */
export const Default = meta.story({
  // Setting `isOpen` makes it controlled, and a click still updates it.
  decorators: [
    withControlledArg({
      callbackName: 'onIsOpenChange',
      defaultName: 'defaultIsOpen',
      propName: 'isOpen',
    }),
  ],
  play: async ({ args }) => {
    const dialog = await page().findByRole('dialog', { name: 'Menu' });
    const { closeButton, content } = readParts(dialog);

    await expect(dialog.tagName).toBe('DIALOG');
    await expect(dialog).toHaveAttribute('open');
    await expect(dialog.matches(':modal')).toBe(true);
    await expect(dialog.parentElement).toBe(document.body);
    await expect(
      within(dialog).getByRole('heading', { level: 2, name: 'Menu' }),
    ).toBeVisible();
    await expect(closeButton).toHaveAccessibleName('Close');
    await waitFor(() => expect(closeButton).toHaveFocus());
    await expect(
      within(content).getByRole('link', { name: 'About' }),
    ).toBeVisible();
    await expect(args.onIsOpenChange).not.toHaveBeenCalled();
  },
});

/**
 * Without a `title`, the `aria-label` names the drawer and no heading renders.
 * The lone close button sits on the viewport edge: the end of the row for
 * `right`. A drawer with no name fails type-checking.
 */
export const AriaLabel = meta.story({
  render: (args) => (
    <Drawer aria-label="Site menu" defaultIsOpen>
      {args.children}
    </Drawer>
  ),
  play: async () => {
    const dialog = await page().findByRole('dialog', { name: 'Site menu' });
    const { header } = readParts(dialog);

    await expect(REJECTS_UNNAMED).toBe(true);
    await expect(dialog).toHaveAttribute('aria-label', 'Site menu');
    await expect(dialog).not.toHaveAttribute('aria-labelledby');
    await expect(within(dialog).queryByRole('heading')).toBeNull();
    await expect(header.children).toHaveLength(1);
    await expect(
      readStyle({ cssProperty: 'justify-content', element: header }),
    ).toBe('flex-end');
  },
});

/**
 * A non-empty `title` names the drawer through `aria-labelledby` even with an
 * `aria-label`, and an empty or whitespace-only `title` renders no heading and
 * falls back to the `aria-label`.
 */
export const TitleFallback = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <>
      <Drawer
        aria-label="Fallback"
        defaultIsOpen
        mode="persistent"
        title="Menu"
      >
        {args.children}
      </Drawer>
      <Drawer
        aria-label="Site menu"
        defaultIsOpen
        mode="persistent"
        placement="left"
        title="   "
      >
        {args.children}
      </Drawer>
    </>
  ),
  play: async () => {
    const titled = await page().findByRole('complementary', { name: 'Menu' });
    const heading = within(titled).getByRole('heading', { name: 'Menu' });
    const untitled = await page().findByRole('complementary', {
      name: 'Site menu',
    });

    await expect(titled).toHaveAttribute('aria-labelledby', heading.id);
    await expect(within(untitled).queryByRole('heading')).toBeNull();
    await expect(untitled).not.toHaveAttribute('aria-labelledby');
  },
});

/**
 * `right` pins the drawer to the inline end with the close button last in the
 * row, and `left` to the inline start with it first, so it always sits on the
 * viewport edge and the DOM order matches the visual order. Only the two
 * corners away from that edge are rounded.
 */
export const Placements = meta.story({
  render: (args) => (
    <>
      {DRAWER_PLACEMENTS.map((placement) => (
        <Drawer
          key={placement}
          defaultIsOpen
          mode="persistent"
          placement={placement}
          title={placement}
        >
          {args.children}
        </Drawer>
      ))}
    </>
  ),
  play: async ({ step }) => {
    const readRadius = ({
      corner,
      element,
    }: {
      corner: string;
      element: HTMLElement;
    }) => readStyle({ cssProperty: `border-${corner}-radius`, element });

    await step('right sits on the inline end', async () => {
      const right = await page().findByRole('complementary', { name: 'right' });
      const { closeButton, header } = readParts(right);

      await expect(right.getBoundingClientRect().right).toBe(
        document.documentElement.clientWidth,
      );
      await expect(header.lastElementChild).toBe(closeButton);
      await expect(
        readRadius({ corner: 'start-start', element: right }),
      ).not.toBe('0px');
      await expect(
        readRadius({ corner: 'end-start', element: right }),
      ).not.toBe('0px');
      await expect(readRadius({ corner: 'start-end', element: right })).toBe(
        '0px',
      );
      await expect(readRadius({ corner: 'end-end', element: right })).toBe(
        '0px',
      );
    });

    await step('left sits on the inline start', async () => {
      const left = await page().findByRole('complementary', { name: 'left' });
      const { closeButton, header } = readParts(left);

      await expect(left.getBoundingClientRect().left).toBe(0);
      await expect(header.firstElementChild).toBe(closeButton);
      await expect(readRadius({ corner: 'start-end', element: left })).not.toBe(
        '0px',
      );
      await expect(readRadius({ corner: 'end-end', element: left })).not.toBe(
        '0px',
      );
      await expect(readRadius({ corner: 'start-start', element: left })).toBe(
        '0px',
      );
      await expect(readRadius({ corner: 'end-start', element: left })).toBe(
        '0px',
      );
    });

    await step('a lone close button sits on the left edge', async () => {
      const left = await page().findByRole('complementary', { name: 'left' });
      const { header } = readParts(left);

      await expect(
        readStyle({ cssProperty: 'justify-content', element: header }),
      ).toBe('flex-start');
    });
  },
});

/**
 * In a right-to-left page, `left` is the inline start, so it renders on the
 * right, with the close button and the rounded corners following it.
 */
export const RightToLeft = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <Drawer defaultIsOpen dir="rtl" placement="left" title="القائمة">
      {args.children}
    </Drawer>
  ),
  play: async () => {
    const dialog = await page().findByRole('dialog', { name: 'القائمة' });
    const { closeButton } = readParts(dialog);
    const dialogRect = dialog.getBoundingClientRect();

    await expect(dialogRect.right).toBe(document.documentElement.clientWidth);
    await expect(closeButton.getBoundingClientRect().right).toBeGreaterThan(
      dialogRect.left + dialogRect.width / 2,
    );
  },
});

/**
 * A `temporary` drawer is a native modal: the page is inert and can't take
 * focus. Escape, the close button and a click on the backdrop strip each call
 * `onIsOpenChange(false)` once, and a click on the drawer's own padding
 * doesn't. Focus returns to the trigger when it closes.
 */
export const Dismissal = meta.story({
  tags: ['test-only'],
  render: function Render(args) {
    const [isOpen, setIsOpen] = useState(false);
    const handleIsOpenChange = (nextIsOpen: boolean) => {
      args.onIsOpenChange(nextIsOpen);
      setIsOpen(nextIsOpen);
    };
    return (
      <>
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
          }}
        >
          Open menu
        </button>
        <Drawer
          isOpen={isOpen}
          title="Menu"
          onIsOpenChange={handleIsOpenChange}
        >
          {args.children}
        </Drawer>
      </>
    );
  },
  play: async ({ args, canvas, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Open menu' });
    const open = async () => {
      await userEvent.click(trigger);
      const dialog = await page().findByRole('dialog', { name: 'Menu' });
      await waitFor(() => expect(readParts(dialog).closeButton).toHaveFocus());
      return dialog;
    };
    const expectClosed = async () => {
      await waitFor(() =>
        expect(page().queryByRole('dialog', { name: 'Menu' })).toBeNull(),
      );
      await waitFor(() => expect(trigger).toHaveFocus());
    };

    await step('The page is inert while it is open', async () => {
      const dialog = await open();
      trigger.focus();

      await expect(dialog.matches(':modal')).toBe(true);
      await expect(trigger).not.toHaveFocus();
    });

    await step('Escape closes it', async () => {
      await userEvent.keyboard('{Escape}');
      await expectClosed();
      await expect(args.onIsOpenChange).toHaveBeenCalledTimes(1);
      await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
    });

    await step('The close button closes it once', async () => {
      const dialog = await open();
      await userEvent.click(readParts(dialog).closeButton);
      await expectClosed();
      await expect(args.onIsOpenChange).toHaveBeenCalledTimes(2);
      await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
    });

    await step(
      'Its padding keeps it open; the backdrop closes it',
      async () => {
        const dialog = await open();
        const dialogRect = dialog.getBoundingClientRect();

        await userEvent.pointer({
          coords: {
            clientX: dialogRect.right - 2,
            clientY: dialogRect.bottom - 2,
          },
          keys: '[MouseLeft]',
          target: dialog,
        });
        await expect(args.onIsOpenChange).toHaveBeenCalledTimes(2);
        await expect(dialog).toHaveAttribute('open');

        await userEvent.pointer({
          coords: { clientX: EDGE_STRIP / 2, clientY: dialogRect.top + 10 },
          keys: '[MouseLeft]',
          target: dialog,
        });
        await expectClosed();
        await expect(args.onIsOpenChange).toHaveBeenCalledTimes(3);
        await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
      },
    );
  },
});

/**
 * The DOM follows `isOpen` alone. A controlled drawer whose callback changes
 * nothing stays open after Escape and after the browser's own `close`, and
 * the close button still calls the callback exactly once.
 */
export const Controlled = meta.story({
  render: (args) => (
    <Drawer isOpen title="Menu" onIsOpenChange={args.onIsOpenChange}>
      {args.children}
    </Drawer>
  ),
  play: async ({ args, step }) => {
    const dialog = readRoot(
      await page().findByRole('dialog', { name: 'Menu' }),
    );
    if (!(dialog instanceof HTMLDialogElement)) {
      throw new Error('Expected a <dialog>.');
    }

    await step('Escape asks, and it stays open', async () => {
      await waitFor(() => expect(readParts(dialog).closeButton).toHaveFocus());
      await userEvent.keyboard('{Escape}');
      await expect(args.onIsOpenChange).toHaveBeenCalledTimes(1);
      await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
      await expect(dialog).toHaveAttribute('open');
    });

    await step('A native close asks, and it reopens', async () => {
      dialog.close();
      await waitFor(() => expect(dialog).toHaveAttribute('open'));
      await expect(dialog.matches(':modal')).toBe(true);
      await expect(args.onIsOpenChange).toHaveBeenCalledTimes(2);
      await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
    });

    await step('The close button asks once', async () => {
      await userEvent.click(readParts(dialog).closeButton);
      await expect(args.onIsOpenChange).toHaveBeenCalledTimes(3);
      await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
      await expect(dialog).toHaveAttribute('open');
    });
  },
});

/**
 * A store from `useDrawer` takes precedence over local state, so a trigger
 * elsewhere on the page opens the drawer and the close button closes it.
 */
export const Store = meta.story({
  render: function Render(args) {
    const drawer = useDrawer({ onIsOpenChange: args.onIsOpenChange });
    return (
      <>
        <button type="button" onClick={drawer.open}>
          Open menu
        </button>
        <Drawer store={drawer} title="Menu">
          {args.children}
        </Drawer>
      </>
    );
  },
  play: async ({ args, canvas }) => {
    await expect(REJECTS_STORE_AND_STATE).toBe(true);
    await expect(REJECTS_BOTH_STATES).toBe(true);
    await expect(page().queryByRole('dialog')).toBeNull();

    await userEvent.click(canvas.getByRole('button', { name: 'Open menu' }));
    const dialog = await page().findByRole('dialog', { name: 'Menu' });
    await expect(args.onIsOpenChange).toHaveBeenCalledTimes(1);
    await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(true);

    await userEvent.click(readParts(dialog).closeButton);
    await waitFor(() =>
      expect(page().queryByRole('dialog', { name: 'Menu' })).toBeNull(),
    );
    await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
  },
});

/**
 * A `persistent` drawer is an `<aside popover="manual">` in the top layer over
 * an interactive page, which reserves inline space so the drawer never covers
 * its focusable content. Opening it focuses the close button, and Shift+Tab
 * leaves it: there's no trap. Clicking the page and pressing Escape on the
 * page leave it open, and Escape from inside closes it and returns focus.
 */
export const Persistent = meta.story({
  render: function Render(args) {
    const [isOpen, setIsOpen] = useState(false);
    const [clicks, setClicks] = useState(0);
    const handleIsOpenChange = (nextIsOpen: boolean) => {
      args.onIsOpenChange(nextIsOpen);
      setIsOpen(nextIsOpen);
    };
    return (
      <div style={{ paddingInlineEnd: `${String(MAX_INLINE_SIZE)}px` }}>
        <button
          type="button"
          onClick={() => {
            setIsOpen(!isOpen);
          }}
        >
          Toggle menu
        </button>
        <button
          type="button"
          onClick={() => {
            setClicks(clicks + 1);
          }}
        >
          {`Page action ${String(clicks)}`}
        </button>
        <Drawer
          isOpen={isOpen}
          mode="persistent"
          title="Menu"
          onIsOpenChange={handleIsOpenChange}
        >
          {args.children}
        </Drawer>
      </div>
    );
  },
  play: async ({ args, canvas, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Toggle menu' });
    await userEvent.click(trigger);
    const aside = await page().findByRole('complementary', { name: 'Menu' });

    await step('Opening it focuses the close button', async () => {
      await expect(aside.tagName).toBe('ASIDE');
      await expect(aside).toHaveAttribute('popover', 'manual');
      await expect(aside).not.toHaveAttribute('aria-modal');
      await expect(aside.matches(':popover-open')).toBe(true);
      await waitFor(() => expect(readParts(aside).closeButton).toHaveFocus());
    });

    await step('Shift+Tab leaves it', async () => {
      await userEvent.tab({ shift: true });
      await expect(aside.contains(document.activeElement)).toBe(false);
    });

    await step('The page stays interactive and the drawer open', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Page action 0' }),
      );
      await expect(
        canvas.getByRole('button', { name: 'Page action 1' }),
      ).toHaveFocus();
      await userEvent.keyboard('{Escape}');
      await expect(aside.matches(':popover-open')).toBe(true);
      await expect(args.onIsOpenChange).not.toHaveBeenCalled();
    });

    await step('Escape from inside closes it and returns focus', async () => {
      readParts(aside).closeButton.focus();
      await userEvent.keyboard('{Escape}');
      await expect(args.onIsOpenChange).toHaveBeenCalledTimes(1);
      await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
      await waitFor(() => expect(aside.matches(':popover-open')).toBe(false));
      await waitFor(() => expect(trigger).toHaveFocus());
    });
  },
});

/**
 * Focus returns to the opener when the drawer closes with focus inside, in
 * both modes. When a `persistent` drawer closes while focus is on a page
 * element, focus stays there.
 */
export const FocusReturn = meta.story({
  tags: ['test-only'],
  render: function Render(args) {
    const [openMode, setOpenMode] = useState<DrawerMode | null>(null);
    return (
      <>
        {DRAWER_MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => {
              setOpenMode(mode);
            }}
          >
            {`Open ${mode}`}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setOpenMode(null);
          }}
        >
          Close from the page
        </button>
        {DRAWER_MODES.map((mode) => (
          <Drawer
            key={mode}
            isOpen={openMode === mode}
            mode={mode}
            title={mode}
            onIsOpenChange={(nextIsOpen) => {
              if (!nextIsOpen) {
                setOpenMode(null);
              }
            }}
          >
            {args.children}
          </Drawer>
        ))}
      </>
    );
  },
  play: async ({ canvas, step }) => {
    for (const mode of DRAWER_MODES) {
      await step(`${mode} returns focus from inside`, async () => {
        const trigger = canvas.getByRole('button', { name: `Open ${mode}` });
        await userEvent.click(trigger);
        const root = await page().findByRole(
          mode === 'temporary' ? 'dialog' : 'complementary',
          { name: mode },
        );
        const { closeButton } = readParts(root);
        await waitFor(() => expect(closeButton).toHaveFocus());

        await userEvent.click(closeButton);
        await waitFor(() => expect(trigger).toHaveFocus());
      });
    }

    await step('persistent leaves focus on the page', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Open persistent' }),
      );
      const aside = await page().findByRole('complementary', {
        name: 'persistent',
      });
      const pageButton = canvas.getByRole('button', {
        name: 'Close from the page',
      });

      await userEvent.click(pageButton);
      await waitFor(() => expect(aside.matches(':popover-open')).toBe(false));
      await new Promise(requestAnimationFrame);
      await expect(pageButton).toHaveFocus();
    });
  },
});

/**
 * An open `temporary` drawer locks page scroll and unlocks it when it closes;
 * a `persistent` drawer never locks it. Changing `mode` while open swaps the
 * element without calling the callback, and the lock follows the new mode.
 */
export const ScrollLock = meta.story({
  tags: ['test-only'],
  render: function Render(args) {
    const [mode, setMode] = useState<DrawerMode>('temporary');
    const [isOpen, setIsOpen] = useState(true);
    return (
      <Drawer
        isOpen={isOpen}
        mode={mode}
        title="Menu"
        onIsOpenChange={(nextIsOpen) => {
          args.onIsOpenChange(nextIsOpen);
          setIsOpen(nextIsOpen);
        }}
      >
        {args.children}
        <button
          type="button"
          onClick={() => {
            setMode(mode === 'temporary' ? 'persistent' : 'temporary');
          }}
        >
          Switch mode
        </button>
      </Drawer>
    );
  },
  play: async ({ args, step }) => {
    const overflow = () => document.body.style.overflow;

    await step('temporary locks page scroll', async () => {
      await page().findByRole('dialog', { name: 'Menu' });
      await expect(overflow()).toBe('hidden');
    });

    await step('Switching to persistent swaps the element', async () => {
      await userEvent.click(
        page().getByRole('button', { name: 'Switch mode' }),
      );
      const aside = await page().findByRole('complementary', { name: 'Menu' });
      await waitFor(() => expect(aside.matches(':popover-open')).toBe(true));
      await expect(page().queryByRole('dialog')).toBeNull();
      await expect(overflow()).toBe('');
      await expect(args.onIsOpenChange).not.toHaveBeenCalled();
    });

    await step('Back in temporary, closing unlocks it', async () => {
      await userEvent.click(
        page().getByRole('button', { name: 'Switch mode' }),
      );
      const dialog = await page().findByRole('dialog', { name: 'Menu' });
      await expect(overflow()).toBe('hidden');

      await userEvent.click(readParts(dialog).closeButton);
      await waitFor(() => expect(overflow()).toBe(''));
    });
  },
});

/**
 * In a 320px and a 1280px viewport, at least 44px of the viewport stays
 * between the drawer's outer edge and the opposite edge, whatever the
 * content, and the drawer stays between 264px and 396px where that fits.
 */
export const EdgeStrip = meta.story({
  tags: ['test-only'],
  render: function Render() {
    const [loadedCount, setLoadedCount] = useState(0);
    return (
      <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
        {EDGE_FRAMES.map(({ targetRef, width }) => (
          <iframe
            key={width}
            height={480}
            // Same origin, so the story can reach its document; no scripts.
            sandbox="allow-same-origin"
            srcDoc={FRAME_DOCUMENT}
            style={{ border: 0 }}
            title={`${String(width)}px viewport`}
            width={width}
            onLoad={(event) => {
              attachFrame({ frame: event.currentTarget, targetRef });
              setLoadedCount((count) => count + 1);
            }}
          />
        ))}
        {loadedCount >= EDGE_FRAMES.length &&
          EDGE_FRAMES.map(({ targetRef, width }) => (
            <Drawer
              key={width}
              defaultIsOpen
              renderInRef={targetRef}
              title="Menu"
            >
              <p style={{ inlineSize: '2000px' }}>A very wide child</p>
            </Drawer>
          ))}
      </div>
    );
  },
  play: async () => {
    for (const { targetRef, width } of EDGE_FRAMES) {
      const dialog = await readFramedDrawer(targetRef);
      const dialogRect = dialog.getBoundingClientRect();

      await expect(width - dialogRect.right).toBe(0);
      await expect(dialogRect.left).toBeGreaterThanOrEqual(EDGE_STRIP);
      await expect(dialogRect.width).toBeLessThanOrEqual(MAX_INLINE_SIZE);
      await expect(dialogRect.width).toBeGreaterThanOrEqual(
        Math.min(MIN_INLINE_SIZE, width - EDGE_STRIP),
      );
    }
  },
});

/**
 * In a 320px viewport with WCAG 1.4.12 text-spacing overrides, a long single
 * word and a multi-line title wrap inside the drawer and never push the close
 * button out. Content taller than the viewport scrolls the root while the
 * header row stays pinned at its top.
 */
export const LongContent = meta.story({
  tags: ['test-only'],
  render: function Render() {
    const [isLoaded, setIsLoaded] = useState(false);
    return (
      <>
        <iframe
          height={480}
          // Same origin, so the story can reach its document; no scripts.
          sandbox="allow-same-origin"
          srcDoc={FRAME_DOCUMENT}
          style={{ border: 0 }}
          title="320px viewport with text spacing"
          width={320}
          onLoad={(event) => {
            attachFrame({
              css: TEXT_SPACING_CSS,
              frame: event.currentTarget,
              targetRef: spacingFrameRef,
            });
            setIsLoaded(true);
          }}
        />
        {isLoaded && (
          <Drawer
            defaultIsOpen
            renderInRef={spacingFrameRef}
            title="Supercalifragilisticexpialidocious menu with a title long enough to wrap"
          >
            <p>Pneumonoultramicroscopicsilicovolcanoconiosis</p>
            {LONG_CONTENT_LINES.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </Drawer>
        )}
      </>
    );
  },
  play: async ({ step }) => {
    const dialog = await readFramedDrawer(spacingFrameRef);
    const { closeButton, header } = readParts(dialog);

    await step('Nothing overflows the drawer', async () => {
      const dialogRect = dialog.getBoundingClientRect();
      const buttonRect = closeButton.getBoundingClientRect();

      await expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth);
      await expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth);
      await expect(buttonRect.right).toBeLessThanOrEqual(dialogRect.right);
      await expect(buttonRect.left).toBeGreaterThanOrEqual(dialogRect.left);
    });

    await step('The root scrolls and the header row stays pinned', async () => {
      await expect(dialog.scrollHeight).toBeGreaterThan(dialog.clientHeight);
      const headerTop = header.getBoundingClientRect().top;

      dialog.scrollTop = dialog.scrollHeight;
      await waitFor(() => expect(dialog.scrollTop).toBeGreaterThan(0));

      await expect(
        readStyle({ cssProperty: 'position', element: header }),
      ).toBe('sticky');
      await expect(header.getBoundingClientRect().top).toBeLessThanOrEqual(
        headerTop,
      );
      await expect(header.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        dialog.getBoundingClientRect().top,
      );
      await expect(
        readStyle({ cssProperty: 'background-color', element: header }),
      ).toBe(readStyle({ cssProperty: 'background-color', element: dialog }));
    });
  },
});

/**
 * The root is fixed to the viewport edge, a column of the header row and the
 * content with the Figma paddings and gap, `100dvb` tall, in a transparent
 * border and with no shadow. Its text color is a token in both modes.
 */
export const Layout = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <>
      {DRAWER_MODES.map((mode) => (
        <Drawer
          key={mode}
          defaultIsOpen
          mode={mode}
          placement={mode === 'temporary' ? 'right' : 'left'}
          title={mode}
        >
          {args.children}
        </Drawer>
      ))}
    </>
  ),
  play: async ({ step }) => {
    for (const [mode, role] of MODE_ROLES) {
      await step(`${mode} lays out its parts`, async () => {
        const root = await page().findByRole(role, { name: mode });
        const { content, header } = readParts(root);
        const read = (element: Element) => (cssProperty: string) =>
          readStyle({ cssProperty, element });
        const readRootStyle = read(root);
        const readHeaderStyle = read(header);
        const readContentStyle = read(content);

        await expect(readRootStyle('position')).toBe('fixed');
        await expect(readRootStyle('display')).toBe('flex');
        await expect(readRootStyle('flex-direction')).toBe('column');
        await expect(readRootStyle('box-sizing')).toBe('border-box');
        await expect(readRootStyle('box-shadow')).toBe('none');
        await expect(readRootStyle('border-block-start-style')).toBe('solid');
        await expect(readRootStyle('border-block-start-color')).toBe(
          TRANSPARENT,
        );
        await expect(readRootStyle('border-block-start-width')).not.toBe('0px');
        await expect(readRootStyle('margin-block-start')).toBe('0px');
        await expect(readRootStyle('overflow-y')).toBe('auto');
        await expect(root.getBoundingClientRect().top).toBe(0);
        await expect(root.getBoundingClientRect().height).toBe(
          window.innerHeight,
        );
        // The Heading's `neutral` intent is --dy-color-text-default, the root's color too.
        await expect(readRootStyle('color')).toBe(
          readStyle({
            cssProperty: 'color',
            element: within(root).getByRole('heading', { name: mode }),
          }),
        );
        await expect(root).not.toHaveAttribute('tabindex');

        await expect(readHeaderStyle('display')).toBe('flex');
        await expect(readHeaderStyle('align-items')).toBe('center');
        await expect(readHeaderStyle('flex-shrink')).toBe('0');
        await expect(readHeaderStyle('position')).toBe('sticky');
        // The block-start strip is the header's, so the pinned header carries it (D35).
        await expect(readRootStyle('padding-block-start')).toBe('0px');
        await expect(readHeaderStyle('padding-block-start')).toBe('16px');
        await expect(readHeaderStyle('padding-block-end')).toBe('0px');
        await expect(readHeaderStyle('padding-inline-start')).toBe('0px');
        await expect(readHeaderStyle('padding-inline-end')).toBe('0px');
        await expect(readContentStyle('display')).toBe('flex');
        await expect(readContentStyle('flex-direction')).toBe('column');
        await expect(readContentStyle('flex-shrink')).toBe('0');
        await expect(readContentStyle('padding-block-start')).toBe('0px');
        await expect(readContentStyle('padding-block-end')).toBe('0px');
        await expect(readContentStyle('padding-inline-start')).toBe('0px');
        await expect(readContentStyle('padding-inline-end')).toBe('0px');
      });
    }
  },
});

/**
 * Closed, the drawer stays in the DOM with the browser's `display: none`, so
 * it's out of the tab order and the accessibility tree.
 */
export const Closed = meta.story({
  tags: ['test-only'],
  args: { defaultIsOpen: false },
  play: async () => {
    await waitFor(() =>
      expect(document.body.querySelector('dialog')).not.toBeNull(),
    );
    const dialog = readRoot(document.body.querySelector('dialog'));

    await expect(dialog.parentElement).toBe(document.body);
    await expect(dialog).toHaveAttribute('aria-labelledby');
    await expect(dialog).not.toHaveAttribute('open');
    await expect(readStyle({ cssProperty: 'display', element: dialog })).toBe(
      'none',
    );
    await expect(page().queryByRole('dialog')).toBeNull();
    await expect(page().queryByRole('button', { name: 'Close' })).toBeNull();
  },
});

/**
 * Only `temporary` has a backdrop: a blurred, translucent fill over the page.
 * The two modes fill with different surfaces.
 */
export const Backdrop = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <>
      <Drawer defaultIsOpen title="temporary">
        {args.children}
      </Drawer>
      <Drawer
        defaultIsOpen
        mode="persistent"
        placement="left"
        title="persistent"
      >
        {args.children}
      </Drawer>
    </>
  ),
  play: async () => {
    const dialog = await page().findByRole('dialog', { name: 'temporary' });
    const aside = await page().findByRole('complementary', {
      name: 'persistent',
    });
    const backdrop = getComputedStyle(dialog, '::backdrop');

    const asideBackdrop = getComputedStyle(aside, '::backdrop');

    await expect(backdrop.backgroundColor).not.toBe(TRANSPARENT);
    await expect(backdrop.backdropFilter).toMatch(/^blur\(/);
    await expect(backdrop.opacity).toBe('0.7');
    // The persistent aside sits in the top layer too, so it has a ::backdrop
    // box. It must stay unstyled: no fill, no blur and no fade (D11).
    await expect(asideBackdrop.backgroundColor).toBe(TRANSPARENT);
    await expect(asideBackdrop.backdropFilter).toBe('none');
    await expect(asideBackdrop.opacity).toBe('1');
    await expect(aside.matches(':modal')).toBe(false);
    await expect(
      readStyle({ cssProperty: 'background-color', element: dialog }),
    ).not.toBe(readStyle({ cssProperty: 'background-color', element: aside }));
  },
});

/**
 * In forced-colors mode, the transparent border becomes a visible system
 * color, so the drawer's edge still shows.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  play: async () => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const dialog = await page().findByRole('dialog', { name: 'Menu' });

    await commands.emulateMedia({ forcedColors: 'active' });
    try {
      await expect(
        readStyle({ cssProperty: 'border-block-start-color', element: dialog }),
      ).not.toBe(TRANSPARENT);
    } finally {
      await commands.emulateMedia({ forcedColors: null });
    }
  },
});

/**
 * Drawer has no motion: it opens and closes with no transition or animation,
 * whatever the motion preference.
 */
export const NoMotion = meta.story({
  tags: ['test-only'],
  play: async () => {
    const dialog = await page().findByRole('dialog', { name: 'Menu' });

    await expect(
      readStyle({ cssProperty: 'transition-duration', element: dialog }),
    ).toBe('0s');
    await expect(
      readStyle({ cssProperty: 'animation-name', element: dialog }),
    ).toBe('none');
  },
});

/**
 * `id`, `data-*` and handlers merge onto the root, with Drawer's own Escape
 * handling first, and `htmlTitle` lands on the native `title` without naming
 * the drawer. `className` and `style` aren't accepted.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <Drawer
      data-testid="drawer"
      defaultIsOpen
      htmlTitle="Site navigation"
      id="site-menu"
      mode="persistent"
      title="Menu"
      onIsOpenChange={args.onIsOpenChange}
      onKeyDown={(event) => {
        event.currentTarget.dataset.lastKey = event.key;
        // Runs after Drawer's Escape handling, so a consumer that prevents the
        // default doesn't stop Drawer from closing (D33).
        event.preventDefault();
      }}
    >
      {args.children}
    </Drawer>
  ),
  play: async ({ args }) => {
    const aside = await page().findByRole('complementary', { name: 'Menu' });

    await expect(REJECTS_CLASS_NAME).toBe(true);
    await expect(aside).toHaveAttribute('id', 'site-menu');
    await expect(aside).toHaveAttribute('data-testid', 'drawer');
    await expect(aside).toHaveAttribute('title', 'Site navigation');
    await expect(aside).toHaveAccessibleName('Menu');

    readParts(aside).closeButton.focus();
    await userEvent.keyboard('{Escape}');
    await expect(args.onIsOpenChange).toHaveBeenCalledTimes(1);
    await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
    await expect(aside).toHaveAttribute('data-last-key', 'Escape');
  },
});

/**
 * In `temporary`, Tab moves through the close button and then the content in
 * order. The native modal keeps focus inside the dialog (D1, A11Y-06).
 */
export const TabOrder = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <Drawer
      defaultIsOpen
      mode="temporary"
      title="Menu"
      onIsOpenChange={args.onIsOpenChange}
    >
      <a href="#first">First link</a>
      <a href="#second">Second link</a>
    </Drawer>
  ),
  play: async () => {
    const dialog = await page().findByRole('dialog', { name: 'Menu' });
    const { closeButton } = readParts(dialog);
    const firstLink = within(dialog).getByRole('link', { name: 'First link' });
    const secondLink = within(dialog).getByRole('link', {
      name: 'Second link',
    });

    await waitFor(() => expect(closeButton).toHaveFocus());
    await userEvent.tab();
    await expect(firstLink).toHaveFocus();
    await userEvent.tab();
    await expect(secondLink).toHaveFocus();
  },
});

/**
 * A link hidden under the pinned header scrolls into view beneath it when it
 * takes focus (D36, A11Y-07).
 */
export const FocusBelowHeader = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <Drawer
      defaultIsOpen
      mode="persistent"
      title="Menu"
      onIsOpenChange={args.onIsOpenChange}
    >
      {Array.from({ length: 40 }, (_, index) => (
        <p key={`before-${String(index)}`}>Line {index + 1}</p>
      ))}
      <a href="#middle">Middle link</a>
      {Array.from({ length: 40 }, (_, index) => (
        <p key={`after-${String(index)}`}>Line {index + 41}</p>
      ))}
    </Drawer>
  ),
  play: async () => {
    const aside = await page().findByRole('complementary', { name: 'Menu' });
    const { header } = readParts(aside);
    const link = within(aside).getByRole('link', { name: 'Middle link' });

    // Park the link just inside the scrollport's top edge, where the pinned
    // header covers it. Without scroll padding the browser counts it as visible
    // and doesn't scroll, so focusing it leaves it hidden under the header.
    const linkOffset =
      link.getBoundingClientRect().top -
      aside.getBoundingClientRect().top +
      aside.scrollTop;
    aside.scrollTop = linkOffset - 4;
    await waitFor(() =>
      expect(link.getBoundingClientRect().top).toBeLessThan(
        header.getBoundingClientRect().bottom,
      ),
    );

    link.focus();
    await waitFor(() =>
      expect(link.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        header.getBoundingClientRect().bottom,
      ),
    );
    await expect(link.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      header.getBoundingClientRect().bottom,
    );
  },
});

/**
 * A ref given to the drawer reaches the rendered root, here the `<dialog>`.
 */
export const ForwardedRef = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <Drawer
      ref={(element: HTMLElement | null) => {
        element?.setAttribute('data-ref-attached', 'true');
      }}
      defaultIsOpen
      title="Menu"
    >
      {args.children}
    </Drawer>
  ),
  play: async () => {
    const dialog = await page().findByRole('dialog', { name: 'Menu' });

    await expect(dialog).toHaveAttribute('data-ref-attached', 'true');
  },
});

/**
 * Every variant Figma's facts describe, open and rendered into the canvas,
 * compared with the rendered styles. It proves which tokens render where,
 * including the title's type and the close glyph's color. Layout and
 * behavior rest on the other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div ref={conformanceTargetRef}>
      {/* Every drawer sits in the top layer, so this text gives the story's
          root a box of its own to render and capture. */}
      <p>Every mode and placement, open</p>
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        return (
          <Drawer
            key={key}
            data-conformance={key}
            defaultIsOpen
            mode={getConformanceAxis({
              axes,
              name: 'mode',
              options: DRAWER_MODES,
            })}
            placement={getConformanceAxis({
              axes,
              name: 'placement',
              options: DRAWER_PLACEMENTS,
            })}
            renderInRef={conformanceTargetRef}
            title="Menu"
          >
            {args.children}
          </Drawer>
        );
      })}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelectorAll('[data-conformance]').length).toBe(
        getConformanceVariants(CONFORMANCE_CASES).length,
      ),
    );
    const failures = await checkConformance({
      canvasElement,
      cases: CONFORMANCE_CASES,
    });

    await expect(failures ?? []).toEqual([]);
  },
});
