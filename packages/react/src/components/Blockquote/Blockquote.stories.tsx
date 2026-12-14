import {
  CONFORMANCE_BOX_FIELDS,
  CONFORMANCE_BOX_NONE,
  CONFORMANCE_TEXT_FIELDS,
  checkConformance,
  createAdditionalTableGroups,
  createArgType,
  deriveConformanceCases,
  getBrowserCommands,
  getConformanceKey,
  getConformanceVariants,
  measureToken,
  readStyle,
} from '@package-internal/utils/storybook';
import type { ConformanceLayers } from '@package-internal/utils/storybook';
import facts from '@package-specs/blockquote/blockquote.facts.json';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';

import { Anchor } from '../Anchor';
import { Typography } from '../Typography';
import { Blockquote } from './Blockquote';
import type { BlockquoteProps } from './Blockquote.types';

const PULLED_LINE =
  'Building inclusive products doesn’t mean supporting devices but supporting the people using them.';
const QUOTATION = 'Don’t talk about it. Be about it.';
const ATTRIBUTION = 'Bob Burns';

/** The pulled line and the quotation, for the stories that render both. */
const USES = [
  { attribution: undefined, name: 'pulled-line', text: PULLED_LINE },
  { attribution: ATTRIBUTION, name: 'quotation', text: QUOTATION },
];

const COLOR_SCHEMES = ['light', 'dark'] as const;

/** The container widths on either side of the query, which switches at 48rem. */
const WIDE_WIDTH = '49rem';
const NARROW_WIDTH = '47rem';

const LONG_TEXT =
  'Building inclusive products doesn’t mean supporting devices but supporting the people using them, wherever they are and whatever they use.';
const LONG_WORD =
  'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz';

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

/** The type Blockquote extends, for the props table (TS-01, D11). */
const HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLElement>, 'aria-label' | 'aria-labelledby' | 'aria-roledescription' | 'children' | 'dangerouslySetInnerHTML' | 'role' | 'tabIndex'>";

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

const PANEL_PART = ':scope > :nth-child(1)';
const MARK_PART = ':scope > :nth-child(2)';
const TEXT_PART = ':scope > :nth-child(3)';
const CAPTION_PART = ':scope > :nth-child(4)';

/** Figma's root padding that has a token in both widths, which the text carries (D3). */
const TEXT_SPACE_FIELDS = {
  paddingBottom: 'padding-block-end',
  paddingRight: 'margin-inline-end',
};

/** A text box whose words are its paragraph's, as the paragraph inherits them. */
const PARAGRAPH_LAYER = {
  fields: CONFORMANCE_TEXT_FIELDS,
  // letterSpacing, lineHeight and textStyle: unbound in Figma, they take their
  // tokens from D9, checked by ContainerWidths.
  ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
  part: `${TEXT_PART} > p`,
};

const CONFORMANCE_LAYERS: ConformanceLayers = {
  root: {
    fields: {
      ...TEXT_SPACE_FIELDS,
      fill: CONFORMANCE_BOX_FIELDS.fill,
      radius: CONFORMANCE_BOX_FIELDS.radius,
    },
    // alignCounter, alignPrimary and layoutMode: the root is a block with two
    // positioned children and one or two in flow (Anatomy, D3).
    // itemSpacing: the space above the attribution, which is the text's block
    // end padding, checked by ContainerWidths (Anatomy).
    // paddingLeft and paddingTop: unbound in one of the two widths, where they
    // hold the panel's size too. ContainerWidths checks both (D6).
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
  'root/0:Angled edge (aria-hidden)': {
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    // x and y: raw zeros, checked by ContainerWidths (Anatomy).
    ignored: ['x', 'y'],
    part: PANEL_PART,
  },
  'root/1:Quotation mark (aria-hidden)': {
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    // x and y: unbound in Figma, checked by ContainerWidths (D6).
    ignored: ['x', 'y'],
    part: `${MARK_PART} > :nth-child(1)`,
  },
  'root/2:Quotation mark (aria-hidden)': {
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    // x and y: unbound in Figma, checked by ContainerWidths (D6).
    ignored: ['x', 'y'],
    part: `${MARK_PART} > :nth-child(2)`,
  },
  'root/3:Text (p)': {
    axes: { attribution: 'false' },
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    // Every other field: zeros, for a block whose spacing is the root's (D3).
    ignored: AUTO_LAYOUT_FIELDS,
    part: TEXT_PART,
  },
  'root/3:Text (p)/0:Label': {
    ...PARAGRAPH_LAYER,
    axes: { attribution: 'false' },
  },
  'root/3:Quote (blockquote › p)': {
    axes: { attribution: 'true' },
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    // Every other field: zeros, for a block whose spacing is the root's (D3).
    ignored: AUTO_LAYOUT_FIELDS,
    part: TEXT_PART,
  },
  'root/3:Quote (blockquote › p)/0:Label': {
    ...PARAGRAPH_LAYER,
    axes: { attribution: 'true' },
  },
  'root/4:Attribution (figcaption)': {
    axes: { attribution: 'true' },
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    // Every other field: zeros, for a grid whose spacing is the root's (D3, D7).
    ignored: AUTO_LAYOUT_FIELDS,
    part: CAPTION_PART,
  },
  'root/4:Attribution (figcaption)/0:Label': {
    axes: { attribution: 'true' },
    fields: CONFORMANCE_TEXT_FIELDS,
    // letterSpacing, lineHeight and textStyle: Typography's own (D7).
    ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
    part: `${CAPTION_PART} > span`,
  },
};

const DERIVED_CASES = deriveConformanceCases({
  facts: facts.payload,
  layers: CONFORMANCE_LAYERS,
});

const CONFORMANCE_CASES = {
  ...DERIVED_CASES,
  cases: DERIVED_CASES.cases.map((testCase) => ({
    ...testCase,
    // Figma binds the compact end of a fluid token, and the build joins the two
    // ends into the one token that reaches the CSS (D13).
    expected: testCase.expected.replace('-compact-', '-'),
    // The root's padding is on its text, because only the root's children can
    // answer to its width (D3).
    part: Object.values(TEXT_SPACE_FIELDS).includes(testCase.cssProperty)
      ? TEXT_PART
      : testCase.part,
  })),
};

/** Figma's specimen widths, one on either side of the query (D3). */
const CONFORMANCE_WIDTHS: Record<string, string> = {
  narrow: '342px',
  wide: '1280px',
};

// This only compiles while `BlockquoteProps` rejects everything that would
// restyle a Blockquote, rename it, give it a role or make it a tab stop (D11).
const REJECTS_ATTRIBUTES: Extract<
  keyof BlockquoteProps,
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-roledescription'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'style'
  | 'tabIndex'
> extends never
  ? true
  : false = true;

const readElement = (node: Element | null | undefined): HTMLElement => {
  if (!(node instanceof HTMLElement)) {
    throw new Error('Expected an element.');
  }
  return node;
};

/** The elements inside a Blockquote, in order (Anatomy). */
const readParts = (root: HTMLElement) => ({
  mark: readElement(root.children[1]),
  panel: readElement(root.children[0]),
  text: readElement(root.children[2]),
});

const readCaption = (root: HTMLElement) => readElement(root.children[3]);

interface ReadPixelsOptions {
  cssProperty: string;
  element: Element;
}

const readPixels = ({ cssProperty, element }: ReadPixelsOptions) =>
  Number.parseFloat(readStyle({ cssProperty, element }));

/** A length in `rem`, in pixels at the page's current root font size. */
const toPixels = (rem: number) =>
  rem *
  readPixels({ cssProperty: 'font-size', element: document.documentElement });

interface ReadExpectedStyleOptions {
  container: HTMLElement;
  cssProperty: string;
  value: string;
}

/** Resolves a value, such as a token, as the browser does for a property. */
const readExpectedStyle = ({
  container,
  cssProperty,
  value,
}: ReadExpectedStyleOptions) => {
  const probe = document.createElement('div');
  probe.style.setProperty(cssProperty, value);
  container.append(probe);
  const resolved = readStyle({ cssProperty, element: probe });
  probe.remove();
  return resolved;
};

/** The root's padding box, which its positioned children are placed in. */
const readInnerRect = (root: HTMLElement) => {
  const { bottom, left, right, top } = root.getBoundingClientRect();
  const border = readPixels({
    cssProperty: 'border-block-start-width',
    element: root,
  });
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

  for (const element of [...root.children].slice(2)) {
    const rects = readTextRects(readElement(element));

    await expect(rects.length).toBeGreaterThan(0);
    for (const rect of rects) {
      await expect(rect.left).toBeGreaterThanOrEqual(inner.left);
      await expect(rect.right).toBeLessThanOrEqual(inner.right);
      await expect(rect.top).toBeGreaterThanOrEqual(inner.top);
      await expect(rect.bottom).toBeLessThanOrEqual(inner.bottom);
    }
  }
};

const expectWideLayout = async (root: HTMLElement) => {
  const { panel } = readParts(root);

  await expect(
    readPixels({ cssProperty: 'block-size', element: panel }),
  ).toBeCloseTo(root.clientHeight, 0);
  await expect(
    readPixels({ cssProperty: 'inline-size', element: panel }),
  ).toBeCloseTo(toPixels(21.25), 1);
};

const expectNarrowLayout = async (root: HTMLElement) => {
  const { panel } = readParts(root);

  await expect(
    readPixels({ cssProperty: 'block-size', element: panel }),
  ).toBeCloseTo(toPixels(4.5), 1);
  await expect(
    readPixels({ cssProperty: 'inline-size', element: panel }),
  ).toBeCloseTo(toPixels(11.25), 1);
};

const meta = {
  title: 'Components/Blockquote',
  component: Blockquote,
  args: {
    children: <p>{PULLED_LINE}</p>,
  },
  argTypes: {
    attribution: createArgType({
      control: 'text',
      description:
        'Who said it, which makes it a quotation. Left out, or only spaces, it’s a line pulled from the text around it.',
      type: 'string',
    }),
    children: createArgType({
      description:
        'One or more plain `<p>` elements, which take the Blockquote’s type. Required.',
      type: 'React.ReactNode',
    }),
    ref: createArgType({
      description:
        'A ref to the root: a `<figure>` with an `attribution`, or a `<div>` without one.',
      type: 'React.Ref<HTMLElement>',
    }),
    ...createAdditionalTableGroups({ htmlAttributes: HTML_ATTRIBUTES }),
  },
  parameters: {
    docs: {
      description: {
        component: `A line set apart from the text beside the brand's angled panel: someone else's words, or a line pulled from the surrounding text.

\`\`\`tsx
import { Blockquote } from '@dy/react';

<Blockquote attribution="Bob Burns">
  <p>Don’t talk about it. Be about it.</p>
</Blockquote>
\`\`\`

## A quotation or a pulled line

\`attribution\` decides which one it is:

- **With it, it's a quotation.** It renders a figure that holds a blockquote, with who said it as the figure's caption. The caption isn't the figure's accessible name: Chromium gives the figure none, and Safari and Firefox weren't checked.
- **Without it, it's a line pulled from the text around it.** It renders plain \`<div>\` elements, so nobody is told that the article's own line is a quotation.

## Writing it

- **Use at most one or two in an article.** A pulled line repeats a sentence, so a screen reader reads it twice, and several in a row stop standing out.
- **Keep a pulled line word for word.**
- **Pass plain \`<p>\` elements.** They take the Blockquote's type, while a Typography would bring its own size.
- **Pass \`lang\` for a quotation in another language,** so a screen reader pronounces it correctly.

Don't use it for a status message or a note, which is what Callout is for.

## Layout

Blockquote fills its parent and switches layout on its own width: the panel is beside the text, or a strip above it below 48rem. The parent has to have a width of its own. One that takes its width from its content, such as an inline-block, gives the Blockquote none. Blockquote has no margin, so the space around it comes from your layout.`,
      },
    },
  },
} satisfies Meta<typeof Blockquote>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Blockquote in its bare minimum use and default state: a line pulled from the
 * text around it, in the wide layout. Its root and its text are plain `<div>`
 * elements, so it isn't announced as a figure or a quotation, and its panel and
 * mark are hidden from assistive technology.
 */
export const Default: Story = {
  render: (args) => (
    <div style={{ inlineSize: '60rem' }}>
      <Blockquote {...args} data-testid="default" />
    </div>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('default');
    const { mark, panel, text } = readParts(root);

    await expect(REJECTS_ATTRIBUTES).toBe(true);
    await expect(root.tagName).toBe('DIV');
    await expect(root.children).toHaveLength(3);
    await expect(canvas.queryByRole('figure')).toBeNull();
    await expect(canvas.queryByRole('blockquote')).toBeNull();
    for (const attribute of [
      'role',
      'aria-label',
      'aria-labelledby',
      'tabindex',
    ]) {
      await expect(root).not.toHaveAttribute(attribute);
    }

    await expect(panel).toHaveAttribute('aria-hidden', 'true');
    await expect(panel).toBeEmptyDOMElement();
    await expect(mark).toHaveAttribute('aria-hidden', 'true');
    await expect(mark.children).toHaveLength(2);
    // The whole text is the line itself, with no quotation mark added to it.
    await expect(root.textContent).toBe(PULLED_LINE);
    await expect(text.tagName).toBe('DIV');
    await expect(text).not.toHaveAttribute('aria-hidden');
    await expectWideLayout(root);
  },
};

/**
 * With an `attribution` it's a quotation: a `<figure>` holding a `<blockquote>`
 * and a `<figcaption>`. The `<figcaption>` is a direct child of the `<figure>`,
 * which makes the attribution its caption.
 */
export const Attribution: Story = {
  args: {
    attribution: ATTRIBUTION,
    children: <p>{QUOTATION}</p>,
  },
  play: async ({ canvas }) => {
    // Queried by role alone: the figcaption is its caption, and Chromium gives
    // the figure no accessible name (D15).
    const root = canvas.getByRole('figure');
    const { text } = readParts(root);
    const caption = readCaption(root);

    await expect(root.tagName).toBe('FIGURE');
    // No name of its own, which would only repeat the attribution (D15).
    await expect(root).not.toHaveAttribute('aria-label');
    await expect(root).not.toHaveAttribute('aria-labelledby');
    await expect(canvas.getByRole('blockquote')).toBe(text);
    await expect(text).toHaveTextContent(QUOTATION);
    await expect(caption.tagName).toBe('FIGCAPTION');
    await expect(caption.parentElement).toBe(root);
    await expect(caption.textContent).toBe(ATTRIBUTION);
    await expect(root.textContent).toBe(`${QUOTATION}${ATTRIBUTION}`);
  },
};

/**
 * An `attribution` of only spaces counts as left out, so it's a pulled line,
 * with no empty `<figcaption>`.
 */
export const BlankAttribution: Story = {
  render: (args) => (
    <Blockquote {...args} attribution="   " data-testid="blank-attribution" />
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('blank-attribution');

    await expect(root.tagName).toBe('DIV');
    await expect(root.children).toHaveLength(3);
    await expect(canvas.queryByRole('figure')).toBeNull();
    await expect(canvas.queryByRole('blockquote')).toBeNull();
  },
};

/**
 * A pulled line and a quotation, each in a 49rem container and a 47rem one,
 * either side of the 48rem the layout switches at. In the wide layout the panel
 * is beside the text and as tall as the Blockquote. In the narrow one it's a
 * strip above the text. The mark is centered on the panel in both. Only a wide
 * pulled line has the larger type.
 */
export const ContainerWidths: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {[WIDE_WIDTH, NARROW_WIDTH].map((inlineSize) =>
        USES.map(({ attribution, name, text }) => (
          <div key={`${inlineSize}-${name}`} style={{ inlineSize }}>
            <Blockquote
              attribution={attribution}
              data-testid={`${inlineSize}-${name}`}
            >
              <p>{text}</p>
            </Blockquote>
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const measure = (token: string) =>
      measureToken({ container: canvasElement, token });
    const spaceXs = measure('--dy-space-xs');
    const spaceM = measure('--dy-space-m');
    const spaceL = measure('--dy-space-l');
    const space2xl = measure('--dy-space-2xl');
    const layouts = [
      {
        blockEnd: space2xl,
        blockStart: space2xl,
        expectLayout: expectWideLayout,
        inlineEnd: space2xl,
        inlineSize: WIDE_WIDTH,
        inlineStart: toPixels(25),
        markBlockSize: toPixels(5.25),
        markGap: spaceM,
        markStart: toPixels(6.25),
        pulledLineSize: '--dy-font-size-display-m',
        slantInlineSize: toPixels(1.5),
      },
      {
        blockEnd: spaceL,
        blockStart: toPixels(4.5) + spaceL,
        expectLayout: expectNarrowLayout,
        inlineEnd: spaceL,
        inlineSize: NARROW_WIDTH,
        inlineStart: spaceL,
        markBlockSize: toPixels(2.125),
        markGap: spaceXs,
        markStart: spaceL,
        pulledLineSize: '--dy-font-size-display-s',
        slantInlineSize: toPixels(0.625),
      },
    ];

    for (const layout of layouts) {
      for (const { attribution, name } of USES) {
        const root = canvas.getByTestId(`${layout.inlineSize}-${name}`);
        const { mark, panel, text } = readParts(root);
        const inner = readInnerRect(root);
        const markRect = mark.getBoundingClientRect();
        const panelRect = panel.getBoundingClientRect();
        const textRect = text.getBoundingClientRect();
        const paragraph = readElement(text.firstElementChild);
        const paragraphRect = paragraph.getBoundingClientRect();

        await layout.expectLayout(root);

        // The panel starts at the corner of the fill, which ends at the border.
        await expect(
          readPixels({ cssProperty: 'inset-inline-start', element: panel }),
        ).toBe(0);
        await expect(panelRect.top).toBeCloseTo(inner.top, 1);
        await expect(
          readStyle({ cssProperty: 'background-clip', element: root }),
        ).toBe('padding-box');

        // The mark: centered on the panel, with each slant as tall as it is.
        await expect(markRect.left - inner.left).toBeCloseTo(
          layout.markStart,
          1,
        );
        await expect((markRect.top + markRect.bottom) / 2).toBeCloseTo(
          (panelRect.top + panelRect.bottom) / 2,
          0,
        );
        await expect(markRect.height).toBeCloseTo(layout.markBlockSize, 1);
        await expect(
          readPixels({ cssProperty: 'column-gap', element: mark }),
        ).toBe(layout.markGap);
        for (const slant of mark.children) {
          await expect(
            readPixels({ cssProperty: 'inline-size', element: slant }),
          ).toBeCloseTo(layout.slantInlineSize, 1);
          await expect(slant.getBoundingClientRect().height).toBeCloseTo(
            layout.markBlockSize,
            1,
          );
        }

        // Where the text starts and ends, clear of the panel, and its type.
        await expect(textRect.left - inner.left).toBeCloseTo(
          layout.inlineStart,
          1,
        );
        await expect(inner.right - textRect.right).toBeCloseTo(
          layout.inlineEnd,
          1,
        );
        await expect(paragraphRect.top - inner.top).toBeCloseTo(
          layout.blockStart,
          1,
        );
        await expect(
          paragraphRect.left >= panelRect.right ||
            paragraphRect.top >= panelRect.bottom,
        ).toBe(true);
        const fontSize = attribution
          ? '--dy-font-size-display-s'
          : layout.pulledLineSize;
        await expect(
          readStyle({ cssProperty: 'font-size', element: paragraph }),
        ).toBe(
          readExpectedStyle({
            container: canvasElement,
            cssProperty: 'font-size',
            value: `var(${fontSize})`,
          }),
        );
        await expect(
          readPixels({ cssProperty: 'line-height', element: paragraph }) /
            readPixels({ cssProperty: 'font-size', element: paragraph }),
        ).toBeCloseTo(
          readPixels({
            cssProperty: '--dy-font-line-height-tight',
            element: paragraph,
          }),
          2,
        );
        await expect(
          readStyle({ cssProperty: 'letter-spacing', element: paragraph }),
        ).toBe(
          readExpectedStyle({
            container: canvasElement,
            cssProperty: 'letter-spacing',
            value: 'calc(var(--dy-font-letter-spacing-none) * 1em)',
          }),
        );

        // The space under the last line, and above the attribution.
        if (attribution) {
          const caption = readCaption(root);
          const label = readElement(caption.firstElementChild);
          const captionRect = caption.getBoundingClientRect();
          const labelRect = label.getBoundingClientRect();

          await expect(captionRect.left).toBeCloseTo(textRect.left, 1);
          await expect(captionRect.right).toBeCloseTo(textRect.right, 1);
          await expect(labelRect.top - paragraphRect.bottom).toBeCloseTo(
            spaceM,
            1,
          );
          await expect(inner.bottom - labelRect.bottom).toBeCloseTo(
            layout.blockEnd,
            1,
          );
        } else {
          await expect(inner.bottom - paragraphRect.bottom).toBeCloseTo(
            layout.blockEnd,
            1,
          );
        }
      }
    }
  },
};

/**
 * Two paragraphs, with a medium space between them, the same as the one above
 * the attribution. The first has no space above it but the padding.
 */
export const Paragraphs: Story = {
  render: () => (
    <Blockquote attribution={ATTRIBUTION}>
      <p>Don’t talk about it.</p>
      <p>Be about it.</p>
    </Blockquote>
  ),
  play: async ({ canvas, canvasElement }) => {
    const first = canvas.getByText('Don’t talk about it.');
    const second = canvas.getByText('Be about it.');

    await expect(
      readPixels({ cssProperty: 'margin-block-start', element: first }),
    ).toBe(0);
    await expect(
      second.getBoundingClientRect().top - first.getBoundingClientRect().bottom,
    ).toBeCloseTo(
      measureToken({ container: canvasElement, token: '--dy-space-m' }),
      1,
    );
  },
};

/**
 * Text passed without a `<p>` stays one sentence, with its emphasis in the line
 * rather than split into blocks. Pass `<p>` elements anyway.
 */
export const PlainText: Story = {
  render: () => (
    <div style={{ inlineSize: '60rem' }}>
      <Blockquote data-testid="plain-text">
        Be <em>about</em> it.
      </Blockquote>
    </div>
  ),
  play: async ({ canvas }) => {
    const { text } = readParts(canvas.getByTestId('plain-text'));

    await expect(
      text.getBoundingClientRect().height -
        readPixels({ cssProperty: 'padding-block-start', element: text }) -
        readPixels({ cssProperty: 'padding-block-end', element: text }),
    ).toBeLessThan(
      readPixels({ cssProperty: 'line-height', element: text }) * 1.5,
    );
  },
};

/**
 * A pulled line and a quotation in light and dark mode. Every color changes with
 * the mode, and axe checks the text's contrast in both.
 */
export const ColorSchemes: Story = {
  render: () => (
    <>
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
          {USES.map(({ attribution, name, text }) => (
            <Blockquote
              key={name}
              attribution={attribution}
              data-testid={`${colorScheme}-${name}`}
            >
              <p>{text}</p>
            </Blockquote>
          ))}
        </div>
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    for (const { name } of USES) {
      const light = canvas.getByTestId(`light-${name}`);
      const dark = canvas.getByTestId(`dark-${name}`);

      await expect(
        readStyle({ cssProperty: 'background-color', element: light }),
      ).not.toBe(readStyle({ cssProperty: 'background-color', element: dark }));
      await expect(
        readStyle({ cssProperty: 'color', element: readParts(light).text }),
      ).not.toBe(
        readStyle({ cssProperty: 'color', element: readParts(dark).text }),
      );
    }
  },
};

/**
 * Beside another item in a flex row, a Blockquote fills the space that's left.
 * It doesn't shrink to nothing, although the browser ignores its content's
 * width.
 */
export const InFlexRow: Story = {
  render: (args) => (
    <div
      data-testid="row"
      style={{
        alignItems: 'start',
        display: 'flex',
        gap: 'var(--dy-space-m)',
        inlineSize: '40rem',
      }}
    >
      <Blockquote {...args} data-testid="flex-item" />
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
 * In a right-to-left page, in both layouts, the panel and the mark are on the
 * right, and the angle leans the other way, so the panel never reaches the text.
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
          <Blockquote attribution="بوب بيرنز" data-testid={`rtl-${inlineSize}`}>
            <p>لا تتحدث عن الأمر، بل افعله.</p>
          </Blockquote>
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
      const { mark, panel, text } = readParts(root);
      const inner = readInnerRect(root);
      const markRect = mark.getBoundingClientRect();
      const panelRect = panel.getBoundingClientRect();
      const textRect = readElement(
        text.firstElementChild,
      ).getBoundingClientRect();

      // The angled edge leans right, so the box's left side is the panel's
      // inline end at its block start, and its inline size away is its start.
      await expect(
        panelRect.left +
          readPixels({ cssProperty: 'inline-size', element: panel }),
      ).toBeCloseTo(inner.right, 1);
      await expect(markRect.right).toBeLessThan(inner.right);
      await expect(markRect.left).toBeGreaterThan(panelRect.left);
      for (const slant of mark.children) {
        await expect(
          readStyle({ cssProperty: 'transform', element: slant }),
        ).toBe(readStyle({ cssProperty: 'transform', element: panel }));
      }
      await expect(
        textRect.right <= panelRect.left || textRect.top >= panelRect.bottom,
      ).toBe(true);
      await expectTextInside(root);
    }
  },
};

/**
 * A pulled line with a link in it. A keyboard reaches the link and never the
 * Blockquote, and the link's focus ring has room inside the Blockquote, which
 * clips what leaves it.
 */
export const InlineLink: Story = {
  render: () => (
    <div style={{ inlineSize: '20rem' }}>
      <Blockquote data-testid="inline-link">
        <p>
          <Anchor href="#inclusive-products" variant="inline">
            Inclusive products
          </Anchor>{' '}
          support people.
        </p>
      </Blockquote>
    </div>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('inline-link');
    const link = canvas.getByRole('link', { name: 'Inclusive products' });

    await userEvent.tab();
    await expect(link).toHaveFocus();

    const inner = readInnerRect(root);
    const ring =
      readPixels({ cssProperty: 'outline-width', element: link }) +
      readPixels({ cssProperty: 'outline-offset', element: link });

    await expect(ring).toBeGreaterThan(0);
    for (const rect of link.getClientRects()) {
      await expect(rect.left - ring).toBeGreaterThan(inner.left);
      await expect(rect.right + ring).toBeLessThan(inner.right);
      await expect(rect.top - ring).toBeGreaterThan(inner.top);
      await expect(rect.bottom + ring).toBeLessThan(inner.bottom);
    }
  },
};

/**
 * Other native attributes, such as `id`, `lang` and `aria-describedby`, reach
 * the root, with and without an `attribution`.
 */
export const NativeAttributes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {USES.map(({ attribution, name }) => (
        <Blockquote
          key={name}
          aria-describedby="blockquote-description"
          attribution={attribution}
          data-testid={`attributes-${name}`}
          id={`blockquote-${name}`}
          lang="fi"
        >
          <p>Älä puhu siitä. Tee se.</p>
        </Blockquote>
      ))}
      <Typography id="blockquote-description">In Finnish</Typography>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const { attribution, name } of USES) {
      const root = canvas.getByTestId(`attributes-${name}`);

      await expect(root.tagName).toBe(attribution ? 'FIGURE' : 'DIV');
      await expect(root).toHaveAttribute('id', `blockquote-${name}`);
      await expect(root).toHaveAttribute('lang', 'fi');
      await expect(root).toHaveAttribute(
        'aria-describedby',
        'blockquote-description',
      );
    }
  },
};

/**
 * A ref given to Blockquote reaches the root, with and without an `attribution`.
 */
export const ForwardedRef: Story = {
  render: () => {
    const blockquoteRef = (element: HTMLElement | null) => {
      element?.setAttribute('data-ref-attached', 'true');
    };
    return (
      <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
        {USES.map(({ attribution, name, text }) => (
          <Blockquote
            key={name}
            attribution={attribution}
            data-testid={`ref-${name}`}
            ref={blockquoteRef}
          >
            <p>{text}</p>
          </Blockquote>
        ))}
      </div>
    );
  },
  play: async ({ canvas }) => {
    for (const { name } of USES) {
      await expect(canvas.getByTestId(`ref-${name}`)).toHaveAttribute(
        'data-ref-attached',
        'true',
      );
    }
  },
};

/**
 * The box has a border that's transparent until forced colors drop its fill, the
 * panel's and the mark's. Then the border becomes a visible system color, so the
 * Blockquote keeps an edge.
 */
export const ForcedColors: Story = {
  render: (args) => <Blockquote {...args} data-testid="forced-colors" />,
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('forced-colors');
    const readBorderColor = () =>
      readStyle({ cssProperty: 'border-block-start-color', element: root });

    await expect(
      readStyle({ cssProperty: 'border-block-start-style', element: root }),
    ).toBe('solid');

    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    await expect(readBorderColor()).toBe(TRANSPARENT);
    await commands.emulateMedia({ forcedColors: 'active' });
    try {
      await expect(readBorderColor()).not.toBe(TRANSPARENT);
    } finally {
      await commands.emulateMedia({ forcedColors: null });
    }
  },
};

/**
 * When the root font size doubles, a Blockquote in a 960px container goes from
 * the wide layout to the narrow one. Its text grows, and nothing is clipped.
 */
export const TextResize: Story = {
  render: () => (
    <div style={{ inlineSize: '960px' }}>
      <Blockquote attribution={ATTRIBUTION} data-testid="text-resize">
        <p>{QUOTATION}</p>
      </Blockquote>
    </div>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('text-resize');
    const { text } = readParts(root);
    const rootStyle = document.documentElement.style;
    const originalFontSize = rootStyle.fontSize;
    const defaultFontSize = toPixels(1);

    await expectWideLayout(root);
    await expectTextInside(root);
    const fontSize = readPixels({ cssProperty: 'font-size', element: text });

    rootStyle.fontSize = `${String(defaultFontSize * 2)}px`;
    try {
      await expect(toPixels(1)).toBe(defaultFontSize * 2);
      await expectNarrowLayout(root);
      await expectTextInside(root);
      await expect(
        readPixels({ cssProperty: 'font-size', element: text }),
      ).toBeGreaterThan(fontSize);
    } finally {
      rootStyle.fontSize = originalFontSize;
    }
  },
};

/**
 * In a 320px container, with the WCAG 1.4.12 text-spacing overrides applied, a
 * long sentence and one long unbroken word both wrap inside the Blockquote, in
 * the text and in the attribution.
 */
export const Reflow: Story = {
  render: () => (
    <div data-text-spacing="true" style={{ inlineSize: '320px' }}>
      <Blockquote attribution={LONG_WORD} data-testid="reflow">
        <p>{LONG_TEXT}</p>
        <p>{LONG_WORD}</p>
      </Blockquote>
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
        const isQuotation = axes.attribution === 'true';
        return (
          <div
            key={key}
            style={{ inlineSize: CONFORMANCE_WIDTHS[axes.width ?? ''] }}
          >
            <Blockquote
              attribution={isQuotation ? ATTRIBUTION : undefined}
              data-conformance={key}
            >
              <p>{isQuotation ? QUOTATION : PULLED_LINE}</p>
            </Blockquote>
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
