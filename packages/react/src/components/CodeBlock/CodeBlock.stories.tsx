import {
  CONFORMANCE_BOX_FIELDS,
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
import facts from '@package-specs/code-block/code-block.facts.json';
import { createRef } from 'react';
import { expect, fn, spyOn, userEvent, waitFor, within } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Announcer } from '../Announcer';
import { CodeBlock } from './CodeBlock';
import { CODE_TOKEN_ROLES } from './CodeBlock.types';
import type {
  CodeBlockProps,
  CodeToken,
  CodeTokenRole,
} from './CodeBlock.types';

/** The type CodeBlock extends, for the props table (TS-01, D8). */
const HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLElement>, 'aria-label' | 'aria-labelledby' | 'children' | 'dangerouslySetInnerHTML' | 'role' | 'tabIndex'>";

const NAME = 'TSX code 1';
const SHORT_CODE = 'const isShort = true;';
const LONG_CODE =
  "export const supportedBrowsers = ['Chrome', 'Edge', 'Firefox', 'Opera', 'Safari', 'Samsung Internet'].map((browser) => browser.toLowerCase());";

/** Every role, two blank lines in a row, and lines that start with spaces. */
const HIGHLIGHTED_CODE = `// Greets one person.
function greet(name) {
  const greeting = 'Hello';


  return greeting + name;
}`;

/** `HIGHLIGHTED_CODE`, split the way an app's highlighter would (D1). */
const HIGHLIGHTED_LINES: CodeToken[][] = [
  [{ role: 'comment', text: '// Greets one person.' }],
  [
    { role: 'keyword', text: 'function' },
    { role: 'plain', text: ' ' },
    { role: 'name', text: 'greet' },
    { role: 'punctuation', text: '(' },
    { role: 'plain', text: 'name' },
    { role: 'punctuation', text: ')' },
    { role: 'plain', text: ' ' },
    { role: 'punctuation', text: '{' },
  ],
  [
    { role: 'plain', text: '  ' },
    { role: 'keyword', text: 'const' },
    { role: 'plain', text: ' greeting ' },
    { role: 'punctuation', text: '=' },
    { role: 'plain', text: ' ' },
    { role: 'string', text: "'Hello'" },
    { role: 'punctuation', text: ';' },
  ],
  [],
  [],
  [
    { role: 'plain', text: '  ' },
    { role: 'keyword', text: 'return' },
    { role: 'plain', text: ' greeting ' },
    { role: 'punctuation', text: '+' },
    { role: 'plain', text: ' name' },
    { role: 'punctuation', text: ';' },
  ],
  [{ role: 'punctuation', text: '}' }],
];

const COLOR_SCHEMES = ['light', 'dark'] as const;

/** The token each role is drawn with (D2). */
const ROLE_COLORS = {
  comment: 'var(--dy-color-text-code-comment)',
  keyword: 'var(--dy-color-text-code-keyword)',
  name: 'var(--dy-color-text-code-name)',
  plain: 'var(--dy-color-text-default)',
  punctuation: 'var(--dy-color-text-code-punctuation)',
  string: 'var(--dy-color-text-code-string)',
} satisfies Record<CodeTokenRole, string>;

/**
 * The text spacing a reader can set, at WCAG 1.4.12's values. It's scoped to
 * one story's container, because every story shares the Documentation page.
 */
const TEXT_SPACING =
  '[data-text-spacing="true"] * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } [data-text-spacing="true"] p { margin-block-end: 2em !important; }';

const STACK_STYLE = {
  display: 'grid',
  gap: 'var(--dy-space-m)',
} satisfies React.CSSProperties;

/** Figma's layout of a frame, which the Layout story checks instead. */
const LAYOUT_FIELDS = ['alignCounter', 'alignPrimary', 'layoutMode'];

/** A frame's zeros, which have no token. The Layout story checks the root's. */
const ZERO_FIELDS = [
  'itemSpacing',
  'paddingBottom',
  'paddingLeft',
  'paddingRight',
  'paddingTop',
];

/**
 * A layer CopyButton draws. CodeBlock sets nothing on it, and CopyButton's own
 * Conformance story compares the same facts (D9).
 */
const COPY_BUTTON_LAYER = {
  fields: {},
  ignored: [
    ...LAYOUT_FIELDS,
    ...ZERO_FIELDS,
    'fill',
    'fontFamily',
    'fontSize',
    'fontStyle',
    'height',
    'letterSpacing',
    'lineHeight',
    'minHeight',
    'minWidth',
    'radius',
    'stroke',
    'textStyle',
    'width',
    'x',
    'y',
  ],
  part: 'button',
};

/** Every layer CopyButton draws, at rest and copied. */
const COPY_BUTTON_PATHS = [
  'root/0:Header/1:CopyButton',
  'root/0:Header/1:CopyButton/0:Button',
  'root/0:Header/1:CopyButton/0:Button/0:Icon',
  'root/0:Header/1:CopyButton/0:Button/0:Icon/0:Glyph',
  'root/0:Header/1:CopyButton/0:Button/0:Icon/0:Glyph/0:Vector',
  'root/0:Header/1:CopyButton/0:Button/1:Button',
  'root/0:Header/1:CopyButton/0:Countdown sweep (aria-hidden)',
  'root/0:Header/1:CopyButton/1:Button',
  'root/0:Header/1:CopyButton/1:Button/0:Icon',
  'root/0:Header/1:CopyButton/1:Button/0:Icon/0:Glyph',
  'root/0:Header/1:CopyButton/1:Button/0:Icon/0:Glyph/0:Vector',
  'root/0:Header/1:CopyButton/1:Button/1:Button',
];

const CONFORMANCE_LAYERS: ConformanceLayers = {
  root: {
    fields: {
      fill: 'background-color',
      radius: 'border-start-start-radius',
      stroke: 'border-block-start-color',
    },
    // strokeWidth: --dy-border-width-default, checked by Layout (D4).
    // width: Figma's specimen widths, since the block fills its container (D10).
    ignored: [...LAYOUT_FIELDS, ...ZERO_FIELDS, 'strokeWidth', 'width'],
    part: 'root',
  },
  'root/0:Header': {
    fields: {
      fill: CONFORMANCE_BOX_FIELDS.fill,
      itemSpacing: 'column-gap',
      paddingBottom: CONFORMANCE_BOX_FIELDS.paddingBottom,
      paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
      paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
      paddingTop: CONFORMANCE_BOX_FIELDS.paddingTop,
      stroke: 'border-block-end-color',
    },
    // strokeWidth: 0 in the facts, because Figma sets it on one side only. The
    // Layout story checks the divider's width (D4).
    ignored: [...LAYOUT_FIELDS, 'strokeWidth'],
    none: { fill: 'transparent' },
    part: ':scope > div:first-child',
  },
  'root/0:Header/0:Language (figcaption)': {
    fields: { fill: 'background-color' },
    // Typography's frame, which has no layout of its own in code (D9).
    ignored: [...LAYOUT_FIELDS, ...ZERO_FIELDS],
    none: { fill: 'transparent' },
    part: ':scope > div:first-child > span',
  },
  'root/0:Header/0:Language (figcaption)/0:Label': {
    fields: CONFORMANCE_TEXT_FIELDS,
    // letterSpacing, lineHeight and textStyle: Typography's (D9).
    ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
    part: ':scope > div:first-child > span',
  },
  ...Object.fromEntries(
    COPY_BUTTON_PATHS.map((path) => [path, COPY_BUTTON_LAYER]),
  ),
  'root/1:ScrollRegion › pre': {
    fields: {
      fill: CONFORMANCE_BOX_FIELDS.fill,
      paddingBottom: CONFORMANCE_BOX_FIELDS.paddingBottom,
      paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
      paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
      paddingTop: CONFORMANCE_BOX_FIELDS.paddingTop,
    },
    // itemSpacing: 0 around one element, so there's nothing to space (D2).
    // stroke and strokeWidth: ScrollRegion's focus ring, which its own
    // Conformance story compares and Keyboard sees drawn here (D9).
    ignored: [...LAYOUT_FIELDS, 'itemSpacing', 'stroke', 'strokeWidth'],
    none: { fill: 'transparent' },
    part: 'pre',
  },
  'root/1:ScrollRegion › pre/0:Code (code)': {
    fields: { fontSize: 'font-size' },
    // fill: mixed, one color per role, checked by Roles (D2).
    // letterSpacing: stays unset, because Figma's value is 0 (D2).
    // lineHeight: --dy-font-line-height-default, checked by Layout (D2).
    ignored: ['fill', 'letterSpacing', 'lineHeight'],
    part: 'pre > code',
  },
};

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: facts.payload,
  layers: CONFORMANCE_LAYERS,
});

// These only compile while the types reject a block with no name, no code or no
// language, a role with no color, and the attributes CodeBlock owns or removes
// (TS-01, TS-08, D7, D8).
interface RequiredProps {
  'aria-label': string;
  code: string;
  languageText: string;
}
const ACCEPTS_REQUIRED: RequiredProps extends CodeBlockProps ? true : false =
  true;
const REJECTS_UNNAMED: Omit<RequiredProps, 'aria-label'> extends CodeBlockProps
  ? false
  : true = true;
const REJECTS_NO_CODE: Omit<RequiredProps, 'code'> extends CodeBlockProps
  ? false
  : true = true;
const REJECTS_NO_LANGUAGE: Omit<
  RequiredProps,
  'languageText'
> extends CodeBlockProps
  ? false
  : true = true;
interface UnknownRoleProps extends RequiredProps {
  lines: { role: 'variable'; text: string }[][];
}
const REJECTS_UNKNOWN_ROLE: UnknownRoleProps extends CodeBlockProps
  ? false
  : true = true;
const REJECTS_ATTRIBUTES: Extract<
  keyof CodeBlockProps,
  | 'aria-labelledby'
  | 'children'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'style'
  | 'tabIndex'
> extends never
  ? true
  : false = true;

/** The parts of one block, found by where they are. */
function readParts(figure: HTMLElement) {
  const button = within(figure).getByRole('button');
  const code = within(figure).getByRole('code');
  const pre = code.closest('pre');
  const [header, body] = figure.querySelectorAll<HTMLElement>(':scope > div');
  const language = header?.querySelector<HTMLElement>(':scope > span');
  const region = body?.querySelector<HTMLElement>(':scope > div');
  if (!body || !header || !language || !pre || !region) {
    throw new Error('Expected every part of the block.');
  }
  return { body, button, code, header, language, pre, region };
}

/** Reads one element's styles, and those in pixels as numbers. */
function createStyleReader(element: HTMLElement) {
  const read = (cssProperty: string) => readStyle({ cssProperty, element });
  return {
    read,
    readNumber: (cssProperty: string) => Number.parseFloat(read(cssProperty)),
  };
}

/** What someone gets by selecting all of the code. */
function readSelectedText(code: HTMLElement): string {
  const selection = getSelection();
  selection?.selectAllChildren(code);
  const text = selection?.toString() ?? '';
  selection?.removeAllRanges();
  return text;
}

const meta = preview.meta({
  title: 'Components/CodeBlock',
  component: CodeBlock,
  args: {
    'aria-label': NAME,
    code: SHORT_CODE,
    languageText: 'TSX',
  },
  argTypes: {
    'aria-label': createArgType({
      control: 'text',
      description:
        'What the code is, such as "TSX code 3". It names the figure, the copy button and the code while it scrolls, so it must be unique on the page and never empty. Required.',
      type: 'string',
    }),
    code: createArgType({
      control: 'text',
      description:
        'The code, copied exactly as written. With no `lines`, it’s also what’s shown. Required.',
      type: 'string',
    }),
    languageText: createArgType({
      control: 'text',
      description: 'The language’s short name, such as "TSX". Required.',
      type: 'string',
    }),
    lines: createArgType({
      description:
        'The highlighted code: one array of `{ role, text }` tokens per line, empty for a blank line. It must spell out `code`, or what’s shown and what’s copied differ. Left out, `code` is shown as plain text.',
      type: 'CodeToken[][]',
    }),
    ref: createArgType({
      description: 'A ref to the rendered `<figure>`.',
      type: 'React.Ref<HTMLElement>',
    }),
    ...createAdditionalTableGroups({ htmlAttributes: HTML_ATTRIBUTES }),
  },
  decorators: [
    (Story) => (
      <Announcer>
        <Story />
      </Announcer>
    ),
  ],
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `A block of code with its language and a copy button, for code that stands by itself in an article or in documentation. For code inside a sentence, use a \`<code>\` element.

\`\`\`tsx
import { CodeBlock } from '@dy/react';

<CodeBlock
  aria-label="TSX code 3"
  code={code}
  languageText="TSX"
  lines={highlight(code)}
/>;
\`\`\`

**It needs an Announcer.** The app needs one \`Announcer\` at its root, and CodeBlock throws without one, because its copy button does. A modal makes the rest of the page inert, so a CodeBlock inside a modal needs an \`Announcer\` in the modal too.

**Naming it.** \`aria-label\` names the figure, the copy button ("Copy: TSX code 3") and the code while it scrolls, so it must be unique on the page. Number the blocks, or say what the code does.

**Highlighting.** CodeBlock never highlights anything itself. Run a highlighter in the app, on the server if you can, and pass the result as \`lines\`: one array per line, empty for a blank line, of \`{ role, text }\`. \`role\` is \`comment\`, \`keyword\`, \`name\`, \`plain\`, \`punctuation\` or \`string\`. Don't put line breaks in \`text\`. Without \`lines\`, the code is plain text.

**\`lines\` must spell out \`code\`.** The button always copies \`code\`, and nothing checks that the two match, so make both from the same string.

**Where it goes.** It fills its container and has no margin. Long lines scroll inside it. Put it on \`--dy-color-surface-page\`, \`--dy-color-surface-raised\` or \`--dy-color-surface-sunken\`, which the copy button's focus ring has contrast with where it reaches past the block's edge.`,
      },
    },
  },
});

/**
 * The block in its bare minimum use: a name, a language and one short line of
 * plain code. It's a figure, with no landmark and no caption, and only the copy
 * button is a tab stop.
 */
export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const figure = canvas.getByRole('figure', { name: NAME });
    const { button, code, language, pre } = readParts(figure);

    await expect(figure.tagName).toBe('FIGURE');
    await expect(figure).not.toHaveAttribute('role');
    await expect(language).toHaveTextContent('TSX');
    await expect(button).toHaveAccessibleName(`Copy: ${NAME}`);
    await expect(button).toHaveTextContent('Copy');
    await expect(pre).toHaveAttribute('translate', 'no');
    await expect(code.textContent).toBe(SHORT_CODE);
    await expect(code.children).toHaveLength(0);

    await expect(canvas.queryByRole('banner')).toBeNull();
    await expect(canvas.queryByRole('region')).toBeNull();
    await expect(canvasElement.querySelector('header, figcaption')).toBeNull();
  },
});

/**
 * Highlighted code that uses every role, in light and dark mode. Each role but
 * `plain` has a color of its own, plain code has the block's, and only comments
 * are italic. axe checks the contrast of each color in both modes.
 */
export const Roles = meta.story({
  args: { code: HIGHLIGHTED_CODE, lines: HIGHLIGHTED_LINES },
  render: (args) => (
    <div style={{ display: 'grid' }}>
      {COLOR_SCHEMES.map((colorScheme) => (
        <div
          key={colorScheme}
          style={{
            backgroundColor: 'var(--dy-color-surface-page)',
            colorScheme,
            padding: 'var(--dy-space-m)',
          }}
        >
          <CodeBlock {...args} aria-label={`Code in ${colorScheme} mode`} />
          {CODE_TOKEN_ROLES.map((role) => (
            <span
              data-testid={`${colorScheme}-${role}`}
              hidden
              key={role}
              style={{ color: ROLE_COLORS[role] }}
            />
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // Plain code has no element, so every element is one of the others.
    const highlighted = HIGHLIGHTED_LINES.flat().filter(
      ({ role }) => role !== 'plain',
    );
    const fills = new Set<string>();

    for (const colorScheme of COLOR_SCHEMES) {
      const figure = canvas.getByRole('figure', {
        name: `Code in ${colorScheme} mode`,
      });
      const { code } = readParts(figure);
      const tokens = code.querySelectorAll<HTMLElement>(':scope > *');
      const readExpectedColor = (role: CodeTokenRole) =>
        readStyle({
          cssProperty: 'color',
          element: canvas.getByTestId(`${colorScheme}-${role}`),
        });
      const { read: readCode } = createStyleReader(code);

      fills.add(
        readStyle({ cssProperty: 'background-color', element: figure }),
      );
      await expect(readCode('color')).toBe(readExpectedColor('plain'));
      await expect(readCode('font-style')).toBe('normal');

      await expect(tokens).toHaveLength(highlighted.length);
      for (const [index, { role, text }] of highlighted.entries()) {
        const token = tokens.item(index);
        const { read } = createStyleReader(token);
        await expect(token.tagName).toBe('SPAN');
        await expect(token.textContent).toBe(text);
        await expect(read('color')).toBe(readExpectedColor(role));
        await expect(read('color')).not.toBe(readCode('color'));
        await expect(read('font-style')).toBe(
          role === 'comment' ? 'italic' : 'normal',
        );
      }
    }

    // The two modes really differ, so axe measures both.
    await expect(fills.size).toBe(COLOR_SCHEMES.length);
  },
});

/**
 * The same code with `lines` and without. Both show `code` exactly, with its
 * blank lines and leading spaces, and selecting either one gives it back.
 */
export const HighlightedAndPlain = meta.story({
  args: { code: HIGHLIGHTED_CODE },
  render: ({ code, languageText }) => (
    <div style={STACK_STYLE}>
      <CodeBlock
        aria-label="Highlighted code"
        code={code}
        languageText={languageText}
        lines={HIGHLIGHTED_LINES}
      />
      <CodeBlock
        aria-label="Plain code"
        code={code}
        languageText={languageText}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const heights: number[] = [];
    for (const name of ['Highlighted code', 'Plain code']) {
      const { code, pre } = readParts(canvas.getByRole('figure', { name }));
      await expect(code.textContent).toBe(HIGHLIGHTED_CODE);
      await expect(readSelectedText(code)).toBe(HIGHLIGHTED_CODE);
      heights.push(pre.offsetHeight);
    }
    await expect(heights[0]).toBe(heights[1]);
  },
});

/**
 * A copy of highlighted code. The button copies `code` exactly as written, here
 * with a trailing line break that isn't in `lines`, and both its names say which
 * block it belongs to.
 */
export const CopiesCode = meta.story({
  args: { code: `${HIGHLIGHTED_CODE}\n`, lines: HIGHLIGHTED_LINES },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: `Copy: ${NAME}` });

    const writeText = spyOn(navigator.clipboard, 'writeText');
    writeText.mockResolvedValue(undefined);

    await userEvent.click(button);

    await expect(writeText).toHaveBeenCalledOnce();
    await expect(writeText).toHaveBeenCalledWith(`${HIGHLIGHTED_CODE}\n`);
    await waitFor(() => expect(button).toHaveAccessibleName(`Copied: ${NAME}`));
    await expect(button).toHaveFocus();
    // The labels cross-fade, and axe mustn't measure one halfway.
    await waitFor(() =>
      expect(
        readStyle({
          cssProperty: 'opacity',
          element: canvas.getByText('Copied', { selector: 'button *' }),
        }),
      ).toBe('1'),
    );
    writeText.mockRestore();
  },
});

/**
 * Keyboard use, with a block whose code fits and one whose code doesn't. Tab
 * reaches each copy button, then the code only where it overflows, and the
 * right arrow key scrolls it there.
 */
export const Keyboard = meta.story({
  tags: ['test-only'],
  render: ({ languageText }) => (
    <div style={{ ...STACK_STYLE, maxInlineSize: '20rem' }}>
      <CodeBlock
        aria-label="Short code"
        code={SHORT_CODE}
        languageText={languageText}
      />
      <CodeBlock
        aria-label="Long code"
        code={LONG_CODE}
        languageText={languageText}
      />
      <button type="button">After</button>
    </div>
  ),
  play: async ({ canvas, step }) => {
    const region = await canvas.findByRole('region', { name: 'Long code' });
    const long = canvas.getByRole('figure', { name: 'Long code' });
    await expect(readParts(long).region).toBe(region);
    await expect(canvas.getAllByRole('region')).toHaveLength(1);

    await step('Tab skips code that fits', async () => {
      await userEvent.tab();
      await expect(
        canvas.getByRole('button', { name: 'Copy: Short code' }),
      ).toHaveFocus();
      await userEvent.tab();
      await expect(
        canvas.getByRole('button', { name: 'Copy: Long code' }),
      ).toHaveFocus();
    });

    await step('Tab reaches code that overflows, with a ring', async () => {
      await userEvent.tab();
      await expect(region).toHaveFocus();
      await expect(
        readStyle({ cssProperty: 'outline-style', element: region }),
      ).toBe('solid');
    });

    // The browser scrolls only for trusted input, which only a test run has.
    const commands = getBrowserCommands();
    if (commands) {
      await step('The right arrow key scrolls the code', async () => {
        await expect(region.scrollLeft).toBe(0);
        await commands.pressKey('ArrowRight');
        await waitFor(() => expect(region.scrollLeft).toBeGreaterThan(0));
      });
    }

    await step('Tab leaves the block', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
    });
  },
});

/**
 * The copy button with keyboard focus. Its ring is taller than the header's
 * padding, so it reaches the block's edge, and nothing around it clips. Only
 * the body clips, inside the block's rounded corners.
 */
export const FocusRing = meta.story({
  tags: ['test-only'],
  args: { code: LONG_CODE },
  play: async ({ canvas, canvasElement }) => {
    const figure = canvas.getByRole('figure');
    const { body, button, header } = readParts(figure);
    const measure = (token: string) =>
      measureToken({ container: canvasElement, token });

    // ScrollRegion measures itself first, and is a tab stop from then on.
    await canvas.findByRole('region', { name: NAME });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(
      readStyle({ cssProperty: 'outline-style', element: button }),
    ).toBe('solid');

    const buttonStyle = createStyleReader(button);
    const bodyStyle = createStyleReader(body);
    const reach =
      buttonStyle.readNumber('outline-width') +
      buttonStyle.readNumber('outline-offset');
    await expect(reach).toBeGreaterThan(
      createStyleReader(header).readNumber('padding-block-start'),
    );
    for (const element of [header, figure]) {
      for (const cssProperty of ['overflow-x', 'overflow-y']) {
        await expect(readStyle({ cssProperty, element })).toBe('visible');
      }
    }

    await expect(readStyle({ cssProperty: 'overflow-x', element: body })).toBe(
      'clip',
    );
    const inner =
      measure('--dy-border-radius-rounded-container') -
      measure('--dy-border-width-default');
    await expect(bodyStyle.readNumber('border-end-start-radius')).toBe(inner);
    await expect(bodyStyle.readNumber('border-end-end-radius')).toBe(inner);
    await expect(bodyStyle.readNumber('border-start-start-radius')).toBe(0);
  },
});

/**
 * Code with a line longer than its block can show, in a container 320px wide
 * and in a grid of the same width, with a reader's own text spacing on top.
 * Each block stays as wide as its container and scrolls its own code.
 */
export const LongLines = meta.story({
  tags: ['test-only'],
  render: ({ languageText }) => (
    <div data-text-spacing="true" style={STACK_STYLE}>
      <style>{TEXT_SPACING}</style>
      <div data-testid="Code in a block" style={{ inlineSize: 320 }}>
        <CodeBlock
          aria-label="Code in a block"
          code={LONG_CODE}
          languageText={languageText}
        />
      </div>
      <div
        data-testid="Code in a grid"
        style={{ display: 'grid', inlineSize: 320 }}
      >
        <CodeBlock
          aria-label="Code in a grid"
          code={LONG_CODE}
          languageText={languageText}
        />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ['Code in a block', 'Code in a grid']) {
      const region = await canvas.findByRole('region', { name });
      const figure = canvas.getByRole('figure', { name });
      const container = canvas.getByTestId(name);
      const { code, pre } = readParts(figure);

      await expect(figure.offsetWidth).toBe(320);
      await expect(container.scrollWidth).toBe(container.clientWidth);
      await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
      await expect(region.scrollHeight).toBe(region.clientHeight);
      // As wide as its line, so the space after the line scrolls with it.
      await expect(pre.offsetWidth).toBe(region.scrollWidth);
      // The spacing reaches the code, so these checks test something.
      await expect(
        readStyle({ cssProperty: 'letter-spacing', element: code }),
      ).not.toBe('normal');
    }
    await expect(document.documentElement.scrollWidth).toBe(
      document.documentElement.clientWidth,
    );
  },
});

/**
 * A language name too long for one row of a narrow block. It wraps, and the
 * copy button moves to a row of its own, at the inline start.
 */
export const LongLanguage = meta.story({
  tags: ['test-only'],
  args: {
    languageText: 'TypeScript with embedded GraphQL queries and fragments',
  },
  render: (args) => (
    <div data-testid="container" style={{ inlineSize: 320 }}>
      <CodeBlock {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const { button, header, language } = readParts(canvas.getByRole('figure'));
    const container = canvas.getByTestId('container');
    const headerStyle = createStyleReader(header);

    await expect(language.offsetHeight).toBeGreaterThan(
      createStyleReader(language).readNumber('line-height') * 1.5,
    );
    await expect(button.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      language.getBoundingClientRect().bottom,
    );
    await expect(button.getBoundingClientRect().left).toBeCloseTo(
      header.getBoundingClientRect().left +
        headerStyle.readNumber('padding-inline-start'),
      0,
    );
    await expect(container.scrollWidth).toBe(container.clientWidth);
  },
});

/**
 * In forced colors the browser replaces the fill and the code's colors, and the
 * border and the divider stay, because they're real borders.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  args: { code: HIGHLIGHTED_CODE, lines: HIGHLIGHTED_LINES },
  play: async ({ canvas }) => {
    const figure = canvas.getByRole('figure');
    const { code, header } = readParts(figure);
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }

    await commands.emulateMedia({ forcedColors: 'active' });
    try {
      for (const token of code.children) {
        await expect(readStyle({ cssProperty: 'color', element: token })).toBe(
          readStyle({ cssProperty: 'color', element: code }),
        );
      }
      for (const [element, side] of [
        [figure, 'border-block-start'],
        [header, 'border-block-end'],
      ] satisfies [HTMLElement, string][]) {
        await expect(readStyle({ cssProperty: `${side}-style`, element })).toBe(
          'solid',
        );
        await expect(
          createStyleReader(element).readNumber(`${side}-width`),
        ).toBeGreaterThan(0);
        await expect(
          readStyle({ cssProperty: `${side}-color`, element }),
        ).not.toBe(
          readStyle({ cssProperty: 'background-color', element: figure }),
        );
      }
    } finally {
      await commands.emulateMedia({ forcedColors: null });
    }
  },
});

/**
 * The anatomy: a header and a body in a figure as wide as its container, with
 * the language at one end and the button at the other, and the code in one
 * `<code>` that never wraps.
 */
export const Layout = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div data-testid="container">
      <CodeBlock {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const figure = canvas.getByRole('figure');
    const { body, button, code, header, language, pre, region } =
      readParts(figure);
    const codeStyle = createStyleReader(code);
    const figureStyle = createStyleReader(figure);
    const headerStyle = createStyleReader(header);
    const preStyle = createStyleReader(pre);
    const border = measureToken({
      container: canvasElement,
      token: '--dy-border-width-default',
    });

    await expect(figure.children).toHaveLength(2);
    await expect(
      [header, language, body, region].map(({ tagName }) => tagName),
    ).toEqual(['DIV', 'SPAN', 'DIV', 'DIV']);
    await expect(code.tagName).toBe('CODE');
    await expect(figure.offsetWidth).toBe(
      canvas.getByTestId('container').offsetWidth,
    );
    for (const side of [
      'margin-block-start',
      'margin-block-end',
      'margin-inline-start',
      'margin-inline-end',
      'padding-block-start',
      'padding-block-end',
      'padding-inline-start',
      'padding-inline-end',
    ]) {
      await expect(figureStyle.read(side)).toBe('0px');
    }
    for (const side of ['block-start', 'inline-start']) {
      await expect(figureStyle.read(`border-${side}-style`)).toBe('solid');
      await expect(figureStyle.readNumber(`border-${side}-width`)).toBe(border);
    }

    await expect(body.getBoundingClientRect().top).toBe(
      header.getBoundingClientRect().bottom,
    );

    await expect(headerStyle.read('display')).toBe('flex');
    await expect(headerStyle.read('align-items')).toBe('center');
    await expect(headerStyle.read('justify-content')).toBe('space-between');
    await expect(headerStyle.read('border-block-end-style')).toBe('solid');
    await expect(headerStyle.readNumber('border-block-end-width')).toBe(border);
    await expect(headerStyle.readNumber('border-block-start-width')).toBe(0);
    await expect(button.getBoundingClientRect().right).toBeCloseTo(
      header.getBoundingClientRect().right -
        headerStyle.readNumber('padding-inline-end'),
      0,
    );

    await expect(preStyle.read('white-space')).toBe('pre');
    await expect(pre.offsetWidth).toBe(region.clientWidth);
    for (const { read } of [preStyle, codeStyle]) {
      await expect(read('font-variant-ligatures')).toBe('none');
    }
    for (const cssProperty of [
      'font-family',
      'font-size',
      'font-weight',
      'line-height',
    ]) {
      await expect(codeStyle.read(cssProperty)).toBe(
        preStyle.read(cssProperty),
      );
    }
    const probe = document.createElement('div');
    probe.style.font =
      'var(--dy-font-weight-regular) var(--dy-font-size-body-s) / var(--dy-font-line-height-default) var(--dy-font-family-code)';
    canvasElement.append(probe);
    const probeStyle = createStyleReader(probe);
    await expect(preStyle.read('font-family')).toBe(
      probeStyle.read('font-family'),
    );
    await expect(preStyle.read('font-weight')).toBe(
      probeStyle.read('font-weight'),
    );
    await expect(preStyle.read('line-height')).toBe(
      probeStyle.read('line-height'),
    );
    probe.remove();
  },
});

/**
 * In a right-to-left container the header is mirrored: the language is at the
 * right with the wider space beside it, and the copy button is at the left. The
 * code still reads left to right, from the left edge, as it's written.
 */
export const RightToLeft = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div dir="rtl">
      <CodeBlock {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const { button, code, header, language, pre } = readParts(
      canvas.getByRole('figure'),
    );
    const headerStyle = createStyleReader(header);
    const preStyle = createStyleReader(pre);
    const measure = (token: string) =>
      measureToken({ container: canvasElement, token });

    await expect(headerStyle.readNumber('padding-inline-start')).toBe(
      measure('--dy-space-m'),
    );
    await expect(headerStyle.readNumber('padding-inline-end')).toBe(
      measure('--dy-space-xs'),
    );
    await expect(language.getBoundingClientRect().left).toBeGreaterThan(
      button.getBoundingClientRect().right,
    );

    await expect(pre).toHaveAttribute('dir', 'ltr');
    await expect(preStyle.read('direction')).toBe('ltr');
    await expect(code.getBoundingClientRect().left).toBeCloseTo(
      pre.getBoundingClientRect().left +
        preStyle.readNumber('padding-inline-start'),
      0,
    );
  },
});

const figureRef = createRef<HTMLElement>();

/**
 * `ref`, `onClick` and other native attributes reach the `<figure>`.
 */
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
  render: (args) => (
    <CodeBlock
      {...args}
      data-analytics="example"
      id="example"
      ref={figureRef}
    />
  ),
  play: async ({ args, canvas }) => {
    const figure = canvas.getByRole('figure', { name: NAME });

    await expect(figureRef.current).toBe(figure);
    await expect(figure).toHaveAttribute('data-analytics', 'example');
    await expect(figure).toHaveAttribute('id', 'example');

    await userEvent.click(readParts(figure).pre);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

/**
 * The root, the header, the language and the code as Figma draws them, compared
 * with the rendered styles. CopyButton and ScrollRegion compare their own parts
 * in their own stories. It proves which tokens render where; layout and
 * behavior rest on the other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  args: { code: HIGHLIGHTED_CODE, lines: HIGHLIGHTED_LINES },
  render: (args) => (
    <>
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        return <CodeBlock key={key} {...args} data-conformance={key} />;
      })}
    </>
  ),
  play: async ({ canvasElement }) => {
    await expect(ACCEPTS_REQUIRED).toBe(true);
    await expect(REJECTS_UNNAMED).toBe(true);
    await expect(REJECTS_NO_CODE).toBe(true);
    await expect(REJECTS_NO_LANGUAGE).toBe(true);
    await expect(REJECTS_UNKNOWN_ROLE).toBe(true);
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
