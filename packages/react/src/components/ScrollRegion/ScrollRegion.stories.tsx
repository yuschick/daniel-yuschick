import {
  checkConformance,
  createAdditionalTableGroups,
  createArgType,
  deriveConformanceCases,
  getBrowserCommands,
  getConformanceKey,
  getConformanceVariants,
  measureToken,
  readElement,
  readStyle,
} from '@package-internal/utils/storybook';
import type { ConformanceLayers } from '@package-internal/utils/storybook';
import facts from '@package-specs/scroll-region/scroll-region.facts.json';
import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { ScrollRegion } from './ScrollRegion';
import type { ScrollRegionProps } from './ScrollRegion.types';

/** The type ScrollRegion extends, for the props table (TS-01, D6, D7). */
const HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLDivElement>, 'aria-label' | 'aria-labelledby' | 'children' | 'dangerouslySetInnerHTML' | 'role' | 'tabIndex'>";

const NAME = 'TSX code 1';
const SHORT_LINE = 'const isShort = true;';
const LONG_LINE =
  "export const supportedBrowsers = ['Chrome', 'Edge', 'Firefox', 'Opera', 'Safari', 'Samsung Internet'].map((browser) => browser.toLowerCase());";

/**
 * The text spacing a reader can set, at WCAG 1.4.12's values. It's scoped to
 * one story's container, because every story shares the Documentation page.
 */
const TEXT_SPACING =
  '[data-text-spacing="true"] * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } [data-text-spacing="true"] p { margin-block-end: 2em !important; }';

const CODE_STYLE = {
  font: 'var(--dy-font-weight-regular) var(--dy-font-size-body-s) / var(--dy-font-line-height-default) var(--dy-font-family-code)',
  padding: 'var(--dy-space-m)',
} satisfies React.CSSProperties;

const CELL_STYLE = {
  padding: 'var(--dy-space-s) var(--dy-space-m)',
  textAlign: 'start',
} satisfies React.CSSProperties;

/** A line of code, which can't wrap. */
const renderCode = (line: string) => (
  <pre style={CODE_STYLE}>
    <code>{line}</code>
  </pre>
);

const CONFORMANCE_LAYERS: ConformanceLayers = {
  root: {
    fields: { fill: 'background-color' },
    // alignCounter, alignPrimary, itemSpacing and layoutMode: the root is a
    // block holding one element (D2, D3).
    // The padding fields: zeros with no token, checked by BlockLayout (D2).
    // width: the drawing's, since the region fills its container (D2).
    ignored: [
      'alignCounter',
      'alignPrimary',
      'itemSpacing',
      'layoutMode',
      'paddingBottom',
      'paddingLeft',
      'paddingRight',
      'paddingTop',
      'width',
    ],
    none: { fill: 'transparent' },
    part: 'root',
  },
  'root/0:Content': {
    fields: { fill: 'background-color' },
    // As the root's: a block with no spacing of its own (D2, D3).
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
    none: { fill: 'transparent' },
    part: ':scope > div',
  },
  'root/0:Content/0:Wide content': {
    fields: {},
    // Every field: Figma's sample content, which the consumer brings (D1).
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
    part: ':scope > div',
  },
  'root/0:Content/0:Wide content/0:Content that is wider than the region': {
    fields: {},
    // Every field: Figma's sample content, which the consumer brings (D1).
    ignored: [
      'fill',
      'fontFamily',
      'fontSize',
      'fontStyle',
      'letterSpacing',
      'lineHeight',
      'textStyle',
    ],
    part: ':scope > div',
  },
  'root/1:Focus ring': {
    fields: {
      radius: 'border-start-start-radius',
      stroke: 'outline-color',
      strokeWidth: 'outline-width',
    },
    // fill: the ring is the root's own outline, which has no fill (D5).
    // x and y: the ring sits inside the edge, checked by FocusRing (D5).
    ignored: ['fill', 'x', 'y'],
    part: 'root',
    state: 'focus',
  },
};

const CONFORMANCE_CASES = deriveConformanceCases({
  // Only the variant axis has a default: the slot property is `children`.
  facts: {
    ...facts.payload,
    properties: { state: facts.payload.properties.state },
  },
  layers: CONFORMANCE_LAYERS,
});

// These only compile while the types reject an unnamed ScrollRegion and the
// attributes it owns or removes (TS-01, TS-08, D6, D7).
interface UnnamedProps {
  children: React.ReactNode;
}
const REJECTS_UNNAMED: UnnamedProps extends ScrollRegionProps ? false : true =
  true;
const REJECTS_ATTRIBUTES: Extract<
  keyof ScrollRegionProps,
  | 'aria-labelledby'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'style'
  | 'tabIndex'
> extends never
  ? true
  : false = true;

/** The root in either state, since a plain one has no role to find it by. */
const readRoot = (canvasElement: HTMLElement) =>
  readElement({ node: canvasElement.querySelector('[data-region]') });

const readContainer = (canvasElement: HTMLElement) =>
  readElement({ node: canvasElement.querySelector('[data-container]') });

const expectPlain = async (root: HTMLElement) => {
  await waitFor(() => expect(root).not.toHaveAttribute('role'));
  await expect(root).not.toHaveAttribute('aria-label');
  await expect(root).not.toHaveAttribute('tabindex');
};

const expectRegion = async (root: HTMLElement) => {
  await waitFor(() => expect(root).toHaveAttribute('role', 'region'));
  await expect(root).toHaveAttribute('aria-label', NAME);
  await expect(root).toHaveAttribute('tabindex', '0');
};

const meta = preview.meta({
  title: 'Components/ScrollRegion',
  component: ScrollRegion,
  args: {
    'aria-label': NAME,
    children: renderCode(LONG_LINE),
  },
  argTypes: {
    'aria-label': createArgType({
      control: 'text',
      description:
        'What the content is, such as "TSX code 3" or "Browser support". It names the region while it scrolls, so it has to be unique on the page and never empty. Required.',
      type: 'string',
    }),
    children: createArgType({
      description:
        'The content that has to keep its shape, such as a table or a block of code. Required.',
      type: 'React.ReactNode',
    }),
    ref: createArgType({
      description: 'A ref to the scrolling `<div>`.',
      type: 'React.Ref<HTMLDivElement>',
    }),
    ...createAdditionalTableGroups({ htmlAttributes: HTML_ATTRIBUTES }),
  },
  // About the width of a phone, so a long line overflows at any viewport.
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '20rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `A container that scrolls its content sideways, so the page never does. While its content is wider than it is, it's a named region that takes focus, so the arrow keys can scroll it. When everything fits, it's a plain \`<div>\` that adds no tab stop and no landmark. It measures itself, so there's nothing to set.

\`\`\`tsx
import { ScrollRegion } from '@dy/react';

<ScrollRegion aria-label="Browser support">
  <table>…</table>
</ScrollRegion>;
\`\`\`

**When to use it.** Only for content that has to keep its shape, such as code or a table with several columns. If the content can wrap, let it wrap.

**Naming it.** \`aria-label\` says what the content is, such as "TSX code 3" or "Browser support", and is unique on the page. An empty name type-checks, but leaves the region unnamed.

**What goes around and inside it.** The region has no padding, fill or border, so the component around it draws those. Don't limit its height: it's built to scroll sideways only. It clips what it holds, so content with links or buttons needs its own padding of at least \`--dy-border-width-focus\` plus \`--dy-space-2xs\`, or their focus rings are cut off. The region's own ring is drawn over the edge of the content, so give the content no fill, or one of \`--dy-color-surface-page\`, \`--dy-color-surface-raised\` and \`--dy-color-surface-sunken\`, which the ring has contrast with.`,
      },
    },
  },
});

/**
 * A line of code wider than its container: the region is named by
 * `aria-label`, takes focus and scrolls sideways.
 */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const region = await within(canvasElement).findByRole('region', {
      name: NAME,
    });

    await expect(region.tagName).toBe('DIV');
    await expect(region).toHaveAttribute('tabindex', '0');
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);

    region.scrollLeft = 40;
    await expect(region.scrollLeft).toBe(40);
    region.scrollLeft = 0;
  },
});

/**
 * Content that fits: a plain `<div>` with no role, name or tab stop, so Tab
 * goes straight past it.
 */
export const ContentFits = meta.story({
  tags: ['test-only'],
  render: () => (
    <>
      <button type="button">Before</button>
      <ScrollRegion aria-label={NAME} data-region="">
        {renderCode(SHORT_LINE)}
      </ScrollRegion>
      <button type="button">After</button>
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const root = readRoot(canvasElement);
    await expect(readStyle({ cssProperty: 'overflow-x', element: root })).toBe(
      'auto',
    );
    await expect(root.scrollWidth).toBe(root.clientWidth);
    await expectPlain(root);

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Before' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
  },
});

/**
 * A line of code that grows past the region, then shrinks to fit again. The
 * button swaps the line, and the region's role, name and tab stop follow.
 */
export const ContentChanges = meta.story({
  tags: ['test-only'],
  render: function ContentChanges() {
    const [isLong, setIsLong] = useState(false);
    return (
      <>
        <button
          onClick={() => {
            setIsLong((wasLong) => !wasLong);
          }}
          type="button"
        >
          Swap the line
        </button>
        <ScrollRegion aria-label={NAME} data-region="">
          {renderCode(isLong ? LONG_LINE : SHORT_LINE)}
        </ScrollRegion>
      </>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const root = readRoot(canvasElement);
    const swap = canvas.getByRole('button', { name: 'Swap the line' });
    await expectPlain(root);

    await userEvent.click(swap);
    await expectRegion(root);

    await userEvent.click(swap);
    await expectPlain(root);
  },
});

/**
 * The same short line in a container that gets narrower, then wider. Only the
 * container changes, and the region notices both times.
 */
export const ContainerChanges = meta.story({
  tags: ['test-only'],
  render: () => (
    <div data-container="">
      <ScrollRegion aria-label={NAME} data-region="">
        {renderCode(SHORT_LINE)}
      </ScrollRegion>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const container = readContainer(canvasElement);
    const root = readRoot(canvasElement);
    await expectPlain(root);

    container.style.inlineSize = '6rem';
    await expectRegion(root);

    container.style.inlineSize = '';
    await expectPlain(root);
  },
});

/**
 * A table wraps its cells for as long as it can, so the region stays plain,
 * and scrolls only once its columns can't get any narrower.
 */
export const WrappingTable = meta.story({
  render: () => (
    <div data-container="">
      <ScrollRegion aria-label={NAME} data-region="">
        <table style={{ borderCollapse: 'collapse', inlineSize: '100%' }}>
          <thead>
            <tr>
              <th scope="col" style={CELL_STYLE}>
                Browser
              </th>
              <th scope="col" style={CELL_STYLE}>
                Support
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" style={CELL_STYLE}>
                Chrome
              </th>
              <td style={CELL_STYLE}>
                Every version released in the last two and a half years
              </td>
            </tr>
          </tbody>
        </table>
      </ScrollRegion>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const container = readContainer(canvasElement);
    const root = readRoot(canvasElement);
    const cell = canvas.getByRole('cell');
    const heading = canvas.getByRole('columnheader', { name: 'Support' });

    await expectPlain(root);
    // The sentence wraps, so its cell is taller than the one-line header.
    await expect(cell.offsetHeight).toBeGreaterThan(heading.offsetHeight);

    container.style.inlineSize = '8rem';
    await expectRegion(root);
  },
});

/**
 * Keyboard use: Tab reaches the region, the right arrow key scrolls it, and
 * Tab then goes to the link inside it and on to what follows.
 */
export const Keyboard = meta.story({
  tags: ['test-only'],
  render: () => (
    <>
      <button type="button">Before</button>
      <ScrollRegion aria-label={NAME} data-region="">
        <p style={{ ...CODE_STYLE, whiteSpace: 'nowrap' }}>
          {LONG_LINE} <a href="#source">View the source</a>
        </p>
      </ScrollRegion>
      <button type="button">After</button>
    </>
  ),
  play: async ({ canvas, canvasElement, step }) => {
    const root = readRoot(canvasElement);
    await expectRegion(root);

    await step('Tab reaches the region by its role and name', async () => {
      await userEvent.tab();
      await expect(
        canvas.getByRole('button', { name: 'Before' }),
      ).toHaveFocus();
      await userEvent.tab();
      await expect(canvas.getByRole('region', { name: NAME })).toHaveFocus();
    });

    // The browser scrolls only for trusted input, which only a test run has.
    const commands = getBrowserCommands();
    if (commands) {
      await step('The right arrow key scrolls it', async () => {
        await expect(root.scrollLeft).toBe(0);
        await commands.pressKey('ArrowRight');
        await waitFor(() => expect(root.scrollLeft).toBeGreaterThan(0));
      });
    }

    await step('Tab goes to the link inside, then out', async () => {
      await userEvent.tab();
      await expect(
        canvas.getByRole('link', { name: 'View the source' }),
      ).toHaveFocus();
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
    });
  },
});

/**
 * A region that has focus when its content starts to fit, here by pressing F.
 * It becomes a plain `<div>` at once and the browser drops focus, but the next
 * Tab still goes to the button after it.
 */
export const FocusedThenFits = meta.story({
  tags: ['test-only'],
  render: function FocusedThenFits() {
    const [isLong, setIsLong] = useState(true);
    return (
      <>
        <button type="button">Before</button>
        <ScrollRegion
          aria-label={NAME}
          data-region=""
          onKeyDown={(event) => {
            if (event.key === 'f') {
              setIsLong(false);
            }
          }}
        >
          {renderCode(isLong ? LONG_LINE : SHORT_LINE)}
        </ScrollRegion>
        <button type="button">After</button>
      </>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const root = readRoot(canvasElement);
    await expectRegion(root);
    root.focus();
    await expect(root).toHaveFocus();

    await userEvent.keyboard('f');
    await expectPlain(root);
    await waitFor(() => expect(document.body).toHaveFocus());

    // Where Tab goes next is up to the browser, so it takes trusted input.
    const commands = getBrowserCommands();
    if (commands) {
      await commands.pressKey('Tab');
      await waitFor(() =>
        expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus(),
      );
    }
  },
});

/**
 * Keyboard focus draws an outline inside the region's edge, so a container
 * that clips can't cut it off, and rounds its corners. Neither shows at rest.
 */
export const FocusRing = meta.story({
  tags: ['test-only'],
  render: () => (
    <div
      style={{
        border:
          'var(--dy-border-width-default) solid var(--dy-color-border-subtle)',
        borderRadius: 'var(--dy-border-radius-rounded-container)',
        overflow: 'clip',
      }}
    >
      <ScrollRegion aria-label={NAME} data-region="">
        {renderCode(LONG_LINE)}
      </ScrollRegion>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const root = readRoot(canvasElement);
    const read = (cssProperty: string) =>
      readStyle({ cssProperty, element: root });
    const measure = (token: string) =>
      `${String(measureToken({ container: canvasElement, token }))}px`;
    await expectRegion(root);

    await expect(read('outline-style')).toBe('none');
    await expect(read('border-start-start-radius')).toBe('0px');

    await userEvent.tab();
    await expect(root).toHaveFocus();

    await expect(read('outline-style')).toBe('solid');
    await expect(read('outline-width')).toBe(
      measure('--dy-border-width-focus'),
    );
    await expect(read('outline-offset')).toBe(
      `-${measure('--dy-border-width-focus')}`,
    );
    await expect(read('border-start-start-radius')).toBe(
      measure('--dy-border-radius-rounded-container'),
    );
    await expect(read('box-shadow')).toBe('none');
  },
});

/**
 * A container 320px wide, with a reader's own text spacing on top. The line
 * scrolls inside the region, the page doesn't, and the text isn't cut off
 * below.
 */
export const NarrowWithTextSpacing = meta.story({
  tags: ['test-only'],
  render: () => (
    <div data-container="" data-text-spacing="true" style={{ inlineSize: 320 }}>
      <style>{TEXT_SPACING}</style>
      <ScrollRegion aria-label={NAME} data-region="">
        {renderCode(LONG_LINE)}
      </ScrollRegion>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const container = readContainer(canvasElement);
    const root = readRoot(canvasElement);
    await expectRegion(root);

    // The spacing reaches the code, so the checks below test something.
    await expect(
      readStyle({
        cssProperty: 'letter-spacing',
        element: readElement({ node: root.querySelector('code') }),
      }),
    ).not.toBe('normal');
    await expect(container.scrollWidth).toBe(container.clientWidth);
    await expect(root.scrollHeight).toBe(root.clientHeight);
  },
});

/**
 * Two blocks, one inside the other. The region fills its container with no
 * spacing or border, and its content is as wide as the line it holds.
 */
export const BlockLayout = meta.story({
  tags: ['test-only'],
  render: () => (
    <div data-container="">
      <ScrollRegion aria-label={NAME} data-region="">
        {renderCode(LONG_LINE)}
      </ScrollRegion>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const root = readRoot(canvasElement);
    await expectRegion(root);
    await expect(root.children).toHaveLength(1);
    const content = readElement({ node: root.firstElementChild });

    await expect(content.tagName).toBe('DIV');
    await expect(content).not.toHaveAttribute('role');
    await expect(readStyle({ cssProperty: 'overflow-x', element: root })).toBe(
      'auto',
    );
    for (const element of [root, content]) {
      const read = (cssProperty: string) => readStyle({ cssProperty, element });
      await expect(read('display')).toBe('block');
      await expect(read('padding-inline-start')).toBe('0px');
      await expect(read('padding-block-start')).toBe('0px');
      await expect(read('border-block-start-width')).toBe('0px');
    }
    await expect(root.offsetWidth).toBe(
      readContainer(canvasElement).offsetWidth,
    );
    await expect(content.offsetWidth).toBe(root.scrollWidth);
  },
});

const longRef = createRef<HTMLDivElement>();
const shortRef = createRef<HTMLDivElement>();

/**
 * `ref` and the native attributes reach the same `<div>` whether the content
 * overflows or fits.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  args: { onClick: fn() },
  argTypes: {
    onClick: createArgType({
      category: 'HTML Attributes',
      description: 'A native attribute, here to show that they pass through.',
      type: 'React.MouseEventHandler<HTMLDivElement>',
    }),
  },
  render: ({ onClick }) => (
    <>
      <ScrollRegion
        aria-label={NAME}
        data-analytics="long"
        id="long"
        onClick={onClick}
        ref={longRef}
      >
        {renderCode(LONG_LINE)}
      </ScrollRegion>
      <ScrollRegion
        aria-label="TSX code 2"
        data-analytics="short"
        id="short"
        onClick={onClick}
        ref={shortRef}
      >
        {renderCode(SHORT_LINE)}
      </ScrollRegion>
    </>
  ),
  play: async ({ args, canvasElement }) => {
    const long = readElement({ node: canvasElement.querySelector('#long') });
    const short = readElement({ node: canvasElement.querySelector('#short') });
    await expectRegion(long);
    await expectPlain(short);

    await expect(longRef.current).toBe(long);
    await expect(shortRef.current).toBe(short);
    await expect(long).toHaveAttribute('data-analytics', 'long');
    await expect(short).toHaveAttribute('data-analytics', 'short');

    await userEvent.click(long);
    await userEvent.click(short);
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
});

/**
 * What the server sends: the plain `<div>` even for a long line, since only
 * the browser can tell whether it fits. The region shown is the same one once
 * it has been measured.
 */
export const ServerMarkup = meta.story({
  tags: ['test-only'],
  play: async ({ args, canvasElement }) => {
    const server = document.createElement('div');
    server.innerHTML = renderToString(
      <ScrollRegion {...args} data-region="" />,
    );
    const root = readRoot(server);

    await expect(root).toHaveTextContent('supportedBrowsers');
    await expect(root.children).toHaveLength(1);
    await expectPlain(root);
    await expect(
      await within(canvasElement).findByRole('region', { name: NAME }),
    ).toHaveAttribute('tabindex', '0');
  },
});

/**
 * Both states Figma draws, at rest and focused, compared with the rendered
 * styles. It proves which tokens render where; layout and behavior rest on the
 * other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: () => (
    <>
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        return (
          <ScrollRegion aria-label={key} data-conformance={key} key={key}>
            {renderCode(LONG_LINE)}
          </ScrollRegion>
        );
      })}
    </>
  ),
  play: async ({ canvasElement }) => {
    await expect(REJECTS_UNNAMED).toBe(true);
    await expect(REJECTS_ATTRIBUTES).toBe(true);

    const failures = await checkConformance({
      canvasElement,
      cases: CONFORMANCE_CASES,
    });
    if (failures) {
      await expect(failures).toEqual([]);
    }
  },
});
