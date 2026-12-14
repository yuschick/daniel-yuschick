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
  readStyle,
} from '@package-internal/utils/storybook';
import type { ConformanceLayers } from '@package-internal/utils/storybook';
import facts from '@package-specs/callout/callout.facts.json';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef } from 'react';
import { expect, userEvent } from 'storybook/test';

import {
  CheckIcon,
  CircleAlertIcon,
  InfoIcon,
  TriangleAlertIcon,
} from '@dy/icons/react';

import { Anchor } from '../Anchor';
import { Heading } from '../Heading';
import type { IconComponent } from '../Icon';
import { Icon } from '../Icon';
import { Typography } from '../Typography';
import { Callout } from './Callout';
import type { CalloutProps } from './Callout.types';

const CALLOUT_INTENTS = [
  'notice',
  'attention',
  'positive',
  'negative',
] as const satisfies readonly NonNullable<CalloutProps['intent']>[];

type CalloutIntent = (typeof CALLOUT_INTENTS)[number];

const INTENT_ICONS = {
  attention: TriangleAlertIcon,
  negative: CircleAlertIcon,
  notice: InfoIcon,
  positive: CheckIcon,
} satisfies Record<CalloutIntent, IconComponent>;

// Text that says what each intent is, because the color and icon aren't enough.
const INTENT_MESSAGES = {
  attention: {
    text: 'The API it describes changes in React 20.',
    title: 'This article is out of date',
  },
  negative: {
    text: 'Check your connection, then send it again.',
    title: 'Your message didn’t send',
  },
  notice: {
    text: 'It now covers container queries.',
    title: 'This article was updated in December 2026',
  },
  positive: {
    text: 'I’ll reply within two working days.',
    title: 'Your message made it',
  },
} satisfies Record<CalloutIntent, { text: string; title: string }>;

const COLOR_SCHEMES = ['light', 'dark'] as const;
const FOCUS_TITLE = 'Your request made it';

/** The container widths on either side of the query, which switches at 30rem. */
const WIDE_WIDTH = '31rem';
const NARROW_WIDTH = '29rem';

const LONG_TEXT =
  'It now covers container queries, logical properties and forced colors, with an example of each and a note on which browsers support it.';
const LONG_WORD =
  'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz';

/** The tangent of Figma's 18.2deg, the panel's lean per pixel of height (D5). */
const PANEL_LEAN = Math.tan((18.2 * Math.PI) / 180);

/** The type Callout extends, for the props table (TS-01, D8). */
const HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLDivElement>, 'aria-atomic' | 'aria-busy' | 'aria-live' | 'aria-relevant' | 'children' | 'dangerouslySetInnerHTML' | 'role' | 'tabIndex'>";

const renderMessage = (intent: CalloutIntent) => (
  <>
    <Typography weight="strong">{INTENT_MESSAGES[intent].title}</Typography>
    <Typography>{INTENT_MESSAGES[intent].text}</Typography>
  </>
);

/** A frame's auto layout fields, for the layers whose layout has no token. */
const AUTO_LAYOUT_FIELDS = [
  'alignCounter',
  'alignPrimary',
  'itemSpacing',
  'layoutMode',
  'paddingBottom',
  'paddingLeft',
  'paddingRight',
  'paddingTop',
];

// Computed keys, because the naming rule reads a literal one that holds "Icon"
// as a component's name.
const ICON_LAYER = 'root/1:Icon (aria-hidden)';
const GLYPH_PART = ':scope > :nth-child(2) svg';

const CONTENT_PART = ':scope > :nth-child(3)';

/** Figma's root padding that has a token, which the content carries (D3). */
const CONTENT_SPACE_FIELDS = {
  paddingBottom: 'padding-block-end',
  paddingRight: 'margin-inline-end',
};

const CONFORMANCE_LAYERS: ConformanceLayers = {
  root: {
    fields: {
      ...CONTENT_SPACE_FIELDS,
      fill: CONFORMANCE_BOX_FIELDS.fill,
      radius: CONFORMANCE_BOX_FIELDS.radius,
      stroke: CONFORMANCE_BOX_FIELDS.stroke,
      strokeWidth: CONFORMANCE_BOX_FIELDS.strokeWidth,
    },
    // alignCounter, alignPrimary, itemSpacing and layoutMode: the root is a
    // block with two positioned children and one in flow (Anatomy, D2).
    // paddingLeft and paddingTop: unbound in one of the two widths, where they
    // hold the panel's size too. ContainerWidths checks both (D10).
    // width: Figma's specimen frames, since the root fills its parent (D3, D4).
    ignored: [
      'alignCounter',
      'alignPrimary',
      'itemSpacing',
      'layoutMode',
      'paddingLeft',
      'paddingTop',
      'width',
    ],
    part: 'root',
  },
  'root/0:Angled panel (aria-hidden)': {
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    // x and y: raw zeros, checked by ContainerWidths (Anatomy).
    ignored: ['x', 'y'],
    part: ':scope > :nth-child(1)',
  },
  [ICON_LAYER]: {
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    // x and y: unbound in Figma, they take their tokens from D10, checked by
    // ContainerWidths.
    ignored: ['x', 'y'],
    part: ':scope > :nth-child(2)',
  },
  [`${ICON_LAYER}/0:Glyph`]: {
    fields: { fill: 'fill' },
    none: { fill: 'none' },
    // height and width: the Icon's own SVG geometry (D13).
    ignored: ['height', 'width'],
    part: GLYPH_PART,
  },
  [`${ICON_LAYER}/0:Glyph/0:Vector`]: {
    fields: { fill: 'fill', stroke: 'stroke' },
    none: { fill: 'none' },
    // height and width: the Icon's own SVG geometry (D13).
    ignored: ['height', 'width'],
    part: `${GLYPH_PART} > :first-child`,
  },
  'root/2:Content': {
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    // itemSpacing: a margin between the children, checked by Default (D6).
    // The rest: a block, whose spacing Figma has on the root (D3).
    ignored: AUTO_LAYOUT_FIELDS,
    part: CONTENT_PART,
  },
  'root/2:Content/0:Typography': {
    fields: {},
    // Every field: Figma's sample content, which the consumer brings (D9).
    ignored: [...AUTO_LAYOUT_FIELDS, 'fill'],
    part: CONTENT_PART,
  },
  'root/2:Content/0:Typography/0:Label': {
    // Callout sets the sample text's color and nothing else of its type (D9).
    fields: { fill: 'color' },
    ignored: [
      'fontFamily',
      'fontSize',
      'fontStyle',
      'letterSpacing',
      'lineHeight',
      'textStyle',
    ],
    part: 'root',
  },
  'root/2:Content/1:Typography': {
    fields: {},
    // Every field: Figma's sample content, which the consumer brings (D9).
    ignored: [...AUTO_LAYOUT_FIELDS, 'fill'],
    part: CONTENT_PART,
  },
  'root/2:Content/1:Typography/0:Label': {
    // Callout sets the sample text's color and nothing else of its type (D9).
    fields: { fill: 'color' },
    ignored: [
      'fontFamily',
      'fontSize',
      'fontStyle',
      'letterSpacing',
      'lineHeight',
      'textStyle',
    ],
    part: 'root',
  },
};

const DERIVED_CASES = deriveConformanceCases({
  // Only the variant axes have a default: the slot property is `children`.
  facts: {
    ...facts.payload,
    properties: {
      intent: facts.payload.properties.intent,
      width: facts.payload.properties.width,
    },
  },
  layers: CONFORMANCE_LAYERS,
});

// The root's padding is on its content, because only the root's children can
// answer to its width (D3).
const CONFORMANCE_CASES = {
  ...DERIVED_CASES,
  cases: DERIVED_CASES.cases.map((testCase) =>
    Object.values(CONTENT_SPACE_FIELDS).includes(testCase.cssProperty)
      ? { ...testCase, part: CONTENT_PART }
      : testCase,
  ),
};

/** Figma's specimen widths, one on either side of the query (D3). */
const CONFORMANCE_WIDTHS: Record<string, string> = {
  narrow: '342px',
  wide: '640px',
};

// These only compile while `CalloutProps` rejects what would restyle a Callout,
// make it a live region, give it another role or make it a tab stop (D8).
const REJECTS_ATTRIBUTES: Extract<
  keyof CalloutProps,
  | 'aria-atomic'
  | 'aria-busy'
  | 'aria-live'
  | 'aria-relevant'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'style'
> extends never
  ? true
  : false = true;
const REJECTS_ROLES: Exclude<
  CalloutProps['role'],
  'group' | undefined
> extends never
  ? true
  : false = true;
const REJECTS_TAB_INDEXES: Exclude<
  CalloutProps['tabIndex'],
  -1 | undefined
> extends never
  ? true
  : false = true;

const readElement = (node: Element | null | undefined): HTMLElement => {
  if (!(node instanceof HTMLElement)) {
    throw new Error('Expected an element.');
  }
  return node;
};

/** The three elements inside a Callout, in order (Anatomy). */
const readParts = (root: HTMLElement) => ({
  content: readElement(root.children[2]),
  icon: readElement(root.children[1]),
  panel: readElement(root.children[0]),
});

const readPixels = (element: Element, cssProperty: string) =>
  Number.parseFloat(readStyle({ cssProperty, element }));

/** A length in `rem`, in pixels at the page's current root font size. */
const toPixels = (rem: number) =>
  rem * readPixels(document.documentElement, 'font-size');

/** The root's padding box, which its positioned children are placed in. */
const readInnerRect = (root: HTMLElement) => {
  const { bottom, left, right, top } = root.getBoundingClientRect();
  const border = readPixels(root, 'border-block-start-width');
  return {
    bottom: bottom - border,
    left: left + border,
    right: right - border,
    top: top + border,
  };
};

/** Every line of text in an element, measured by its glyphs' boxes. */
const readTextRects = (element: HTMLElement) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  return [...range.getClientRects()];
};

/** Nothing the root clips: each line of text is inside its padding box. */
const expectTextInside = async (root: HTMLElement) => {
  const inner = readInnerRect(root);
  const rects = readTextRects(readParts(root).content);

  await expect(rects.length).toBeGreaterThan(0);
  for (const rect of rects) {
    await expect(rect.left).toBeGreaterThanOrEqual(inner.left);
    await expect(rect.right).toBeLessThanOrEqual(inner.right);
    await expect(rect.top).toBeGreaterThanOrEqual(inner.top);
    await expect(rect.bottom).toBeLessThanOrEqual(inner.bottom);
  }
};

/**
 * The icon ends inside the panel: above its block end, and before its angled
 * edge at that height. `skewX` turns around the panel's top, so its bounding
 * box's right side is its inline end at the block start, left to right.
 */
const expectIconInsidePanel = async (root: HTMLElement) => {
  const { icon, panel } = readParts(root);
  const iconRect = icon.getBoundingClientRect();
  const panelRect = panel.getBoundingClientRect();
  const iconEnd = iconRect.bottom - panelRect.top;

  await expect(iconRect.bottom).toBeLessThanOrEqual(panelRect.bottom);
  await expect(iconRect.right).toBeLessThanOrEqual(
    panelRect.right - iconEnd * PANEL_LEAN,
  );
};

const expectWideLayout = async (root: HTMLElement) => {
  const { panel } = readParts(root);

  await expect(readPixels(panel, 'block-size')).toBeCloseTo(
    root.clientHeight,
    0,
  );
  await expect(readPixels(panel, 'inline-size')).toBeCloseTo(toPixels(6.5), 1);
};

const expectNarrowLayout = async (root: HTMLElement) => {
  const { panel } = readParts(root);

  await expect(readPixels(panel, 'block-size')).toBeCloseTo(toPixels(3), 1);
  await expect(readPixels(panel, 'inline-size')).toBeCloseTo(toPixels(7.5), 1);
};

const meta = {
  title: 'Components/Callout',
  component: Callout,
  args: {
    children: renderMessage('notice'),
  },
  argTypes: {
    children: createArgType({
      description:
        'The message: a short title and a sentence or two, as Typography, Heading and inline Anchors at their default `intent`. Required.',
      type: 'React.ReactNode',
    }),
    intent: createArgType({
      defaultValue: 'notice',
      description:
        'What kind of message it is, which sets the colors and the icon. Neither reaches everyone, so the text has to say it too: "Your message didn’t send", not "Problem".',
      options: CALLOUT_INTENTS,
      type: 'Intent',
    }),
    ref: createArgType({
      description:
        'A ref to the root `<div>`, for moving focus to it once it has `tabIndex={-1}`.',
      type: 'React.Ref<HTMLDivElement>',
    }),
    role: createArgType({
      control: false,
      description:
        'Only for moving focus to the Callout. `aria-labelledby` and `aria-label` need it, because a plain `<div>` can’t have a name.',
      options: ['group'],
      type: "'group'",
    }),
    tabIndex: createArgType({
      control: false,
      description:
        'Only for moving focus to the Callout, which is never a tab stop.',
      options: ['-1'],
      type: '-1',
    }),
    ...createAdditionalTableGroups({ htmlAttributes: HTML_ATTRIBUTES }),
  },
  parameters: {
    docs: {
      description: {
        component: `A message set apart from the text around it: an article update, a note or the result of an action.

\`\`\`tsx
import { Callout, Typography } from '@dy/react';

<Callout intent="positive">
  <Typography weight="strong">Your message made it</Typography>
  <Typography>I’ll reply within two working days.</Typography>
</Callout>
\`\`\`

## Writing the message

- **Say it in words.** \`intent\` sets the colors and the icon, which reach nobody who can't see them. Callout adds no hidden text for it, so write "Your message didn’t send", not "Problem".
- **Keep it short:** a title and a sentence or two, with one Callout per topic. Several in a row stop standing out.
- **Write the title as a Typography with \`weight="strong"\`,** or as a Heading when it starts a section.
- **Use only Typography, Heading and an inline Anchor inside it, each at its default \`intent\`.** Those are the colors checked for contrast on these surfaces, so don't use any other intent or component there.
- **Put a link inside for anything that navigates,** as \`<Anchor variant="inline">\`. Callout itself isn't a control.

Don't use it for a form field's error, which belongs to the field, or for a quote.

## After an action

Callout isn't a live region. A live region has to be in the page before its content changes, and a Callout usually arrives with its content. So whatever renders one after an action either announces it with \`useAnnouncer\` or moves focus to it.

To move focus, pass \`ref\`, \`role="group"\`, \`aria-labelledby\` with the title's \`id\`, and \`tabIndex={-1}\`, then call \`focus()\`:

\`\`\`tsx
const resultRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  if (isSent) {
    resultRef.current?.focus();
  }
}, [isSent]);

<Callout
  aria-labelledby="result-title"
  intent="positive"
  ref={resultRef}
  role="group"
  tabIndex={-1}
>
  <Typography id="result-title" weight="strong">
    Your message made it
  </Typography>
  <Typography>I’ll reply within two working days.</Typography>
</Callout>
\`\`\`

\`aria-label\` and \`aria-labelledby\` need the role, because ARIA doesn't allow a name on a plain \`<div>\`.

## Layout

Callout fills its parent and switches layout on its own width: the panel is beside the message, or above it below 30rem. The parent has to have a width of its own. One that takes its width from its content, such as an inline-block, gives the Callout none. Callout has no margin, so the space around it comes from your layout.`,
      },
    },
  },
} satisfies Meta<typeof Callout>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Callout in its bare minimum use and default state: the `notice` intent in the
 * wide layout, holding a title and a sentence. It's a plain `<div>` with no
 * role, name, `tabindex` or `aria-live`, and its panel and icon are hidden from
 * assistive technology. The sentence is a small space below the title.
 */
export const Default: Story = {
  render: (args) => (
    <div style={{ inlineSize: '40rem' }}>
      <Callout {...args} data-testid="default" />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const root = canvas.getByTestId('default');
    const { content, icon, panel } = readParts(root);

    await expect(REJECTS_ATTRIBUTES).toBe(true);
    await expect(REJECTS_ROLES).toBe(true);
    await expect(REJECTS_TAB_INDEXES).toBe(true);
    await expect(root.tagName).toBe('DIV');
    await expect(root.children).toHaveLength(3);
    for (const attribute of [
      'role',
      'aria-label',
      'aria-labelledby',
      'aria-live',
      'tabindex',
    ]) {
      await expect(root).not.toHaveAttribute(attribute);
    }
    await expect(panel).toHaveAttribute('aria-hidden', 'true');
    await expect(panel).toBeEmptyDOMElement();
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(content).not.toHaveAttribute('aria-hidden');
    await expect(content).toHaveTextContent(INTENT_MESSAGES.notice.title);

    const [title, text] = [...content.children];
    await expect(readPixels(readElement(title), 'margin-block-start')).toBe(0);
    await expect(readPixels(readElement(text), 'margin-block-start')).toBe(
      measureToken({ container: canvasElement, token: '--dy-space-2xs' }),
    );
    await expectWideLayout(root);
    await expectIconInsidePanel(root);
  },
};

/**
 * Every intent, in light and dark mode, with text that says what each one is.
 * Each has its own fill, and its own icon on a panel the color of its border.
 * axe checks the text's contrast.
 */
export const Intents: Story = {
  render: () => (
    <>
      <div style={{ display: 'none' }}>
        {CALLOUT_INTENTS.map((intent) => (
          <span key={intent} data-testid={`glyph-${intent}`}>
            <Icon icon={INTENT_ICONS[intent]} />
          </span>
        ))}
      </div>
      {COLOR_SCHEMES.map((colorScheme) => (
        <div
          key={colorScheme}
          style={{
            backgroundColor: 'var(--dy-color-surface-page)',
            colorScheme,
            display: 'grid',
            gap: 'var(--dy-space-m)',
            padding: 'var(--dy-space-m)',
          }}
        >
          {CALLOUT_INTENTS.map((intent) => (
            <Callout
              key={intent}
              data-testid={`${colorScheme}-${intent}`}
              intent={intent}
            >
              {renderMessage(intent)}
            </Callout>
          ))}
        </div>
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    for (const colorScheme of COLOR_SCHEMES) {
      const fills = new Set<string>();

      for (const intent of CALLOUT_INTENTS) {
        const root = canvas.getByTestId(`${colorScheme}-${intent}`);
        const { icon, panel } = readParts(root);
        const glyph = canvas.getByTestId(`glyph-${intent}`);

        fills.add(
          readStyle({ cssProperty: 'background-color', element: root }),
        );
        await expect(icon.querySelector('svg')?.innerHTML).toBe(
          glyph.querySelector('svg')?.innerHTML,
        );
        await expect(
          readStyle({ cssProperty: 'background-color', element: panel }),
        ).toBe(
          readStyle({ cssProperty: 'border-block-start-color', element: root }),
        );
      }

      await expect(fills.size).toBe(CALLOUT_INTENTS.length);
    }
  },
};

/**
 * One Callout in a 31rem container and one in a 29rem container, either side of
 * the 30rem the layout switches at. In the wide one the panel is beside the
 * message and as tall as the Callout. In the narrow one it's a strip above the
 * message, with the icon centered in it.
 */
export const ContainerWidths: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {[WIDE_WIDTH, NARROW_WIDTH].map((inlineSize) => (
        <div key={inlineSize} style={{ inlineSize }}>
          <Callout data-testid={inlineSize}>{renderMessage('notice')}</Callout>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const wide = canvas.getByTestId(WIDE_WIDTH);
    const narrow = canvas.getByTestId(NARROW_WIDTH);
    const measure = (token: string) =>
      measureToken({ container: canvasElement, token });
    const spaceM = measure('--dy-space-m');
    const spaceL = measure('--dy-space-l');
    const layouts = [
      {
        blockEnd: spaceM,
        blockStart: spaceM,
        iconStart: spaceM,
        inlineStart: toPixels(6.5) + spaceM,
        root: wide,
      },
      {
        blockEnd: spaceL,
        blockStart: toPixels(3) + spaceM,
        iconStart: measure('--dy-space-xs'),
        inlineStart: spaceL,
        root: narrow,
      },
    ];

    await expectWideLayout(wide);
    await expectNarrowLayout(narrow);

    for (const {
      blockEnd,
      blockStart,
      iconStart,
      inlineStart,
      root,
    } of layouts) {
      const { content, icon, panel } = readParts(root);
      const inner = readInnerRect(root);
      const iconRect = icon.getBoundingClientRect();
      const panelRect = panel.getBoundingClientRect();
      const first = readElement(content.firstElementChild);
      const last = readElement(content.lastElementChild);
      const firstRect = first.getBoundingClientRect();

      // Where the content starts and ends, and the space around it.
      await expect(firstRect.left - inner.left).toBeCloseTo(inlineStart, 1);
      await expect(inner.right - firstRect.right).toBeCloseTo(spaceL, 1);
      await expect(firstRect.top - inner.top).toBeCloseTo(blockStart, 1);
      await expect(
        inner.bottom - last.getBoundingClientRect().bottom,
      ).toBeCloseTo(blockEnd, 1);

      // The panel starts at the border's inner edge, so the two read as one.
      await expect(panelRect.top).toBeCloseTo(inner.top, 1);
      await expect(readPixels(panel, 'inset-inline-start')).toBe(0);

      await expect(iconRect.left - inner.left).toBeCloseTo(spaceL, 1);
      await expect(iconRect.top - inner.top).toBeCloseTo(iconStart, 1);
      await expect(iconRect.height).toBeCloseTo(
        measure('--dy-size-icon-xl'),
        1,
      );
      await expectIconInsidePanel(root);
    }
  },
};

/**
 * Beside another item in a flex row, a Callout fills the space that's left. It
 * doesn't shrink to nothing, although the browser ignores its content's width.
 */
export const InFlexRow: Story = {
  render: () => (
    <div
      data-testid="row"
      style={{
        alignItems: 'start',
        display: 'flex',
        gap: 'var(--dy-space-m)',
        inlineSize: '40rem',
      }}
    >
      <Callout data-testid="flex-item">{renderMessage('notice')}</Callout>
      <div data-testid="sibling" style={{ flex: 'none' }}>
        <Typography>1 of 3</Typography>
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const root = canvas.getByTestId('flex-item');
    const { width } = root.getBoundingClientRect();

    await expect(width).toBeCloseTo(
      canvas.getByTestId('row').getBoundingClientRect().width -
        canvas.getByTestId('sibling').getBoundingClientRect().width -
        measureToken({ container: canvasElement, token: '--dy-space-m' }),
      1,
    );
    await expectTextInside(root);
  },
};

/**
 * In a right-to-left page, in both layouts, the panel and the icon are on the
 * right, and the panel's edge leans the other way, so it never reaches the
 * text.
 */
export const RightToLeft: Story = {
  render: () => (
    <div
      dir="rtl"
      lang="ar"
      style={{ display: 'grid', gap: 'var(--dy-space-m)' }}
    >
      {[WIDE_WIDTH, NARROW_WIDTH].map((inlineSize) => (
        <div key={inlineSize} style={{ inlineSize }}>
          <Callout data-testid={`rtl-${inlineSize}`} intent="positive">
            <Typography weight="strong">وصلت رسالتك</Typography>
            <Typography>سأرد عليك خلال يومي عمل.</Typography>
          </Callout>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const wide = canvas.getByTestId(`rtl-${WIDE_WIDTH}`);
    const narrow = canvas.getByTestId(`rtl-${NARROW_WIDTH}`);

    await expectWideLayout(wide);
    await expectNarrowLayout(narrow);

    for (const root of [wide, narrow]) {
      const { content, icon, panel } = readParts(root);
      const inner = readInnerRect(root);
      const panelRect = panel.getBoundingClientRect();
      const message = readElement(content.firstElementChild);
      const messageRect = message.getBoundingClientRect();

      // The angled edge leans right, so the box's left side is the panel's
      // inline end at its block start, and its inline size away is its start.
      await expect(
        panelRect.left + readPixels(panel, 'inline-size'),
      ).toBeCloseTo(inner.right, 1);
      await expect(icon.getBoundingClientRect().right).toBeLessThan(
        inner.right,
      );
      await expect(icon.getBoundingClientRect().left).toBeGreaterThan(
        panelRect.left,
      );
      await expect(
        messageRect.right <= panelRect.left ||
          messageRect.top >= panelRect.bottom,
      ).toBe(true);
      await expectTextInside(root);
    }
  },
};

/**
 * Text passed straight to a Callout stays one line, with its link and its
 * emphasis in the sentence rather than split into blocks. It takes the default
 * text color, whatever its parent's is.
 */
export const PlainText: Story = {
  render: () => (
    <div
      style={{
        color: 'var(--dy-color-text-brand)',
        font: 'var(--dy-font-weight-regular) var(--dy-font-size-body-m) / var(--dy-font-line-height-default) var(--dy-font-family-body)',
        inlineSize: '40rem',
      }}
    >
      <Callout data-testid="plain-text">
        Read <em>the new one</em> in{' '}
        <Anchor href="#archive" variant="inline">
          the archive
        </Anchor>
        .
      </Callout>
      <p
        data-testid="default-color"
        hidden
        style={{ color: 'var(--dy-color-text-default)' }}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('plain-text');
    const { content } = readParts(root);

    await expect(
      content.getBoundingClientRect().height -
        readPixels(content, 'padding-block-start') -
        readPixels(content, 'padding-block-end'),
    ).toBeLessThan(readPixels(content, 'line-height') * 1.5);
    await expect(readStyle({ cssProperty: 'color', element: root })).toBe(
      readStyle({
        cssProperty: 'color',
        element: canvas.getByTestId('default-color'),
      }),
    );
  },
};

/**
 * A section's note: its title is a Heading, and the link is an inline Anchor. A
 * keyboard reaches the link and never the Callout, and the link's focus ring
 * has room inside the Callout, which clips what leaves it.
 */
export const HeadingAndLink: Story = {
  render: () => (
    <div style={{ inlineSize: '40rem' }}>
      <Callout data-testid="heading-and-link" intent="attention">
        <Heading as="h2" size="xs">
          This article is out of date
        </Heading>
        <Typography>
          <Anchor href="#new-article" variant="inline">
            The new article
          </Anchor>{' '}
          covers the current API.
        </Typography>
      </Callout>
    </div>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('heading-and-link');
    const link = canvas.getByRole('link', { name: 'The new article' });

    await expect(
      canvas.getByRole('heading', { level: 2, name: /out of date/ }),
    ).toBeVisible();
    await userEvent.tab();
    await expect(link).toHaveFocus();

    const inner = readInnerRect(root);
    const linkRect = link.getBoundingClientRect();
    const ring =
      readPixels(link, 'outline-width') + readPixels(link, 'outline-offset');

    await expect(ring).toBeGreaterThan(0);
    await expect(linkRect.left - ring).toBeGreaterThan(inner.left);
    await expect(linkRect.right + ring).toBeLessThan(inner.right);
    await expect(linkRect.top - ring).toBeGreaterThan(inner.top);
    await expect(linkRect.bottom + ring).toBeLessThan(inner.bottom);
  },
};

/**
 * After an action, focus moves to the Callout through its `ref`. It's a group
 * named by its title, with the standard focus ring. It's never a tab stop: Tab
 * goes past it, from the button before it to the button after it.
 */
export const MovesFocus: Story = {
  render: function Render() {
    const internalResultRef = useRef<HTMLDivElement>(null);
    return (
      <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
        <button
          type="button"
          onClick={() => {
            internalResultRef.current?.focus();
          }}
        >
          Send
        </button>
        <Callout
          aria-labelledby="callout-focus-title"
          intent="positive"
          ref={internalResultRef}
          role="group"
          tabIndex={-1}
        >
          <Typography id="callout-focus-title" weight="strong">
            {FOCUS_TITLE}
          </Typography>
          <Typography>I’ll reply within two working days.</Typography>
        </Callout>
        <button type="button">After</button>
      </div>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const before = canvas.getByRole('button', { name: 'Send' });
    const after = canvas.getByRole('button', { name: 'After' });
    const root = canvas.getByRole('group', { name: FOCUS_TITLE });
    const readOutlineStyle = () =>
      readStyle({ cssProperty: 'outline-style', element: root });

    await expect(readOutlineStyle()).toBe('none');

    before.focus();
    await userEvent.tab();
    await expect(after).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(before).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await expect(root).toHaveFocus();
    await expect(readOutlineStyle()).toBe('solid');
    await expect(readPixels(root, 'outline-width')).toBe(
      measureToken({
        container: canvasElement,
        token: '--dy-border-width-focus',
      }),
    );
    await expect(readPixels(root, 'outline-offset')).toBe(
      measureToken({ container: canvasElement, token: '--dy-space-2xs' }),
    );

    const probe = document.createElement('div');
    probe.style.color = 'var(--dy-color-border-focus)';
    canvasElement.append(probe);
    const focusColor = readStyle({ cssProperty: 'color', element: probe });
    probe.remove();
    await expect(
      readStyle({ cssProperty: 'outline-color', element: root }),
    ).toBe(focusColor);

    await userEvent.tab();
    await expect(after).toHaveFocus();
    await expect(readOutlineStyle()).toBe('none');
  },
};

/**
 * Other native attributes, such as `id`, `lang` and `aria-describedby`, reach
 * the root `<div>`.
 */
export const NativeAttributes: Story = {
  render: () => (
    <>
      <Callout
        aria-describedby="callout-description"
        data-testid="native-attributes"
        id="callout-update"
        lang="fi"
      >
        <Typography>Artikkeli päivitettiin joulukuussa.</Typography>
      </Callout>
      <p id="callout-description">An update, in Finnish</p>
    </>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('native-attributes');

    await expect(root).toHaveAttribute('id', 'callout-update');
    await expect(root).toHaveAttribute('lang', 'fi');
    await expect(root).toHaveAttribute(
      'aria-describedby',
      'callout-description',
    );
  },
};

/**
 * A ref given to Callout reaches the root `<div>`.
 */
export const ForwardedRef: Story = {
  render: (args) => {
    const calloutRef = (element: HTMLDivElement | null) => {
      element?.setAttribute('data-ref-attached', 'true');
    };
    return <Callout {...args} data-testid="forwarded-ref" ref={calloutRef} />;
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId('forwarded-ref')).toHaveAttribute(
      'data-ref-attached',
      'true',
    );
  },
};

/**
 * Forced colors replace both fills, so the panel disappears. The border still
 * draws the box, and the icon still shows, in a color that isn't the
 * background's.
 */
export const ForcedColors: Story = {
  render: (args) => <Callout {...args} data-testid="forced-colors" />,
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('forced-colors');
    const { icon } = readParts(root);
    const glyph = icon.querySelector('svg > *');
    if (!glyph) {
      throw new Error('Expected a glyph.');
    }

    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    await commands.emulateMedia({ forcedColors: 'active' });
    try {
      const background = readStyle({
        cssProperty: 'background-color',
        element: root,
      });

      await expect(readStyle({ cssProperty: 'color', element: icon })).not.toBe(
        background,
      );
      await expect(
        readStyle({ cssProperty: 'stroke', element: glyph }),
      ).not.toBe(background);
      await expect(
        readStyle({ cssProperty: 'border-block-start-color', element: root }),
      ).not.toBe(background);
    } finally {
      await commands.emulateMedia({ forcedColors: null });
    }
  },
};

/**
 * When the root font size doubles, a Callout in a 640px container goes from the
 * wide layout to the narrow one and grows with its text. Nothing is clipped, and
 * the icon stays inside the panel before and after.
 */
export const TextResize: Story = {
  render: (args) => (
    <div style={{ inlineSize: '640px' }}>
      <Callout {...args} data-testid="text-resize" />
    </div>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('text-resize');
    const rootStyle = document.documentElement.style;
    const originalFontSize = rootStyle.fontSize;
    const defaultFontSize = toPixels(1);

    await expectWideLayout(root);
    await expectIconInsidePanel(root);
    await expectTextInside(root);
    const blockSize = root.getBoundingClientRect().height;

    rootStyle.fontSize = `${String(defaultFontSize * 2)}px`;
    try {
      await expect(toPixels(1)).toBe(defaultFontSize * 2);
      await expectNarrowLayout(root);
      await expectIconInsidePanel(root);
      await expectTextInside(root);
      await expect(root.getBoundingClientRect().height).toBeGreaterThan(
        blockSize,
      );
    } finally {
      rootStyle.fontSize = originalFontSize;
    }
  },
};

/**
 * In a 320px container, with the WCAG 1.4.12 text-spacing overrides applied, a
 * long sentence and one long unbroken word both wrap inside the Callout.
 */
export const Reflow: Story = {
  render: () => (
    <div data-text-spacing="true" style={{ inlineSize: '320px' }}>
      <Callout data-testid="reflow">
        <Typography weight="strong">{LONG_WORD}</Typography>
        <Typography>{LONG_TEXT}</Typography>
        {LONG_WORD}
      </Callout>
    </div>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('reflow');
    // WCAG 1.4.12's overrides, applied the way a user style sheet would. They're
    // scoped to this story, because every story shares the Documentation page.
    const textSpacing = document.createElement('style');
    textSpacing.textContent = `[data-text-spacing="true"] * {
  letter-spacing: 0.12em !important;
  line-height: 1.5 !important;
  word-spacing: 0.16em !important;
}
[data-text-spacing="true"] p {
  margin-block-end: 2em !important;
}`;
    document.head.append(textSpacing);

    try {
      await expect(root.getBoundingClientRect().width).toBe(320);
      await expectNarrowLayout(root);
      await expectTextInside(root);
    } finally {
      textSpacing.remove();
    }
  },
};

/**
 * The variants Figma's facts describe, in containers of Figma's two widths,
 * compared with the rendered styles. It proves which tokens render where. The
 * rest of the layout, and the behavior, rest on the other stories.
 */
export const Conformance: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        const intent = getConformanceAxis({
          axes,
          name: 'intent',
          options: CALLOUT_INTENTS,
        });
        return (
          <div
            key={key}
            style={{ inlineSize: CONFORMANCE_WIDTHS[axes.width ?? ''] }}
          >
            <Callout data-conformance={key} intent={intent}>
              {renderMessage(intent)}
            </Callout>
          </div>
        );
      })}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const failures = await checkConformance({
      canvasElement,
      cases: CONFORMANCE_CASES,
    });

    await expect(failures ?? []).toEqual([]);
  },
};
