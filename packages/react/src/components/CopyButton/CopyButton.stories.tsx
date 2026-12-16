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
import facts from '@package-specs/copy-button/copy-button.facts.json';
import { createRef } from 'react';
import { expect, fn, userEvent, waitFor } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Announcer } from '../Announcer';
import { CopyButton } from './CopyButton';
import styles from './CopyButton.module.css';
import type { CopyButtonProps } from './CopyButton.types';

const COPY_BUTTON_VARIANTS = [
  'outlined',
  'ghost',
] as const satisfies readonly NonNullable<CopyButtonProps['variant']>[];

/** The type CopyButton extends, for the props table (TS-01, D8). */
const HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-disabled' | 'aria-label' | 'aria-labelledby' | 'children' | 'dangerouslySetInnerHTML' | 'disabled' | 'type'>";

const LABEL = 'Copy short bio';
const BIO = 'Daniel Yuschick is a design systems architect.';
const FAILED = "Couldn't copy to the clipboard.";

/** How long the copied state lasts, in milliseconds. */
const COPIED_MS = 5000;

/**
 * The text spacing a reader can set, at WCAG 1.4.12's values. It's scoped to
 * one story's container, because every story shares the Documentation page.
 */
const TEXT_SPACING =
  '[data-text-spacing="true"] * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } [data-text-spacing="true"] p { margin-block-end: 2em !important; }';

const ROW_STYLE = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 'var(--dy-space-s)',
} satisfies React.CSSProperties;

const BUTTON_FIELDS = {
  ...CONFORMANCE_BOX_FIELDS,
  // Figma's fixed heights are minimum heights (button/D8).
  minHeight: 'min-block-size',
  // The gap between the icon and the label (button/D34).
  itemSpacing: 'column-gap',
};

/**
 * The selector for one of CopyButton's own `<span>`s, by its class. Button's
 * label can nest at any depth, so the stories never count levels into it.
 */
function selectPart(name: string): string {
  const className = styles[name];
  if (className === undefined) {
    throw new Error(`CopyButton.module.css has no .${name} class.`);
  }
  return `.${className}`;
}

interface CreateIconLayersOptions {
  /** The state's Button in Figma, which holds the Icon. */
  path: string;
  state: string;
}

/** The Icon, its glyph and the glyph's path, which Figma draws once per state. */
const createIconLayers = ({
  path,
  state,
}: CreateIconLayersOptions): ConformanceLayers => ({
  [`${path}/0:Icon`]: {
    fields: {
      fill: 'background-color',
      height: 'block-size',
      width: 'inline-size',
    },
    none: { fill: 'transparent' },
    part: 'span:has(> svg)',
    state,
  },
  [`${path}/0:Icon/0:Glyph`]: {
    fields: { fill: 'fill' },
    // height and width: SVG geometry (D11).
    ignored: ['height', 'width'],
    none: { fill: 'none' },
    part: 'svg',
    state,
  },
  [`${path}/0:Icon/0:Glyph/0:Vector`]: {
    fields: { fill: 'fill', stroke: 'stroke' },
    // height and width: SVG geometry (D11).
    ignored: ['height', 'width'],
    none: { fill: 'none' },
    part: 'svg > :first-child',
    state,
  },
});

const CONFORMANCE_LAYERS: ConformanceLayers = {
  root: {
    fields: { fill: 'background-color', radius: 'border-start-start-radius' },
    // Every other field: nothing wraps the Button, so Figma's frame around it
    // has no layout of its own in code (D1).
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
    part: 'root',
  },
  'root/0:Button': {
    fields: BUTTON_FIELDS,
    // alignCounter, alignPrimary and layoutMode: Button's own (D1, D11).
    // minWidth: stands in for the cell both labels share (D11), checked by
    // KeepsItsSize.
    ignored: ['alignCounter', 'alignPrimary', 'layoutMode', 'minWidth'],
    none: CONFORMANCE_BOX_NONE,
    part: 'root',
  },
  ...createIconLayers({ path: 'root/0:Button', state: 'default' }),
  'root/0:Button/1:Button': {
    fields: CONFORMANCE_TEXT_FIELDS,
    // letterSpacing: stays unset, because Figma's value is 0 (D1).
    // lineHeight and textStyle: Button's (D11).
    ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
    part: selectPart('action'),
  },
  'root/0:Countdown sweep (aria-hidden)': {
    fields: { fill: 'background-color' },
    // radius: the token less the border's width, checked by Sweep (D2).
    // x and y: the sweep sits inside the border, checked by Sweep (D2).
    ignored: ['radius', 'x', 'y'],
    part: selectPart('sweep'),
    state: 'copied',
  },
  'root/1:Button': {
    fields: BUTTON_FIELDS,
    // alignCounter, alignPrimary and layoutMode: Button's own (D1, D11).
    ignored: ['alignCounter', 'alignPrimary', 'layoutMode'],
    none: CONFORMANCE_BOX_NONE,
    part: 'root',
    state: 'copied',
  },
  ...createIconLayers({ path: 'root/1:Button', state: 'copied' }),
  'root/1:Button/1:Button': {
    fields: CONFORMANCE_TEXT_FIELDS,
    // letterSpacing: stays unset, because Figma's value is 0 (D1).
    // lineHeight and textStyle: Button's (D11).
    ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
    part: selectPart('copied'),
    state: 'copied',
  },
};

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: facts.payload,
  layers: CONFORMANCE_LAYERS,
});

// These only compile while the types reject a button with nothing to copy or no
// text label, a `filled` one, and the props only CopyButton sets (D6, D8).
interface NoTextProps {
  children: string;
}
const REJECTS_NO_TEXT: NoTextProps extends CopyButtonProps ? false : true =
  true;
interface NoChildrenProps {
  text: string;
}
const REJECTS_NO_CHILDREN: NoChildrenProps extends CopyButtonProps
  ? false
  : true = true;
interface ElementChildrenProps {
  children: React.ReactElement;
  text: string;
}
const REJECTS_ELEMENT_CHILDREN: ElementChildrenProps extends CopyButtonProps
  ? false
  : true = true;
interface FilledProps {
  children: string;
  text: string;
  variant: 'filled';
}
const REJECTS_FILLED: FilledProps extends CopyButtonProps ? false : true = true;
const REJECTS_PROPS: Extract<
  keyof CopyButtonProps,
  | 'aria-disabled'
  | 'aria-labelledby'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'disabled'
  | 'iconLeading'
  | 'iconTrailing'
  | 'intent'
  | 'isDisabled'
  | 'isPending'
  | 'size'
  | 'style'
  | 'type'
> extends never
  ? true
  : false = true;

/** The `<span>`s CopyButton puts in the Button's label. `sweep` is only there while copied. */
function readParts(button: HTMLElement) {
  const readPart = (name: string) => button.querySelector(selectPart(name));
  return {
    action: readElement({ node: readPart('action') }),
    copied: readElement({ node: readPart('copied') }),
    labels: readElement({ node: readPart('labels') }),
    sweep: readPart('sweep'),
  };
}

const readSweep = (button: HTMLElement) =>
  readElement({ node: readParts(button).sweep });

const readRegion = (canvasElement: HTMLElement) =>
  readElement({ node: canvasElement.querySelector('[aria-live="polite"]') });

interface WithClipboardOptions {
  /** `undefined` is an insecure page, which has no clipboard. */
  clipboard: Pick<Clipboard, 'writeText'> | undefined;
  run: () => Promise<void>;
}

/**
 * Replaces the clipboard while a story's checks run, then gives the real one
 * back, so the buttons really copy when someone tries them in Storybook.
 */
async function withClipboard({ clipboard, run }: WithClipboardOptions) {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: clipboard,
  });
  try {
    await run();
  } finally {
    Reflect.deleteProperty(navigator, 'clipboard');
  }
}

const createWriteText = () =>
  fn((_text: string): Promise<void> => Promise.resolve());

/** Waits for the cross-fade too, so axe never measures a label mid-fade. */
async function expectCopied(button: HTMLElement) {
  await waitFor(() =>
    expect(readParts(button).labels).toHaveAttribute('data-copied', 'true'),
  );
  const { action, copied } = readParts(button);
  await waitFor(() =>
    expect(readStyle({ cssProperty: 'opacity', element: copied })).toBe('1'),
  );
  await waitFor(() =>
    expect(readStyle({ cssProperty: 'opacity', element: action })).toBe('0'),
  );
  await expect(action).toHaveAttribute('aria-hidden', 'true');
  await expect(copied).not.toHaveAttribute('aria-hidden');
  await expect(readSweep(button)).toHaveAttribute('aria-hidden', 'true');
}

async function expectAtRest(button: HTMLElement) {
  const { action, copied, labels, sweep } = readParts(button);
  await expect(labels).not.toHaveAttribute('data-copied');
  await expect(readStyle({ cssProperty: 'opacity', element: action })).toBe(
    '1',
  );
  await expect(readStyle({ cssProperty: 'opacity', element: copied })).toBe(
    '0',
  );
  await expect(action).not.toHaveAttribute('aria-hidden');
  await expect(copied).toHaveAttribute('aria-hidden', 'true');
  await expect(sweep).toBeNull();
}

interface ExpectCopyOptions {
  button: HTMLElement;
  canvasElement: HTMLElement;
  /** Copies with a mouse or a key, once the button has focus. */
  press: () => Promise<void>;
}

/** One whole copy: the text, the confirmation, the announcement, and the same button, size and focus. */
async function expectCopy({ button, canvasElement, press }: ExpectCopyOptions) {
  const writeText = createWriteText();
  await withClipboard({
    clipboard: { writeText },
    run: async () => {
      const { height, width } = button.getBoundingClientRect();
      const glyph = button.querySelector('svg')?.innerHTML;
      await expectAtRest(button);
      await expect(readRegion(canvasElement)).toBeEmptyDOMElement();

      await press();

      await expect(writeText).toHaveBeenCalledOnce();
      await expect(writeText).toHaveBeenCalledWith(BIO);
      await expectCopied(button);
      await expect(button).toHaveAccessibleName('Copied');
      await expect(button.querySelector('svg')?.innerHTML).not.toBe(glyph);
      await waitFor(() =>
        expect(readRegion(canvasElement)).toHaveTextContent('Copied'),
      );
      await expect(button).toHaveFocus();
      await expect(button).toBeInTheDocument();
      const copiedBox = button.getBoundingClientRect();
      await expect(copiedBox.height).toBe(height);
      await expect(copiedBox.width).toBe(width);
    },
  });
}

/** Copies, then lets a story look at the button while it shows "Copied". */
async function copyWithMouse(button: HTMLElement) {
  await withClipboard({
    clipboard: { writeText: createWriteText() },
    run: async () => {
      await userEvent.click(button);
      await expectCopied(button);
    },
  });
}

interface SeekSweepOptions {
  button: HTMLElement;
  currentTime: number;
}

/** Holds the sweep at one point of its five seconds. */
function seekSweep({ button, currentTime }: SeekSweepOptions): HTMLElement {
  const sweep = readSweep(button);
  const [animation] = sweep.getAnimations();
  if (!animation) {
    throw new Error('Expected the sweep to be animating.');
  }
  animation.pause();
  animation.currentTime = currentTime;
  return sweep;
}

const meta = preview.meta({
  title: 'Components/CopyButton',
  component: CopyButton,
  args: {
    children: LABEL,
    text: BIO,
  },
  argTypes: {
    'aria-label': createArgType({
      control: 'text',
      description:
        'The name at rest, for a visible label that repeats on the page. It starts with the visible label, such as "Copy: TSX code 3". Left out, the visible label is the name.',
      type: 'string',
    }),
    children: createArgType({
      control: 'text',
      description:
        'The visible action, such as "Copy alt text". It’s the accessible name too, unless `aria-label` is set. Required.',
      type: 'string',
    }),
    copiedAriaLabel: createArgType({
      control: 'text',
      description:
        'The name while the button shows "Copied", for a visible label that repeats on the page. It starts with "Copied", such as "Copied: TSX code 3". Left out, the name is "Copied".',
      type: 'string',
    }),
    ref: createArgType({
      description: 'A ref to the rendered `<button>`.',
      type: 'React.Ref<HTMLButtonElement>',
    }),
    text: createArgType({
      control: 'text',
      description: 'What’s copied. Required.',
      type: 'string',
    }),
    variant: createArgType({
      defaultValue: 'outlined',
      description:
        'The visual style: `outlined` by itself, and `ghost` inside a container with a border of its own.',
      options: COPY_BUTTON_VARIANTS,
      type: 'Variant',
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
        component: `A button that copies a fixed string to the clipboard, such as code, alt text, a bio or a link, and confirms it in place. For five seconds after a copy it shows a check and "Copied", a sweep behind the label counts the time down, and the result is announced. The button never changes size. Another copy starts the five seconds again.

\`\`\`tsx
import { CopyButton } from '@dy/react';

<CopyButton text={bio}>Copy short bio</CopyButton>;
\`\`\`

**It needs an Announcer.** The app needs one \`Announcer\` at its root, and CopyButton throws without one. A modal makes the rest of the page inert, so a CopyButton inside a modal needs an \`Announcer\` in the modal too.

**Variants.** Use \`outlined\` by itself, and \`ghost\` inside a container that has its own border. There's no \`filled\`, because copying is never a region's main action.

**Labels that repeat.** When the same label appears more than once on a page, use \`aria-label\` and \`copiedAriaLabel\` to say what each button copies. People who use speech control say the words they see, so \`aria-label\` must start with the visible label, and \`copiedAriaLabel\` must start with "Copied". The types can't check that. Either one can be set without the other.

\`\`\`tsx
<CopyButton
  aria-label="Copy: TSX code 3"
  copiedAriaLabel="Copied: TSX code 3"
  text={code}
  variant="ghost"
>
  Copy
</CopyButton>
\`\`\`

**When a copy fails.** The browser can refuse, and a page that isn't served over HTTPS has no clipboard. The button then stays as it was, and "Couldn't copy to the clipboard." is announced.

**\`onClick\`** is called on every press, after the copy starts. It doesn't mean that the copy succeeded.`,
      },
    },
  },
});

/**
 * The button in its bare minimum use, at rest: one native `<button>` with the
 * copy icon, named by its visible label. "Copied" is already there, but it
 * can't be seen and isn't part of the name.
 */
export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole('button', { name: LABEL });

    await expect(button.tagName).toBe('BUTTON');
    await expect(button).toHaveAttribute('type', 'button');
    await expect(button).not.toHaveAttribute('aria-label');
    await expect(button).not.toHaveAttribute('aria-pressed');
    await expect(canvas.getAllByRole('button')).toHaveLength(1);
    // Nothing wraps it: the Announcer's regions are its siblings.
    await expect(button.previousElementSibling).toHaveAttribute('aria-live');
    await expectAtRest(button);
    await expect(readRegion(canvasElement)).toBeEmptyDOMElement();
  },
});

/**
 * Both variants. `outlined` has a visible border and stands by itself. `ghost`
 * has none, for a container that has its own.
 */
export const Variants = meta.story({
  render: (args) => (
    <div style={ROW_STYLE}>
      {COPY_BUTTON_VARIANTS.map((variant) => (
        <CopyButton key={variant} {...args} variant={variant}>
          {`Copy ${variant}`}
        </CopyButton>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const TRANSPARENT = 'rgba(0, 0, 0, 0)';
    const readBorder = (name: string) =>
      readStyle({
        cssProperty: 'border-block-start-color',
        element: canvas.getByRole('button', { name }),
      });

    await expect(readBorder('Copy outlined')).not.toBe(TRANSPARENT);
    await expect(readBorder('Copy ghost')).toBe(TRANSPARENT);
  },
});

/**
 * A copy with a mouse. The button copies its text, shows a check and "Copied",
 * and announces it. It's still the same button, with the same size and focus.
 */
export const CopyWithMouse = meta.story({
  tags: ['test-only'],
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole('button', { name: LABEL });

    await expectCopy({
      button,
      canvasElement,
      press: () => userEvent.click(button),
    });
  },
});

/**
 * Keyboard use: Tab reaches the button and Enter copies, with the same result
 * as a mouse.
 */
export const CopyWithEnter = meta.story({
  tags: ['test-only'],
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole('button', { name: LABEL });
    await userEvent.tab();
    await expect(button).toHaveFocus();

    await expectCopy({
      button,
      canvasElement,
      press: async () => {
        await userEvent.keyboard('{Enter}');
      },
    });
  },
});

/**
 * Keyboard use: Tab reaches the button and Space copies, with the same result
 * as a mouse.
 */
export const CopyWithSpace = meta.story({
  tags: ['test-only'],
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole('button', { name: LABEL });
    await userEvent.tab();
    await expect(button).toHaveFocus();

    await expectCopy({
      button,
      canvasElement,
      press: async () => {
        await userEvent.keyboard(' ');
      },
    });
  },
});

/**
 * A second copy while the button still shows "Copied". The sweep starts again
 * from full, with its five seconds ahead of it, and the copy is announced
 * again.
 */
export const CopyAgain = meta.story({
  tags: ['test-only'],
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole('button', { name: LABEL });
    const writeText = createWriteText();

    await withClipboard({
      clipboard: { writeText },
      run: async () => {
        await userEvent.click(button);
        await expectCopied(button);
        await waitFor(() =>
          expect(readRegion(canvasElement)).toHaveTextContent('Copied'),
        );
        const sweep = seekSweep({ button, currentTime: 4000 });
        const [first] = sweep.getAnimations();
        const announced: string[] = [];
        const observer = new MutationObserver((records) => {
          for (const { addedNodes } of records) {
            announced.push(
              ...[...addedNodes].map((node) => node.textContent ?? ''),
            );
          }
        });
        observer.observe(readRegion(canvasElement), { childList: true });

        await userEvent.click(button);

        await expect(writeText).toHaveBeenCalledTimes(2);
        await waitFor(() => expect(first?.playState).toBe('idle'));
        const [second, ...others] = sweep.getAnimations();
        await expect(others).toHaveLength(0);
        await expect(Number(second?.currentTime)).toBeLessThan(4000);
        await expect(second?.effect?.getTiming().duration).toBe(COPIED_MS);
        await waitFor(() => expect(announced).toEqual(['Copied']));
        observer.disconnect();
        await expectCopied(button);
      },
    });
  },
});

/**
 * A copy the browser refuses. The button doesn't change at all, and the
 * failure is announced.
 */
export const Refused = meta.story({
  tags: ['test-only'],
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole('button', { name: LABEL });
    const before = button.outerHTML;

    await withClipboard({
      clipboard: {
        writeText: () => Promise.reject(new Error('Permission denied')),
      },
      run: async () => {
        await userEvent.click(button);
        await waitFor(() =>
          expect(readRegion(canvasElement)).toHaveTextContent(FAILED),
        );
      },
    });

    await expect(button.outerHTML).toBe(before);
    await expectAtRest(button);
  },
});

/**
 * A page that isn't served over HTTPS, which has no clipboard. The button
 * doesn't change at all, and the failure is announced.
 */
export const NoClipboard = meta.story({
  tags: ['test-only'],
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole('button', { name: LABEL });
    const before = button.outerHTML;

    await withClipboard({
      clipboard: undefined,
      run: async () => {
        await userEvent.click(button);
        await waitFor(() =>
          expect(readRegion(canvasElement)).toHaveTextContent(FAILED),
        );
      },
    });

    await expect(button.outerHTML).toBe(before);
    await expectAtRest(button);
  },
});

const NAMES = [
  { atRest: 'Copy', copied: 'Copied', id: 'neither', props: {} },
  {
    atRest: 'Copy: TSX code 1',
    copied: 'Copied',
    id: 'aria-label',
    props: { 'aria-label': 'Copy: TSX code 1' },
  },
  {
    atRest: 'Copy',
    copied: 'Copied: TSX code 2',
    id: 'copied-aria-label',
    props: { copiedAriaLabel: 'Copied: TSX code 2' },
  },
  {
    atRest: 'Copy: TSX code 3',
    copied: 'Copied: TSX code 3',
    id: 'both',
    props: {
      'aria-label': 'Copy: TSX code 3',
      copiedAriaLabel: 'Copied: TSX code 3',
    },
  },
];

/**
 * Four buttons with the same visible label: with neither name set, with
 * `aria-label`, with `copiedAriaLabel`, and with both. At rest and while
 * copied, each name starts with the words that are visible then.
 */
export const Names = meta.story({
  render: ({ text }) => (
    <div style={ROW_STYLE}>
      {NAMES.map(({ id, props }) => (
        <CopyButton key={id} {...props} id={id} text={text}>
          Copy
        </CopyButton>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const { atRest, copied, id } of NAMES) {
      const button = readElement({
        node: canvasElement.querySelector(`#${id}`),
      });
      await expect(button).toHaveAccessibleName(atRest);

      await copyWithMouse(button);

      await expect(button).toHaveAccessibleName(copied);
      await expect(button.hasAttribute('aria-label')).toBe(copied !== 'Copied');
    }
  },
});

/**
 * Labels shorter and longer than "Copied". Both labels share one cell, so each
 * button is as wide as the wider one and keeps its size through a copy.
 */
export const KeepsItsSize = meta.story({
  tags: ['test-only'],
  render: ({ text }) => (
    <div style={ROW_STYLE}>
      <CopyButton text={text}>Go</CopyButton>
      <CopyButton text={text}>Copy the whole biography</CopyButton>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ['Go', 'Copy the whole biography']) {
      const button = canvas.getByRole('button', { name });
      const { action, copied, labels } = readParts(button);
      const { height, width } = button.getBoundingClientRect();

      await expect(labels.offsetWidth).toBe(
        Math.max(action.offsetWidth, copied.offsetWidth),
      );
      await expect(action.getBoundingClientRect().top).toBe(
        copied.getBoundingClientRect().top,
      );

      await copyWithMouse(button);

      await expect(button.getBoundingClientRect().height).toBe(height);
      await expect(button.getBoundingClientRect().width).toBe(width);
    }
  },
});

/**
 * The sweep fills the Button inside its border, follows its corners, and lies
 * over its fill but under its icon and label, so a hovered Button doesn't hide
 * it. It empties toward the inline start over the five seconds.
 */
export const Sweep = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={ROW_STYLE}>
      {COPY_BUTTON_VARIANTS.map((variant) => (
        <CopyButton
          key={variant}
          {...args}
          data-sweep={variant}
          variant={variant}
        >
          {`Copy ${variant}`}
        </CopyButton>
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement, step }) => {
    const commands = getBrowserCommands();
    const border = measureToken({
      container: canvasElement,
      token: '--dy-border-width-default',
    });
    const radius = measureToken({
      container: canvasElement,
      token: '--dy-border-radius-rounded',
    });

    for (const variant of COPY_BUTTON_VARIANTS) {
      const button = canvas.getByRole('button', { name: `Copy ${variant}` });
      await copyWithMouse(button);

      await step(`${variant}: inside the border`, async () => {
        const sweep = seekSweep({ button, currentTime: 0 });
        const outer = button.getBoundingClientRect();
        const inner = sweep.getBoundingClientRect();

        await expect(inner.left).toBeCloseTo(outer.left + border, 1);
        await expect(inner.right).toBeCloseTo(outer.right - border, 1);
        await expect(inner.top).toBeCloseTo(outer.top + border, 1);
        await expect(inner.bottom).toBeCloseTo(outer.bottom - border, 1);
        await expect(
          readStyle({
            cssProperty: 'border-start-start-radius',
            element: sweep,
          }),
        ).toBe(`${String(radius - border)}px`);
      });

      await step(
        `${variant}: over a hovered fill, under the label`,
        async () => {
          const selector = `[data-sweep="${variant}"]`;
          await commands?.forcePseudoState(selector, ['hover']);
          const { copied } = readParts(button);
          const { height, left, top, width } = copied.getBoundingClientRect();
          // Topmost first, so this is the order they're painted in, reversed.
          const layers = document
            .elementsFromPoint(left + width / 2, top + height / 2)
            .filter((element) =>
              [button, copied, readSweep(button)].includes(
                readElement({ node: element }),
              ),
            );
          await expect(layers).toEqual([copied, readSweep(button), button]);
          if (commands) {
            await expect(
              readStyle({ cssProperty: 'background-color', element: button }),
            ).not.toBe('rgba(0, 0, 0, 0)');
          }
          await commands?.forcePseudoState(selector, []);
        },
      );

      await step(`${variant}: empties toward the start`, async () => {
        const sweep = seekSweep({ button, currentTime: COPIED_MS / 2 });
        await expect(
          readStyle({ cssProperty: 'clip-path', element: sweep }),
        ).toBe('inset(0px 50% 0px 0px)');
        await expect(
          readStyle({ cssProperty: 'transform', element: sweep }),
        ).toBe('none');
      });
    }
  },
});

/**
 * In a right-to-left container the sweep is mirrored, so it still empties
 * toward the inline start, which is the right there.
 */
export const RightToLeft = meta.story({
  tags: ['test-only'],
  args: { children: 'نسخ السيرة' },
  render: (args) => (
    <div dir="rtl" lang="ar">
      <CopyButton {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'نسخ السيرة' });
    await copyWithMouse(button);
    const sweep = seekSweep({ button, currentTime: COPIED_MS / 2 });

    await expect(readStyle({ cssProperty: 'transform', element: sweep })).toBe(
      'matrix(-1, 0, 0, 1, 0, 0)',
    );
    await expect(readStyle({ cssProperty: 'clip-path', element: sweep })).toBe(
      'inset(0px 50% 0px 0px)',
    );
  },
});

/**
 * With reduced motion there's no sweep and no cross-fade. The check and
 * "Copied" still appear, at once.
 */
export const ReducedMotion = meta.story({
  tags: ['test-only'],
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: LABEL });
    const { action, copied } = readParts(button);
    const readDurations = () =>
      [action, copied].map((element) =>
        readStyle({ cssProperty: 'transition-duration', element }),
      );
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    await expect(readDurations()).toEqual(['0.15s', '0.15s']);

    await commands.emulateMedia({ reducedMotion: 'reduce' });
    try {
      await expect(readDurations()).toEqual(['0s', '0s']);
      await copyWithMouse(button);
      await expect(
        readStyle({ cssProperty: 'display', element: readSweep(button) }),
      ).toBe('none');
      await expect(button).toHaveAccessibleName('Copied');
    } finally {
      await commands.emulateMedia({ reducedMotion: null });
    }
    await expect(
      readStyle({ cssProperty: 'display', element: readSweep(button) }),
    ).toBe('block');
  },
});

/**
 * In forced colors there's no sweep, because the browser would paint it over
 * the button in a color of its own. The check and "Copied" still appear.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: LABEL });
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }

    await commands.emulateMedia({ forcedColors: 'active' });
    try {
      await copyWithMouse(button);
      await expect(
        readStyle({ cssProperty: 'display', element: readSweep(button) }),
      ).toBe('none');
      await expect(button).toHaveAccessibleName('Copied');
    } finally {
      await commands.emulateMedia({ forcedColors: null });
    }
  },
});

/**
 * A long label in a container 320px wide, with a reader's own text spacing on
 * top. The label wraps inside the button and nothing is cut off. While copied
 * the button keeps that height, with "Copied" on the first line.
 */
export const LongLabelWithTextSpacing = meta.story({
  tags: ['test-only'],
  args: {
    children: 'Copy the alternative text of the photograph at the top',
  },
  render: (args) => (
    <div data-text-spacing="true" style={{ inlineSize: 320 }}>
      <style>{TEXT_SPACING}</style>
      <CopyButton {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: /^Copy the/ });
    const container = readElement({ node: button.parentElement });
    const { action, copied } = readParts(button);
    const { height, width } = button.getBoundingClientRect();

    // The spacing reaches the label, so the checks below test something.
    await expect(
      readStyle({ cssProperty: 'letter-spacing', element: action }),
    ).not.toBe('normal');
    const readLineCount = (element: HTMLElement) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return new Set([...range.getClientRects()].map(({ top }) => top)).size;
    };
    await expect(readLineCount(action)).toBeGreaterThan(1);
    await expect(readLineCount(copied)).toBe(1);
    await expect(container.scrollWidth).toBe(container.clientWidth);
    await expect(button.scrollHeight).toBe(button.clientHeight);

    await copyWithMouse(button);

    await expect(button.getBoundingClientRect().height).toBe(height);
    await expect(button.getBoundingClientRect().width).toBe(width);
    const range = document.createRange();
    range.selectNodeContents(action);
    const [firstLine] = range.getClientRects();
    range.selectNodeContents(copied);
    await expect(range.getBoundingClientRect().top).toBe(firstLine?.top);
  },
});

const buttonRef = createRef<HTMLButtonElement>();

/**
 * `ref`, `onClick` and a native attribute reach the `<button>`. The browser
 * refuses this copy, and `onClick` is still called.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  args: { onClick: fn() },
  argTypes: {
    onClick: createArgType({
      category: 'HTML Attributes',
      description:
        'Called on every press, after the copy starts. It doesn’t mean that the copy succeeded.',
      type: 'React.MouseEventHandler<HTMLButtonElement>',
    }),
  },
  render: (args) => (
    <CopyButton {...args} data-analytics="bio" id="bio" ref={buttonRef} />
  ),
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole('button', { name: LABEL });
    const writeText = fn((_text: string) => Promise.reject(new Error('No')));

    await expect(buttonRef.current).toBe(button);
    await expect(button).toHaveAttribute('data-analytics', 'bio');
    await expect(button).toHaveAttribute('id', 'bio');

    await withClipboard({
      clipboard: { writeText },
      run: async () => {
        await userEvent.click(button);
      },
    });

    await expect(writeText).toHaveBeenCalledOnce();
    await expect(args.onClick).toHaveBeenCalledOnce();
    await expect(args.onClick).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'click' }),
    );
    await expectAtRest(button);
  },
});

/**
 * Both variants in both states Figma draws, at rest and copied, compared with
 * the rendered styles. The Button draws all of it except the sweep. It proves
 * which tokens render where; behavior rests on the other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: ({ text }) => (
    <div style={ROW_STYLE}>
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        return (
          <CopyButton
            data-conformance={key}
            data-state={axes.state}
            key={key}
            text={text}
            variant={getConformanceAxis({
              axes,
              name: 'variant',
              options: COPY_BUTTON_VARIANTS,
            })}
          >
            Copy
          </CopyButton>
        );
      })}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(REJECTS_NO_TEXT).toBe(true);
    await expect(REJECTS_NO_CHILDREN).toBe(true);
    await expect(REJECTS_ELEMENT_CHILDREN).toBe(true);
    await expect(REJECTS_FILLED).toBe(true);
    await expect(REJECTS_PROPS).toBe(true);

    // Copied is a state a person reaches, not a prop, so get there by copying.
    for (const button of canvasElement.querySelectorAll(
      '[data-state="copied"]',
    )) {
      await copyWithMouse(readElement({ node: button }));
    }

    const failures = await checkConformance({
      canvasElement,
      cases: CONFORMANCE_CASES,
    });
    if (failures) {
      await expect(failures).toEqual([]);
    }
  },
});
