import {
  CONFORMANCE_BOX_FIELDS,
  CONFORMANCE_BOX_NONE,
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
  withControlledArg,
} from '@package-internal/utils/storybook';
import type { ConformanceFacts } from '@package-internal/utils/storybook';
import facts from '@package-specs/popover/popover.facts.json';
import { PLACEMENTS } from '@package-types/common';
import type { Decorator } from '@storybook/react-vite';
import { Fragment, useState } from 'react';
import { createPortal } from 'react-dom';
import { hydrateRoot } from 'react-dom/client';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { MenuIcon, XIcon } from '@dy/icons/react';
import type { IconComponent } from '@dy/icons/react';
import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { Popover } from './Popover';
import type {
  PopoverContentProps,
  PopoverProps,
  PopoverTriggerRenderProps,
  PopoverTriggerState,
} from './Popover.types';
import { usePopover } from './usePopover';
import type { UsePopoverReturn } from './usePopover';

// `--dy-color-border-transparent` resolves to this in light and dark, as the
// browser reports it (D34).
const TRANSPARENT = 'oklch(0 0 0 / 0)';
const OPEN_STATES = ['false', 'true'] as const;

/** The type the root and the panel extend, for the props table (TS-01, D23). */
const POPOVER_HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLDivElement>, 'aria-label' | 'aria-labelledby' | 'children' | 'dangerouslySetInnerHTML' | 'role' | 'tabIndex'>";
const CONTENT_HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLDivElement>, 'aria-label' | 'aria-labelledby' | 'children' | 'dangerouslySetInnerHTML' | 'hidden' | 'id' | 'popover' | 'role' | 'tabIndex'>";

/** The menu trigger Figma draws: a subtle ghost IconButton whose glyph swaps to an x while open (D2, D13). */
const renderMenuTrigger = (
  props: PopoverTriggerRenderProps,
  { isOpen }: PopoverTriggerState,
) => (
  <IconButton
    {...props}
    aria-label="Menu"
    icon={isOpen ? XIcon : MenuIcon}
    intent="subtle"
    variant="ghost"
  />
);

const LINKS = (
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

const PARTS = [
  <Popover.Trigger key="trigger" render={renderMenuTrigger} />,
  <Popover.Content key="content">{LINKS}</Popover.Content>,
];

/** A glyph's shapes, read the way the trigger renders them. */
const readGlyph = (scope: ParentNode) =>
  scope.querySelector('svg')?.innerHTML ?? null;

const renderGlyph = (Icon: IconComponent) =>
  readGlyph(
    new DOMParser().parseFromString(renderToStaticMarkup(<Icon />), 'text/html')
      .body,
  );

const MENU_GLYPH = renderGlyph(MenuIcon);
const X_GLYPH = renderGlyph(XIcon);

/** The first panel in a scope. */
const readPanel = (scope: ParentNode) =>
  readElement({
    description: 'the panel',
    node: scope.querySelector('[popover]'),
  });

/** The trigger named Menu. */
const readTrigger = (scope: HTMLElement) =>
  within(scope).getByRole('button', { name: 'Menu' });

const isShown = (panel: Element) => panel.matches(':popover-open');

/** The panel's distance from the trigger, measured where the panel renders (D6). */
const measureGap = (container: HTMLElement) =>
  measureToken({ container, token: '--dy-space-xs' });

/** WCAG 1.4.12's text-spacing overrides. */
const TEXT_SPACING_CSS =
  '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }';

/** A frame's own document, which loads once, so the story never portals into a replaced one. */
const FRAME_DOCUMENT = '<!DOCTYPE html><html><head></head><body></body></html>';

interface FrameOptions {
  css?: string;
  dir?: 'ltr' | 'rtl';
  height: number;
  width: number;
}

/** Copies the page's styles and theme into a same-origin frame, and returns its body. */
function prepareFrame({
  css,
  dir,
  frame,
}: Omit<FrameOptions, 'height' | 'width'> & { frame: HTMLIFrameElement }) {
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
    if (dir) {
      frameDocument.documentElement.dir = dir;
    }
  }
  return frameDocument.body;
}

interface StoryFrameProps extends FrameOptions {
  children: React.ReactNode;
}

/**
 * Renders the story in a same-origin frame of a fixed size. An open panel is
 * placed against the viewport, and the 48rem fill reads the viewport's width,
 * so a story that needs another width needs a viewport of its own.
 */
function StoryFrame({ children, css, dir, height, width }: StoryFrameProps) {
  const [frameBody, setFrameBody] = useState<HTMLElement | null>(null);
  return (
    <>
      <iframe
        height={height}
        // Same origin, so the story can reach its document; no scripts.
        sandbox="allow-same-origin"
        srcDoc={FRAME_DOCUMENT}
        style={{ border: 0 }}
        title={`${String(width)}px viewport`}
        width={width}
        onLoad={(event) => {
          setFrameBody(prepareFrame({ css, dir, frame: event.currentTarget }));
        }}
      />
      {frameBody && createPortal(children, frameBody)}
    </>
  );
}

/** A decorator that renders the story in a frame of its own viewport size. */
const withFrame = (options: FrameOptions): Decorator =>
  function FrameDecorator(Story) {
    return (
      <StoryFrame {...options}>
        <Story />
      </StoryFrame>
    );
  };

/** The frame's body, once the story has rendered a panel into it. */
async function readFrameBody(canvasElement: HTMLElement) {
  let frameBody: HTMLElement | null = null;
  await waitFor(() => {
    const body = canvasElement.querySelector('iframe')?.contentDocument?.body;
    readPanel(readElement({ description: 'the frame', node: body }));
    frameBody = body ?? null;
  });
  return readElement({ description: 'the frame', node: frameBody });
}

/** The trigger a framed story marks with its placement, and the panel after it. */
function readFramedPair({
  frameBody,
  name,
}: {
  frameBody: HTMLElement;
  name: string;
}) {
  const trigger = readElement({
    description: `the ${name} trigger`,
    node: frameBody.querySelector(`[data-trigger="${name}"]`),
  });
  const panel = readElement({
    description: `the ${name} panel`,
    node: trigger.nextElementSibling,
  });
  return { panel, trigger };
}

/** Opens a framed panel with a native click on its trigger, and waits until it's shown. */
async function openFramed({
  panel,
  trigger,
}: {
  panel: HTMLElement;
  trigger: HTMLElement;
}) {
  trigger.click();
  await waitFor(() => expect(isShown(panel)).toBe(true));
  return {
    panelRect: panel.getBoundingClientRect(),
    triggerRect: trigger.getBoundingClientRect(),
  };
}

/** A plain trigger for framed stories, marked with a name so the play function finds it. */
const renderNamedTrigger =
  ({ name, style }: { name: string; style?: React.CSSProperties }) =>
  (props: PopoverTriggerRenderProps) => (
    <button {...props} data-trigger={name} style={style} type="button">
      {name}
    </button>
  );

/** Within half a pixel, for edges the browser lays out on fractional pixels. */
const expectNear = async ({
  actual,
  expected,
}: {
  actual: number;
  expected: number;
}) => {
  await expect(Math.abs(actual - expected)).toBeLessThanOrEqual(0.5);
};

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

// A glyph layer's fill is the SVG `fill` property, which Figma's `none` leaves at `none`.
const GLYPH_NONE = { fill: 'none' };

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: CONFORMANCE_FACTS,
  layers: {
    root: {
      fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
      // height and width: Figma's specimen geometry, the trigger plus the
      // panel's hugged content (D17).
      ignored: ['height', 'width'],
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: 'root',
    },
    'root/0:Trigger': {
      fields: {
        fill: CONFORMANCE_BOX_FIELDS.fill,
        height: 'block-size',
        radius: CONFORMANCE_BOX_FIELDS.radius,
        width: 'inline-size',
      },
      // alignCounter, alignPrimary, itemSpacing, layoutMode and padding*:
      // IconButton's own layout, which Popover doesn't set (D14).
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
      part: ':scope > button',
    },
    'root/0:Trigger/0:icon': {
      fields: {
        fill: CONFORMANCE_BOX_FIELDS.fill,
        height: 'block-size',
        width: 'inline-size',
      },
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: ':scope > button > span',
    },
    // The Icon's glyph frame: its raw sizes are the Icon's own, which
    // IconButton's size sets (D14).
    'root/0:Trigger/0:icon/0:Glyph': {
      fields: { fill: 'fill' },
      ignored: ['height', 'width'],
      none: GLYPH_NONE,
      part: ':scope > button > span > svg',
    },
    // height and width: path data in the Icon's viewBox (D14).
    // stroke: the trigger is the consumer's own button, drawn in its own
    // color, here IconButton's subtle ghost text, as Figma's specimen now
    // draws it (D35), so Popover doesn't own it (D14, D33).
    'root/0:Trigger/0:icon/0:Glyph/0:Vector': {
      fields: { fill: 'fill' },
      ignored: ['height', 'stroke', 'width'],
      none: GLYPH_NONE,
      part: ':scope > button > span > svg > :first-child',
    },
    'root/1:Panel': {
      axes: { open: 'true' },
      fields: {
        effects: 'box-shadow',
        fill: CONFORMANCE_BOX_FIELDS.fill,
        paddingBottom: CONFORMANCE_BOX_FIELDS.paddingBottom,
        paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
        paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
        paddingTop: CONFORMANCE_BOX_FIELDS.paddingTop,
        radius: CONFORMANCE_BOX_FIELDS.radius,
        strokeWidth: CONFORMANCE_BOX_FIELDS.strokeWidth,
      },
      // alignCounter, alignPrimary, itemSpacing and layoutMode: the panel sets
      // no layout, so its children flow as blocks (Anatomy).
      // stroke: Figma's 0-opacity black, a transparent border, checked by the
      // Layout and ForcedColors stories (D11).
      ignored: [
        'alignCounter',
        'alignPrimary',
        'itemSpacing',
        'layoutMode',
        'stroke',
      ],
      part: ':scope > [popover]',
    },
    'root/1:Panel/0:Content': {
      axes: { open: 'true' },
      fields: {},
      // Every field: the Content slot collapses into the panel, which adds no
      // padding, gap, fill or layout of its own (D12).
      ignored: [
        'alignCounter',
        'alignPrimary',
        'fill',
        'itemSpacing',
        'layoutMode',
        'paddingBottom',
        'paddingLeft',
        'paddingRight',
        'paddingTop',
      ],
      part: ':scope > [popover]',
    },
    'root/1:Panel/0:Content/0:Placeholder': {
      axes: { open: 'true' },
      // fill: the panel's `color`, which its content inherits (D10).
      fields: { fill: 'color' },
      // fontFamily, fontSize, fontStyle, letterSpacing, lineHeight and
      // textStyle: stand-in content; the content brings its own type (D10).
      ignored: [
        'fontFamily',
        'fontSize',
        'fontStyle',
        'letterSpacing',
        'lineHeight',
        'textStyle',
      ],
      part: ':scope > [popover]',
    },
  },
});

interface BothStatesProps {
  children: React.ReactNode;
  defaultIsOpen: boolean;
  isOpen: boolean;
}

interface StoreAndStateProps {
  children: React.ReactNode;
  onIsOpenChange: (isOpen: boolean) => void;
  store: UsePopoverReturn;
}

// These only compile while `PopoverProps` rejects a popover that is controlled
// and uncontrolled at once, and a store beside its own state, and while the
// root and the panel reject the attributes they own (TS-08, RX-07, RX-09, D12).
const REJECTS_BOTH_STATES: BothStatesProps extends PopoverProps ? false : true =
  true;
const REJECTS_STORE_AND_STATE: StoreAndStateProps extends PopoverProps
  ? false
  : true = true;
const REJECTS_CLASS_NAME: 'className' extends keyof PopoverProps
  ? false
  : true = true;
const REJECTS_PANEL_ATTRIBUTES: Extract<
  keyof PopoverContentProps,
  'className' | 'id' | 'popover' | 'role' | 'style'
> extends never
  ? true
  : false = true;

/** The placements the 320px viewport shows: two that fill and one that stays anchored (D4). */
const FILL_PLACEMENTS = ['bottom-start', 'top-end', 'left'] as const;

/** The placements a right-to-left page flips (D6). */
const RIGHT_TO_LEFT_PLACEMENTS = ['bottom-start', 'left'] as const;

const VALIDATION_TRIGGER = <Popover.Trigger render={renderMenuTrigger} />;
const VALIDATION_CONTENT = <Popover.Content>{LINKS}</Popover.Content>;

/** Children Popover rejects, by what's wrong with them (RX-08, D24). */
const INVALID_CHILDREN = [
  ['no Content', [VALIDATION_TRIGGER]],
  ['no Trigger', [VALIDATION_CONTENT]],
  ['Content first', [VALIDATION_CONTENT, VALIDATION_TRIGGER]],
  [
    'two Triggers',
    [VALIDATION_TRIGGER, VALIDATION_TRIGGER, VALIDATION_CONTENT],
  ],
  [
    'two Contents',
    [VALIDATION_TRIGGER, VALIDATION_CONTENT, VALIDATION_CONTENT],
  ],
  ['text', [VALIDATION_TRIGGER, 'Menu', VALIDATION_CONTENT]],
  [
    'a Fragment',
    [
      <Fragment key="fragment">
        {VALIDATION_TRIGGER}
        {VALIDATION_CONTENT}
      </Fragment>,
    ],
  ],
  ['a <div>', [VALIDATION_TRIGGER, <div key="div" />, VALIDATION_CONTENT]],
] as const satisfies readonly (readonly [string, readonly React.ReactNode[]])[];

/**
 * The parts' props, one `[Part] Props` category each. They aren't Popover's
 * own props, so they're spread in like the native attribute groups.
 */
const PART_ARG_TYPES = {
  triggerRender: createArgType({
    category: 'Popover.Trigger Props',
    description:
      "Returns the trigger, such as an IconButton or a Button. It's called with `{ popoverTarget }`, which the returned `<button>` must spread, and `{ isOpen }`, whether the panel is shown, for a glyph swap. Required.",
    type: '(props: PopoverTriggerRenderProps, state: PopoverTriggerState) => React.ReactElement',
  }),
  contentChildren: createArgType({
    category: 'Popover.Content Props',
    description: "The panel's content, such as a Navigation. Required.",
    type: 'React.ReactNode',
  }),
  contentRef: createArgType({
    category: 'Popover.Content Props',
    description: 'A ref to the panel, the `<div popover="auto">`.',
    type: 'React.Ref<HTMLDivElement>',
  }),
  contentHtmlAttributes: createArgType({
    category: 'Popover.Content Props',
    description:
      'The native attributes merged onto the panel. Its `id` and `popover` connect it to the trigger, so they can’t be set.',
    type: CONTENT_HTML_ATTRIBUTES,
  }),
};

const meta = preview.meta({
  title: 'Components/Popover',
  component: Popover,
  // Each part gets its own tab in the props table.
  subcomponents: {
    'Popover.Trigger': Popover.Trigger,
    'Popover.Content': Popover.Content,
  },
  args: {
    children: PARTS,
    onIsOpenChange: fn(),
  },
  argTypes: {
    children: createArgType({
      description:
        'One `Popover.Trigger`, then one `Popover.Content`, as direct children. Anything else throws in development. Required.',
      type: 'React.ReactNode',
    }),
    defaultIsOpen: createArgType({
      control: 'boolean',
      defaultValue: 'false',
      description:
        'Whether the panel starts open, uncontrolled. Can’t be set with `isOpen` or `store`.',
      type: 'boolean',
    }),
    isOpen: createArgType({
      control: 'boolean',
      description:
        'Whether the panel is open, controlled. Can’t be set with `defaultIsOpen` or `store`.',
      type: 'boolean',
    }),
    onIsOpenChange: createArgType({
      description:
        'Called with the next state whenever the panel opens or closes, including by Escape and a click outside. Fires controlled and uncontrolled. With a `store`, pass it to `usePopover` instead.',
      type: '(isOpen: boolean) => void',
    }),
    placement: createArgType({
      defaultValue: 'bottom-start',
      description:
        'Where the panel sits against the trigger. `left` and `right` are the inline start and end, so they flip in a right-to-left page. Below 48rem, the `top` and `bottom` placements fill the viewport less the page gutter.',
      options: PLACEMENTS,
      type: 'Placement',
    }),
    ref: createArgType({
      description:
        'A ref to the root `<div>`, which is `display: contents`, so it has no box.',
      type: 'React.Ref<HTMLDivElement>',
    }),
    store: createArgType({
      description:
        'A store from `usePopover`, which takes precedence over local state, so code elsewhere can open and close the panel.',
      type: 'UsePopoverReturn',
    }),
    ...createAdditionalTableGroups({ htmlAttributes: POPOVER_HTML_ATTRIBUTES }),
    ...PART_ARG_TYPES,
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `A button that shows and hides a non-modal panel of content next to it, such as the narrow site header's menu. It's a compound component: \`Popover\` holds the state, \`Popover.Trigger\` renders your button, and \`Popover.Content\` is the panel, a native \`popover="auto"\` element placed against the trigger with CSS anchor positioning.

Opening needs no JavaScript, so it works before hydration. A click, Enter or Space on the trigger toggles the panel, and Escape, a click outside or opening another popover closes it. Popover follows the disclosure pattern: there's no focus trap, no menu or dialog role and no arrow-key navigation. Tab from the trigger reaches the content next, and when the panel closes with focus inside, focus returns to the trigger.

**The trigger.** \`Popover.Trigger\`'s \`render\` must return a \`<button>\` that spreads every prop it's given, such as an IconButton or a Button. It's called with \`{ popoverTarget }\`, which connects it to the panel, and \`{ isOpen }\`, which is \`true\` only while the panel is shown, so you can swap the glyph. Keep its accessible name the same when open: the browser exposes the expanded state itself. A Button with \`isDisabled\` doesn't open the panel.

**The panel.** It has no role and no name, so its content brings the semantics, such as a Navigation's \`<nav>\`. Its surface is \`--dy-color-surface-raised\`, so measure content's contrast against that. It sizes to its content, capped at the space beside the trigger, and scrolls when the content is larger. If it would overflow the viewport, it flips to the other side. Below 48rem, the \`top\` and \`bottom\` placements fill the viewport less the page gutter. A link inside doesn't close it: close it through the store or \`isOpen\` when the route changes.

Open state is controlled with \`isOpen\`, uncontrolled with \`defaultIsOpen\`, or held in a store from \`usePopover\`.

\`\`\`tsx
import { IconButton, Popover, usePopover } from '@dy/react';
import { MenuIcon, XIcon } from '@dy/icons/react';

const menu = usePopover();

<Popover store={menu}>
  <Popover.Trigger
    render={(props, { isOpen }) => (
      <IconButton
        {...props}
        aria-label="Menu"
        icon={isOpen ? XIcon : MenuIcon}
        intent="subtle"
        variant="ghost"
      />
    )}
  />
  <Popover.Content>
    <Navigation />
  </Popover.Content>
</Popover>;
\`\`\``,
      },
      // Each story renders in its own frame, so an open panel stays in it.
      story: { iframeHeight: '360px', inline: false },
    },
  },
});

/**
 * The popover in its bare minimum use, closed: an IconButton trigger named
 * Menu and a panel of links. A click opens the panel, focus stays on the
 * trigger and its glyph swaps to an x, and a second click closes it.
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
  play: async ({ args, canvasElement }) => {
    const trigger = readTrigger(canvasElement);
    const panel = readPanel(canvasElement);

    await expect(isShown(panel)).toBe(false);
    await expect(MENU_GLYPH).not.toBe(X_GLYPH);
    await expect(readGlyph(trigger)).toBe(MENU_GLYPH);

    await userEvent.click(trigger);
    await waitFor(() => expect(isShown(panel)).toBe(true));
    await waitFor(() => expect(readGlyph(trigger)).toBe(X_GLYPH));
    await expect(trigger).toHaveFocus();
    await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(true);

    await userEvent.click(trigger);
    await waitFor(() => expect(isShown(panel)).toBe(false));
    await waitFor(() => expect(readGlyph(trigger)).toBe(MENU_GLYPH));
    await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
  },
});

/**
 * The parts and their semantics. The root is a `display: contents` `<div>`
 * holding the trigger and then the panel, a `<div popover="auto">` whose id
 * the trigger targets. The panel has no role, name or tabindex, and Popover
 * sets no `aria-expanded`: the browser exposes it for the invoker. The
 * trigger's name stays the same when open.
 */
export const Semantics = meta.story({
  tags: ['test-only'],
  play: async ({ canvasElement }) => {
    const trigger = readTrigger(canvasElement);
    const panel = readPanel(canvasElement);
    const root = readElement({
      description: 'the root',
      node: trigger.parentElement,
    });

    await expect(root.tagName).toBe('DIV');
    await expect(readStyle({ cssProperty: 'display', element: root })).toBe(
      'contents',
    );
    await expect(root).not.toHaveAttribute('role');
    await expect(root.firstElementChild).toBe(trigger);
    await expect(trigger.nextElementSibling).toBe(panel);

    await expect(panel.tagName).toBe('DIV');
    await expect(panel).toHaveAttribute('popover', 'auto');
    await expect(panel.id).not.toBe('');
    await expect(trigger).toHaveAttribute('popovertarget', panel.id);
    await expect(panel).not.toHaveAttribute('role');
    await expect(panel).not.toHaveAttribute('aria-label');
    await expect(panel).not.toHaveAttribute('aria-labelledby');
    await expect(panel).not.toHaveAttribute('tabindex');
    await expect(trigger).not.toHaveAttribute('aria-expanded');

    await userEvent.click(trigger);
    await waitFor(() => expect(isShown(panel)).toBe(true));
    await expect(trigger).toHaveAccessibleName('Menu');
    await expect(trigger).not.toHaveAttribute('aria-expanded');
  },
});

/**
 * The keyboard: Tab reaches the trigger, Enter opens the panel with focus
 * staying on the trigger, and Tab moves into the content next. Escape closes
 * it and returns focus to the trigger, and Space opens it again.
 */
export const Keyboard = meta.story({
  tags: ['test-only'],
  play: async ({ args, canvasElement, step }) => {
    const commands = getBrowserCommands();
    const trigger = readTrigger(canvasElement);
    const panel = readPanel(canvasElement);

    await step('Tab reaches the trigger', async () => {
      await userEvent.tab();
      await expect(trigger).toHaveFocus();
    });

    await step('Enter opens it, and focus stays on the trigger', async () => {
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(isShown(panel)).toBe(true));
      await expect(trigger).toHaveFocus();
      await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(true);
    });

    await step('Tab moves into the content', async () => {
      await userEvent.tab();
      await expect(
        within(panel).getByRole('link', { name: 'About' }),
      ).toHaveFocus();
    });

    // Escape closes a popover only as trusted input, which only a test run has.
    if (commands) {
      await step('Escape closes it and returns focus', async () => {
        await commands.pressKey('Escape');
        await waitFor(() => expect(isShown(panel)).toBe(false));
        await waitFor(() => expect(trigger).toHaveFocus());
        await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
      });
    } else {
      trigger.focus();
      await userEvent.keyboard('{Enter}');
    }

    await step('Space opens it again', async () => {
      await userEvent.keyboard('[Space]');
      await waitFor(() => expect(isShown(panel)).toBe(true));
      await expect(trigger).toHaveFocus();
    });
  },
});

/**
 * A click outside closes the panel (light dismiss), whether it lands on plain
 * text or on another focusable element, where focus stays. Opening another
 * popover closes it too. Each close calls `onIsOpenChange(false)`.
 */
export const LightDismiss = meta.story({
  tags: ['test-only'],
  // The page content comes first, so the open panel below the trigger doesn't
  // cover what the outside clicks land on.
  render: (args) => (
    <>
      <p data-testid="page-text">Page text</p>
      <button type="button">Page action</button>
      <Popover onIsOpenChange={args.onIsOpenChange}>{PARTS}</Popover>
      <Popover>
        <Popover.Trigger
          render={(props) => (
            <IconButton
              {...props}
              aria-label="More"
              icon={MenuIcon}
              intent="subtle"
              variant="ghost"
            />
          )}
        />
        <Popover.Content>
          <p>More content</p>
        </Popover.Content>
      </Popover>
    </>
  ),
  play: async ({ args, canvasElement, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const canvas = within(canvasElement);
    const trigger = readTrigger(canvasElement);
    const panel = readPanel(canvasElement);
    const open = async () => {
      await userEvent.click(trigger);
      await waitFor(() => expect(isShown(panel)).toBe(true));
      within(panel).getByRole('link', { name: 'About' }).focus();
    };

    await step('A click on a page button keeps focus there', async () => {
      await open();
      await commands.clickElement('button:has-text("Page action")');
      await waitFor(() => expect(isShown(panel)).toBe(false));
      await new Promise(requestAnimationFrame);
      await expect(
        canvas.getByRole('button', { name: 'Page action' }),
      ).toHaveFocus();
      await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
    });

    await step('A click on plain text closes it too', async () => {
      await open();
      await commands.clickElement('[data-testid="page-text"]');
      await waitFor(() => expect(isShown(panel)).toBe(false));
      await expect(panel.contains(document.activeElement)).toBe(false);
      await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
    });

    await step('Opening another popover closes it', async () => {
      await open();
      await userEvent.click(canvas.getByRole('button', { name: 'More' }));
      await waitFor(() => expect(isShown(panel)).toBe(false));
      await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
    });
  },
});

/**
 * A popover that starts open with `defaultIsOpen`. The server renders the
 * trigger and the closed panel, connected by id, with the trigger's
 * `state.isOpen` `false`, so its glyph is the menu. Once the panel is shown,
 * `state.isOpen` turns `true`.
 */
export const StartsOpen = meta.story({
  args: { defaultIsOpen: true },
  play: async ({ args, canvasElement, step }) => {
    await step('The server renders it closed', async () => {
      const serverDocument = new DOMParser().parseFromString(
        renderToString(<Popover defaultIsOpen>{PARTS}</Popover>),
        'text/html',
      );
      const serverTrigger = readElement({
        description: 'the server trigger',
        node: serverDocument.querySelector('button'),
      });
      const serverPanel = readPanel(serverDocument);

      // A parsed document has no window, so jest-dom's matchers can't read it.
      await expect(serverPanel.id).not.toBe('');
      await expect(serverTrigger.getAttribute('popovertarget')).toBe(
        serverPanel.id,
      );
      await expect(serverPanel.getAttribute('popover')).toBe('auto');
      await expect(readGlyph(serverTrigger)).toBe(MENU_GLYPH);
    });

    await step('The client shows it, then reports it open', async () => {
      const panel = readPanel(canvasElement);
      await waitFor(() => expect(isShown(panel)).toBe(true));
      await waitFor(() =>
        expect(readGlyph(readTrigger(canvasElement))).toBe(X_GLYPH),
      );
      await expect(args.onIsOpenChange).not.toHaveBeenCalled();
    });
  },
});

/**
 * A click on the trigger before hydration opens the panel natively, with no
 * JavaScript, and hydration adopts it rather than closing it: the panel stays
 * open, the glyph swaps, and `onIsOpenChange` reports it open.
 */
export const OpenedBeforeHydration = meta.story({
  tags: ['test-only'],
  render: () => <div data-testid="hydration-host" />,
  play: async ({ args, canvasElement, step }) => {
    const host = within(canvasElement).getByTestId('hydration-host');
    const tree = (
      <Popover onIsOpenChange={args.onIsOpenChange}>{PARTS}</Popover>
    );
    host.innerHTML = renderToString(tree);

    await step('The server HTML opens on a click', async () => {
      readTrigger(host).click();
      await expect(isShown(readPanel(host))).toBe(true);
    });

    const root = hydrateRoot(host, tree);
    try {
      await step('Hydration keeps it open and reports it', async () => {
        await waitFor(() => expect(readGlyph(readTrigger(host))).toBe(X_GLYPH));
        await expect(isShown(readPanel(host))).toBe(true);
        await expect(args.onIsOpenChange).toHaveBeenCalledTimes(1);
        await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(true);
      });
    } finally {
      root.unmount();
    }
  },
});

/**
 * Uncontrolled, the panel holds its own state, and `onIsOpenChange` reports
 * each change. A popover can't be controlled and uncontrolled at once.
 */
export const Uncontrolled = meta.story({
  args: { defaultIsOpen: false },
  play: async ({ args, canvasElement }) => {
    const trigger = readTrigger(canvasElement);
    const panel = readPanel(canvasElement);

    await expect(REJECTS_BOTH_STATES).toBe(true);
    await userEvent.click(trigger);
    await waitFor(() => expect(isShown(panel)).toBe(true));
    await userEvent.click(trigger);
    await waitFor(() => expect(isShown(panel)).toBe(false));

    await expect(args.onIsOpenChange).toHaveBeenNthCalledWith(1, true);
    await expect(args.onIsOpenChange).toHaveBeenNthCalledWith(2, false);
    await expect(args.onIsOpenChange).toHaveBeenCalledTimes(2);
  },
});

/**
 * Controlled, the panel follows `isOpen`. A button elsewhere opens it, the
 * panel stays anchored to its trigger, and Escape from inside closes it and
 * returns focus to the trigger, not to the button that opened it. A click on
 * the trigger asks through `onIsOpenChange`.
 */
export const Controlled = meta.story({
  render: function Render(args) {
    const [isOpen, setIsOpen] = useState(false);
    return (
      <>
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
          }}
        >
          Open from elsewhere
        </button>
        <Popover
          isOpen={isOpen}
          onIsOpenChange={(nextIsOpen) => {
            args.onIsOpenChange(nextIsOpen);
            setIsOpen(nextIsOpen);
          }}
        >
          {PARTS}
        </Popover>
      </>
    );
  },
  play: async ({ args, canvasElement, step }) => {
    const commands = getBrowserCommands();
    const canvas = within(canvasElement);
    const trigger = readTrigger(canvasElement);
    const panel = readPanel(canvasElement);

    await step('A button elsewhere opens it, anchored', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Open from elsewhere' }),
      );
      await waitFor(() => expect(isShown(panel)).toBe(true));
      await expectNear({
        actual: panel.getBoundingClientRect().top,
        expected:
          trigger.getBoundingClientRect().bottom + measureGap(canvasElement),
      });
      await waitFor(() => expect(readGlyph(trigger)).toBe(X_GLYPH));
    });

    if (commands) {
      await step(
        'Escape from inside returns focus to the trigger',
        async () => {
          within(panel).getByRole('link', { name: 'About' }).focus();
          await commands.pressKey('Escape');
          await waitFor(() => expect(isShown(panel)).toBe(false));
          await waitFor(() => expect(trigger).toHaveFocus());
          await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
        },
      );
    }

    await step('The trigger asks to open it', async () => {
      await userEvent.click(trigger);
      await waitFor(() => expect(isShown(panel)).toBe(true));
      await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(true);
    });
  },
});

/**
 * A controlled parent that keeps `isOpen` `false`: a click on the trigger
 * asks to open once, and the panel goes back to closed.
 */
export const ControlledRefusesOpen = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <Popover isOpen={false} onIsOpenChange={args.onIsOpenChange}>
      {PARTS}
    </Popover>
  ),
  play: async ({ args, canvasElement }) => {
    const trigger = readTrigger(canvasElement);
    const panel = readPanel(canvasElement);

    await userEvent.click(trigger);
    await waitFor(() => expect(args.onIsOpenChange).toHaveBeenCalledTimes(1));
    await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(true);
    await waitFor(() => expect(isShown(panel)).toBe(false));
    await new Promise(requestAnimationFrame);
    await expect(isShown(panel)).toBe(false);
    await expect(readGlyph(trigger)).toBe(MENU_GLYPH);
  },
});

/**
 * A controlled parent that keeps `isOpen` `true`: Escape asks to close once,
 * and the panel is shown again.
 */
export const ControlledRefusesClose = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <Popover isOpen onIsOpenChange={args.onIsOpenChange}>
      {PARTS}
    </Popover>
  ),
  play: async ({ args, canvasElement }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const panel = readPanel(canvasElement);
    await waitFor(() => expect(isShown(panel)).toBe(true));

    within(panel).getByRole('link', { name: 'About' }).focus();
    await commands.pressKey('Escape');
    await waitFor(() => expect(args.onIsOpenChange).toHaveBeenCalledTimes(1));
    await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(isShown(panel)).toBe(true));
    await waitFor(() =>
      expect(readGlyph(readTrigger(canvasElement))).toBe(X_GLYPH),
    );
  },
});

/**
 * A store from `usePopover` takes precedence over local state, so a button
 * elsewhere opens the panel, anchored to its trigger. Escape from inside
 * closes it and returns focus to the trigger. The store's `onIsOpenChange`
 * reports both changes. A store can't sit beside the root's own state.
 */
export const Store = meta.story({
  render: function Render(args) {
    const popover = usePopover({ onIsOpenChange: args.onIsOpenChange });
    return (
      <>
        <button type="button" onClick={popover.open}>
          Open from elsewhere
        </button>
        <Popover store={popover}>{PARTS}</Popover>
      </>
    );
  },
  play: async ({ args, canvasElement }) => {
    const commands = getBrowserCommands();
    const canvas = within(canvasElement);
    const trigger = readTrigger(canvasElement);
    const panel = readPanel(canvasElement);

    await expect(REJECTS_STORE_AND_STATE).toBe(true);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Open from elsewhere' }),
    );
    await waitFor(() => expect(isShown(panel)).toBe(true));
    await expectNear({
      actual: panel.getBoundingClientRect().top,
      expected:
        trigger.getBoundingClientRect().bottom + measureGap(canvasElement),
    });
    await expect(args.onIsOpenChange).toHaveBeenCalledTimes(1);
    await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(true);

    if (commands) {
      within(panel).getByRole('link', { name: 'About' }).focus();
      await commands.pressKey('Escape');
      await waitFor(() => expect(isShown(panel)).toBe(false));
      await waitFor(() => expect(trigger).toHaveFocus());
      await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false);
    }
  },
});

/**
 * A Button works as the trigger too. One with `isDisabled` stays focusable
 * and announced, but cancels its own click, so it doesn't open its panel by
 * click or Enter.
 */
export const ButtonTriggers = meta.story({
  render: () => (
    <>
      <Popover>
        <Popover.Trigger
          render={(props) => <Button {...props}>Options</Button>}
        />
        <Popover.Content>
          <p>Options content</p>
        </Popover.Content>
      </Popover>
      <Popover>
        <Popover.Trigger
          render={(props) => (
            <Button {...props} isDisabled>
              Unavailable
            </Button>
          )}
        />
        <Popover.Content>
          <p>Unavailable content</p>
        </Popover.Content>
      </Popover>
    </>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const readPanelAfter = (trigger: HTMLElement) =>
      readElement({
        description: 'the panel',
        node: trigger.nextElementSibling,
      });

    await step('A Button opens its panel', async () => {
      const trigger = canvas.getByRole('button', { name: 'Options' });
      await userEvent.click(trigger);
      await waitFor(() => expect(isShown(readPanelAfter(trigger))).toBe(true));
      await userEvent.click(trigger);
      await waitFor(() => expect(isShown(readPanelAfter(trigger))).toBe(false));
    });

    await step("An inoperable Button doesn't", async () => {
      const trigger = canvas.getByRole('button', { name: 'Unavailable' });
      const panel = readPanelAfter(trigger);

      await expect(trigger).toHaveAttribute('aria-disabled', 'true');
      canvas.getByRole('button', { name: 'Options' }).focus();
      await userEvent.tab();
      await expect(trigger).toHaveFocus();
      // Checked after each, so an open by one can't be undone by the other.
      await userEvent.keyboard('{Enter}');
      await new Promise(requestAnimationFrame);
      await expect(isShown(panel)).toBe(false);
      await userEvent.click(trigger);
      await new Promise(requestAnimationFrame);
      await expect(isShown(panel)).toBe(false);
    });
  },
});

/**
 * Every placement in a 1024px viewport, wider than 48rem, so each panel hugs
 * its content beside the trigger, `--dy-space-xs` away. `-start` aligns the
 * panel to the trigger's start edge, `-end` to its end edge, and the bare
 * value centers it.
 */
export const Placements = meta.story({
  decorators: [withFrame({ height: 640, width: 1024 })],
  render: () => (
    <div style={{ blockSize: '100vh', display: 'grid', placeItems: 'center' }}>
      {PLACEMENTS.map((placement) => (
        <Popover key={placement} placement={placement}>
          <Popover.Trigger
            render={renderNamedTrigger({
              name: placement,
              style: { gridArea: '1 / 1' },
            })}
          />
          <Popover.Content>
            <p>{`Panel ${placement}`}</p>
          </Popover.Content>
        </Popover>
      ))}
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const frameBody = await readFrameBody(canvasElement);
    const gap = measureGap(frameBody);

    for (const placement of PLACEMENTS) {
      await step(placement, async () => {
        const { panelRect, triggerRect } = await openFramed(
          readFramedPair({ frameBody, name: placement }),
        );
        const [side, alignment = 'center'] = placement.split('-');

        await expect(panelRect.width).toBeLessThan(1024 / 2);
        if (side === 'top') {
          await expectNear({
            actual: panelRect.bottom + gap,
            expected: triggerRect.top,
          });
        } else if (side === 'bottom') {
          await expectNear({
            actual: panelRect.top - gap,
            expected: triggerRect.bottom,
          });
        } else if (side === 'left') {
          await expectNear({
            actual: panelRect.right + gap,
            expected: triggerRect.left,
          });
        } else {
          await expectNear({
            actual: panelRect.left - gap,
            expected: triggerRect.right,
          });
        }

        const isVertical = side === 'top' || side === 'bottom';
        const panelStart = isVertical ? panelRect.left : panelRect.top;
        const panelEnd = isVertical ? panelRect.right : panelRect.bottom;
        const triggerStart = isVertical ? triggerRect.left : triggerRect.top;
        const triggerEnd = isVertical ? triggerRect.right : triggerRect.bottom;
        if (alignment === 'start') {
          await expectNear({ actual: panelStart, expected: triggerStart });
        } else if (alignment === 'end') {
          await expectNear({ actual: panelEnd, expected: triggerEnd });
        } else {
          await expectNear({
            actual: (panelStart + panelEnd) / 2,
            expected: (triggerStart + triggerEnd) / 2,
          });
        }
      });
    }
  },
});

/**
 * In a 320px viewport, below 48rem, the `top` and `bottom` placements fill
 * the viewport less the page gutter on each side and keep their gap from the
 * trigger, while `left` stays anchored beside it.
 */
export const Fill = meta.story({
  tags: ['test-only'],
  decorators: [withFrame({ height: 480, width: 320 })],
  render: () => (
    <div style={{ blockSize: '100vh', display: 'grid', placeItems: 'center' }}>
      {FILL_PLACEMENTS.map((placement) => (
        <Popover key={placement} placement={placement}>
          <Popover.Trigger
            render={renderNamedTrigger({
              name: placement,
              style: { gridArea: '1 / 1' },
            })}
          />
          <Popover.Content>
            <p>Panel</p>
          </Popover.Content>
        </Popover>
      ))}
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const frameBody = await readFrameBody(canvasElement);
    const gap = measureGap(frameBody);
    const gutter = measureToken({
      container: frameBody,
      token: '--dy-space-layout-page-inline',
    });

    await step('bottom-start fills below the trigger', async () => {
      const { panelRect, triggerRect } = await openFramed(
        readFramedPair({ frameBody, name: 'bottom-start' }),
      );
      await expectNear({ actual: panelRect.left, expected: gutter });
      await expectNear({ actual: panelRect.right, expected: 320 - gutter });
      await expectNear({
        actual: panelRect.top - gap,
        expected: triggerRect.bottom,
      });
    });

    await step('top-end fills above the trigger', async () => {
      const { panelRect, triggerRect } = await openFramed(
        readFramedPair({ frameBody, name: 'top-end' }),
      );
      await expectNear({ actual: panelRect.left, expected: gutter });
      await expectNear({ actual: panelRect.right, expected: 320 - gutter });
      await expectNear({
        actual: panelRect.bottom + gap,
        expected: triggerRect.top,
      });
    });

    await step('left stays anchored', async () => {
      const { panelRect, triggerRect } = await openFramed(
        readFramedPair({ frameBody, name: 'left' }),
      );
      await expectNear({
        actual: panelRect.right + gap,
        expected: triggerRect.left,
      });
      await expect(panelRect.left).toBeGreaterThan(gutter);
    });
  },
});

/**
 * A panel that would overflow the viewport flips: `bottom-start` on a trigger
 * at the bottom edge opens above it, and `right-start` on a trigger at the
 * inline end opens before it, each keeping its gap.
 */
export const Flip = meta.story({
  tags: ['test-only'],
  decorators: [withFrame({ height: 480, width: 1024 })],
  render: () => (
    <>
      <Popover placement="bottom-start">
        <Popover.Trigger
          render={renderNamedTrigger({
            name: 'bottom-edge',
            style: {
              insetBlockEnd: 0,
              insetInlineStart: '50%',
              position: 'fixed',
            },
          })}
        />
        <Popover.Content>
          <p>Panel</p>
        </Popover.Content>
      </Popover>
      <Popover placement="right-start">
        <Popover.Trigger
          render={renderNamedTrigger({
            name: 'inline-end-edge',
            style: {
              insetBlockStart: '50%',
              insetInlineEnd: 0,
              position: 'fixed',
            },
          })}
        />
        <Popover.Content>
          <p>Panel</p>
        </Popover.Content>
      </Popover>
    </>
  ),
  play: async ({ canvasElement, step }) => {
    const frameBody = await readFrameBody(canvasElement);
    const gap = measureGap(frameBody);

    await step('bottom-start flips above', async () => {
      const { panelRect, triggerRect } = await openFramed(
        readFramedPair({ frameBody, name: 'bottom-edge' }),
      );
      await expectNear({
        actual: panelRect.bottom + gap,
        expected: triggerRect.top,
      });
    });

    await step('right-start flips before the trigger', async () => {
      const { panelRect, triggerRect } = await openFramed(
        readFramedPair({ frameBody, name: 'inline-end-edge' }),
      );
      await expectNear({
        actual: panelRect.right + gap,
        expected: triggerRect.left,
      });
    });
  },
});

/**
 * In a right-to-left page, the placements are logical: `bottom-start` aligns
 * the panel to the trigger's right edge and extends it to the left, and
 * `left` is the inline start, so it opens on the trigger's right.
 */
export const RightToLeft = meta.story({
  tags: ['test-only'],
  decorators: [withFrame({ dir: 'rtl', height: 480, width: 1024 })],
  render: () => (
    <div style={{ blockSize: '100vh', display: 'grid', placeItems: 'center' }}>
      {RIGHT_TO_LEFT_PLACEMENTS.map((placement) => (
        <Popover key={placement} placement={placement}>
          <Popover.Trigger
            render={renderNamedTrigger({
              name: placement,
              style: { gridArea: '1 / 1' },
            })}
          />
          <Popover.Content>
            <p>لوحة</p>
          </Popover.Content>
        </Popover>
      ))}
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const frameBody = await readFrameBody(canvasElement);
    const gap = measureGap(frameBody);

    await step('bottom-start aligns to the right edge', async () => {
      const { panelRect, triggerRect } = await openFramed(
        readFramedPair({ frameBody, name: 'bottom-start' }),
      );
      await expectNear({
        actual: panelRect.right,
        expected: triggerRect.right,
      });
      // The panel is narrower than the trigger here, so its left edge differs.
      await expect(Math.abs(panelRect.left - triggerRect.left)).toBeGreaterThan(
        1,
      );
    });

    await step('left opens on the right', async () => {
      const { panelRect, triggerRect } = await openFramed(
        readFramedPair({ frameBody, name: 'left' }),
      );
      await expectNear({
        actual: panelRect.left - gap,
        expected: triggerRect.right,
      });
    });
  },
});

/**
 * In a 320px by 480px viewport with WCAG 1.4.12 text-spacing overrides, a
 * panel of many links stays inside the viewport and scrolls, so nothing is
 * cut off, and its links stay reachable.
 */
export const LongContent = meta.story({
  tags: ['test-only'],
  decorators: [withFrame({ css: TEXT_SPACING_CSS, height: 480, width: 320 })],
  render: () => (
    <Popover>
      <Popover.Trigger render={renderNamedTrigger({ name: 'menu' })} />
      <Popover.Content>
        <ul>
          {Array.from({ length: 40 }, (_, index) => {
            const label = `Link ${String(index + 1)}`;
            return (
              <li key={label}>
                <a href={`#${label}`}>{label}</a>
              </li>
            );
          })}
        </ul>
      </Popover.Content>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const frameBody = await readFrameBody(canvasElement);
    const pair = readFramedPair({ frameBody, name: 'menu' });
    const { panel } = pair;
    const { panelRect } = await openFramed(pair);

    await expect(readStyle({ cssProperty: 'overflow-y', element: panel })).toBe(
      'auto',
    );
    await expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight);
    await expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth);
    await expect(panelRect.bottom).toBeLessThanOrEqual(480);
    await expect(panelRect.right).toBeLessThanOrEqual(320);
    await expect(panelRect.left).toBeGreaterThanOrEqual(0);

    const lastLink = readElement({
      description: 'the last link',
      node: panel.querySelector('li:last-child a'),
    });
    lastLink.focus();
    await expect(lastLink.ownerDocument.activeElement).toBe(lastLink);
  },
});

/**
 * The panel's box: a `solid` transparent border, the gap from the trigger as
 * a margin on both sides of the axis facing it, none on the other axis, and
 * `overflow: auto`.
 */
export const Layout = meta.story({
  tags: ['test-only'],
  args: { defaultIsOpen: true, placement: 'right-start' },
  play: async ({ canvasElement }) => {
    const panel = readPanel(canvasElement);
    await waitFor(() => expect(isShown(panel)).toBe(true));
    const read = (cssProperty: string) =>
      readStyle({ cssProperty, element: panel });

    await expect(read('border-block-start-style')).toBe('solid');
    await expect(read('border-block-start-color')).toBe(TRANSPARENT);
    await expect(read('overflow-x')).toBe('auto');
    await expect(read('overflow-y')).toBe('auto');
    const gap = `${String(measureGap(canvasElement))}px`;
    await expect(read('margin-inline-start')).toBe(gap);
    await expect(read('margin-inline-end')).toBe(gap);
    await expect(read('margin-block-start')).toBe('0px');
    await expect(read('margin-block-end')).toBe('0px');
  },
});

/**
 * In forced-colors mode, the browser removes the panel's shadow and the
 * transparent border becomes a visible system color, so the panel keeps an
 * edge.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  args: { defaultIsOpen: true },
  play: async ({ canvasElement }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const panel = readPanel(canvasElement);
    await waitFor(() => expect(isShown(panel)).toBe(true));

    await commands.emulateMedia({ forcedColors: 'active' });
    try {
      await expect(
        readStyle({ cssProperty: 'border-block-start-color', element: panel }),
      ).not.toBe(TRANSPARENT);
    } finally {
      await commands.emulateMedia({ forcedColors: null });
    }
  },
});

/**
 * Popover has no motion: the panel appears and disappears with no transition
 * or animation, whatever the motion preference.
 */
export const NoMotion = meta.story({
  tags: ['test-only'],
  args: { defaultIsOpen: true },
  play: async ({ canvasElement }) => {
    const panel = readPanel(canvasElement);
    await waitFor(() => expect(isShown(panel)).toBe(true));

    await expect(
      readStyle({ cssProperty: 'transition-duration', element: panel }),
    ).toBe('0s');
    await expect(
      readStyle({ cssProperty: 'animation-name', element: panel }),
    ).toBe('none');
  },
});

/**
 * Native attributes merge onto the root and the panel. A consumer's `id` on
 * the root has no bearing on the panel's id, and the panel's own handlers run
 * beside Popover's. `className` and `style` aren't accepted, and the panel's
 * `id`, `popover` and `role` can't be set.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  render: () => (
    <Popover data-testid="popover" id="site-menu" title="Site menu">
      <Popover.Trigger render={renderMenuTrigger} />
      <Popover.Content
        aria-describedby="menu-hint"
        data-testid="panel"
        onKeyDown={(event) => {
          event.currentTarget.dataset.lastKey = event.key;
        }}
      >
        <p id="menu-hint">Site sections</p>
        {LINKS}
      </Popover.Content>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const trigger = readTrigger(canvasElement);
    const panel = readPanel(canvasElement);
    const root = readElement({
      description: 'the root',
      node: trigger.parentElement,
    });

    await expect(REJECTS_CLASS_NAME).toBe(true);
    await expect(REJECTS_PANEL_ATTRIBUTES).toBe(true);
    await expect(root).toHaveAttribute('id', 'site-menu');
    await expect(root).toHaveAttribute('data-testid', 'popover');
    await expect(root).toHaveAttribute('title', 'Site menu');
    await expect(panel.id).not.toBe('site-menu');
    await expect(trigger).toHaveAttribute('popovertarget', panel.id);
    await expect(panel).toHaveAttribute('data-testid', 'panel');
    await expect(panel).toHaveAttribute('aria-describedby', 'menu-hint');

    await userEvent.click(trigger);
    await waitFor(() => expect(isShown(panel)).toBe(true));
    within(panel).getByRole('link', { name: 'About' }).focus();
    await userEvent.keyboard('a');
    await expect(panel).toHaveAttribute('data-last-key', 'a');
  },
});

/**
 * A ref given to the root reaches its `<div>`, and one given to
 * `Popover.Content` reaches the panel.
 */
export const ForwardedRef = meta.story({
  tags: ['test-only'],
  render: () => (
    <Popover
      ref={(element) => {
        element?.setAttribute('data-root-ref', 'true');
      }}
    >
      <Popover.Trigger render={renderMenuTrigger} />
      <Popover.Content
        ref={(element) => {
          element?.setAttribute('data-panel-ref', 'true');
        }}
      >
        {LINKS}
      </Popover.Content>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const trigger = readTrigger(canvasElement);

    await expect(trigger.parentElement).toHaveAttribute(
      'data-root-ref',
      'true',
    );
    await expect(readPanel(canvasElement)).toHaveAttribute(
      'data-panel-ref',
      'true',
    );
  },
});

/**
 * Popover takes one `Popover.Trigger`, then one `Popover.Content`. A missing,
 * repeated or out-of-order part, text, a Fragment or any other element throws
 * in development, while `null` and booleans are skipped. A part outside a
 * Popover throws an error naming Popover.
 */
export const ChildValidation = meta.story({
  tags: ['test-only'],
  play: async ({ step }) => {
    const trigger = VALIDATION_TRIGGER;
    const content = VALIDATION_CONTENT;

    for (const [name, children] of INVALID_CHILDREN) {
      await step(`${name} throws`, async () => {
        await expect(() =>
          renderToString(<Popover>{children}</Popover>),
        ).toThrow('[@dy-react/popover]');
      });
    }

    await step('null and booleans are skipped', async () => {
      await expect(() =>
        renderToString(
          <Popover>
            {null}
            {trigger}
            {false}
            {content}
            {true}
          </Popover>,
        ),
      ).not.toThrow();
    });

    await step('A part outside a Popover throws', async () => {
      await expect(() => renderToString(trigger)).toThrow('Popover');
      await expect(() => renderToString(content)).toThrow('Popover');
    });
  },
});

/**
 * Every variant Figma's facts describe, compared with the rendered styles:
 * the closed popover, and the open one, whose panel shows. It proves which
 * tokens render where, including the trigger's, which the IconButton applies.
 * Layout and behavior rest on the other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: () => (
    <>
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        return (
          <Popover
            key={key}
            data-conformance={key}
            defaultIsOpen={
              getConformanceAxis({
                axes,
                name: 'open',
                options: OPEN_STATES,
              }) === 'true'
            }
            placement={getConformanceAxis({
              axes,
              name: 'placement',
              options: PLACEMENTS,
            })}
          >
            <Popover.Trigger render={renderMenuTrigger} />
            <Popover.Content>
              <p>Placeholder</p>
            </Popover.Content>
          </Popover>
        );
      })}
    </>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(
        [...canvasElement.querySelectorAll('[popover]')].some(isShown),
      ).toBe(true),
    );
    const failures = await checkConformance({
      canvasElement,
      cases: CONFORMANCE_CASES,
    });

    await expect(failures ?? []).toEqual([]);
  },
});
