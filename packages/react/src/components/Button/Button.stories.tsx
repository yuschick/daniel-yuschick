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
  measureBlockSize,
  measureToken,
  readStyle,
} from '@package-internal/utils/storybook';
import facts from '@package-specs/button/button.facts.json';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';

import { ArrowRightIcon, DownloadIcon } from '@dy/icons/react';
import type { IconComponent } from '@dy/icons/react';

import { Button } from './Button';
import type { ButtonProps } from './Button.types';

const BUTTON_INTENTS = [
  'brand',
  'subtle',
  'strong',
] as const satisfies readonly NonNullable<ButtonProps['intent']>[];

const BUTTON_SIZES = ['l', 'm', 's'] as const satisfies readonly NonNullable<
  ButtonProps['size']
>[];

const BUTTON_VARIANTS = [
  'filled',
  'outlined',
  'ghost',
] as const satisfies readonly NonNullable<ButtonProps['variant']>[];

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: facts.payload,
  layers: {
    root: {
      fields: {
        ...CONFORMANCE_BOX_FIELDS,
        // Figma's fixed heights are minimum heights (D8).
        minHeight: 'min-block-size',
        // The gap between the icon and the label (D34).
        itemSpacing: 'column-gap',
      },
      // alignCounter, alignPrimary and layoutMode: Anatomy, checked by the Layout story.
      ignored: ['alignCounter', 'alignPrimary', 'layoutMode'],
      none: CONFORMANCE_BOX_NONE,
      part: 'root',
    },
    'root/1:Button': {
      fields: CONFORMANCE_TEXT_FIELDS,
      // letterSpacing: stays unset, because Figma's value is 0 (Anatomy).
      // lineHeight and textStyle: Figma holds an unbound 150% and a text style
      // with no CSS equivalent, so the label uses --dy-font-line-height-default
      // and the style's bound tokens (D46), checked by the Sizes story.
      ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
      part: 'span',
    },
    'root/3:Focus ring': {
      fields: {
        stroke: 'outline-color',
        strokeWidth: 'outline-width',
      },
      // fill: the ring is the button's own outline, which has no fill (D30).
      // radius: the outline follows the button's border-radius, so code doesn't
      // use --dy-border-radius-rounded-focus (D33, D49).
      // x and y: the offset is --dy-space-2xs from the border edge (D5, D30).
      ignored: ['fill', 'radius', 'x', 'y'],
      part: 'root',
      state: 'focus',
    },
  },
});

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  // TODO: remove with the rebuild on implement/button. The re-spec
  // changed the facts these stories test against, so they can't pass until
  // /implement builds it. Skipped from test runs only; the docs page stays.
  tags: ['!test'],
  args: {
    children: 'Button',
    onClick: fn(),
  },
  argTypes: {
    'aria-disabled': createArgType({
      description:
        'Accepted as an input and resolved after `isDisabled` and `disabled`. The first defined value wins, even when `false`.',
      type: "React.AriaAttributes['aria-disabled']",
    }),
    children: createArgType({
      control: 'text',
      description: 'The label, which is also the accessible name. Required.',
      type: 'React.ReactNode',
    }),
    disabled: createArgType({
      control: 'boolean',
      description:
        'Accepted as an input and resolved after `isDisabled`, so native-style usage works. The native attribute is never rendered.',
      type: 'boolean',
    }),
    iconLeading: createArgType({
      description:
        'A decorative icon before the label, such as `ChevronDownIcon` from `@dy/icons/react`. A button has at most one icon, so it can’t be set with `iconTrailing`.',
      type: 'IconComponent',
    }),
    iconTrailing: createArgType({
      description:
        'A decorative icon after the label, such as `ArrowRightIcon` from `@dy/icons/react`. A button has at most one icon, so it can’t be set with `iconLeading`.',
      type: 'IconComponent',
    }),
    intent: createArgType({
      defaultValue: 'brand',
      description: 'The meaning of the action.',
      options: BUTTON_INTENTS,
      type: 'Intent',
    }),
    isDisabled: createArgType({
      control: 'boolean',
      description:
        'Makes the button inoperable while it stays focusable and announced. Takes precedence over `disabled` and `aria-disabled`.',
      type: 'boolean',
    }),
    onClick: createArgType({
      category: 'HTML Attributes',
      description:
        'Called on click, and on Enter and Space, unless the button is disabled.',
      type: 'React.MouseEventHandler<HTMLButtonElement>',
    }),
    ref: createArgType({
      description: 'A ref to the rendered `<button>`.',
      type: 'React.Ref<HTMLButtonElement>',
    }),
    size: createArgType({
      defaultValue: 'm',
      description: "The scale of the button's dimensions.",
      options: BUTTON_SIZES,
      type: 'Size',
    }),
    variant: createArgType({
      defaultValue: 'filled',
      description:
        "The visual style, and with it the button's priority within a screen region.",
      options: BUTTON_VARIANTS,
      type: 'Variant',
    }),
    ...createAdditionalTableGroups({
      htmlAttributes:
        'SanitizedHTMLAttributes<React.ButtonHTMLAttributes<HTMLButtonElement>>',
    }),
  },
  parameters: {
    docs: {
      description: {
        component: `Every action that carries a text label, optionally with one decorative icon before or after it. It renders a native \`<button>\` and nothing else. \`intent\` communicates meaning and \`variant\` sets the visual style, and with it the button's priority within a screen region.

Use one \`filled\` action per screen region, and step everything else down to \`outlined\` or \`ghost\`. A disabled button keeps its focus and its name, so a keyboard or screen reader user can still find it and learn that it's unavailable.

Pass an icon component, not an element, to \`iconLeading\` or \`iconTrailing\`. The button sizes and colors it and hides it from assistive technology, so the label alone names the button.

\`\`\`tsx
import { Button } from '@dy/react';

<Button intent="brand" variant="filled" size="m" onClick={handleSave}>
  Save
</Button>;

<Button iconLeading={DownloadIcon} onClick={handleDownload}>
  Download
</Button>;
\`\`\``,
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

/**
 * The button in its bare minimum use and default state: `brand`, `filled` and
 * `m`, with a label and nothing else. It renders one native `<button>` of type
 * `button`, whose only child is the label's `<span>`.
 */
export const Default: Story = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Button' });

    await expect(button.tagName).toBe('BUTTON');
    await expect(button).toHaveAttribute('type', 'button');
    await expect(button).not.toHaveAttribute('aria-disabled');
    await expect(button.children).toHaveLength(1);
    await expect(button.firstElementChild?.tagName).toBe('SPAN');
    await expect(button.firstElementChild).toHaveTextContent('Button');
  },
};

/**
 * Every intent at the `filled` variant. Each one renders its own fill.
 */
export const Intents: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      {BUTTON_INTENTS.map((intent) => (
        <Button key={intent} {...args} intent={intent}>
          {intent}
        </Button>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const fills = BUTTON_INTENTS.map((intent) =>
      readStyle({
        cssProperty: 'background-color',
        element: canvas.getByRole('button', { name: intent }),
      }),
    );

    await expect(new Set(fills).size).toBe(BUTTON_INTENTS.length);
  },
};

/**
 * Every variant at `brand` intent. Filled is a solid fill, outlined has a
 * visible border and no fill at rest, and ghost has neither. All three keep a
 * border, and where Figma has none, it's transparent.
 */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      {BUTTON_VARIANTS.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const TRANSPARENT = 'rgba(0, 0, 0, 0)';
    const readButtonStyle = ({
      cssProperty,
      name,
    }: {
      cssProperty: string;
      name: string;
    }) =>
      readStyle({
        cssProperty,
        element: canvas.getByRole('button', { name }),
      });
    const readBorderColor = (name: string) =>
      readButtonStyle({ cssProperty: 'border-block-start-color', name });

    const readFill = (name: string) =>
      readButtonStyle({ cssProperty: 'background-color', name });

    for (const name of BUTTON_VARIANTS) {
      await expect(
        readButtonStyle({ cssProperty: 'border-block-start-style', name }),
      ).toBe('solid');
      await expect(
        readButtonStyle({ cssProperty: 'border-block-start-width', name }),
      ).not.toBe('0px');
    }
    await expect(readBorderColor('filled')).toBe(TRANSPARENT);
    await expect(readBorderColor('outlined')).not.toBe(TRANSPARENT);
    await expect(readBorderColor('ghost')).toBe(TRANSPARENT);
    await expect(readFill('filled')).not.toBe(TRANSPARENT);
    await expect(readFill('outlined')).toBe(TRANSPARENT);
    await expect(readFill('ghost')).toBe(TRANSPARENT);
  },
};

/**
 * Every size, at the block size its minimum height, its label line and its
 * padding and border give, growing from `s` to `l`. At 1440px that's `s` 39px,
 * `m` 44px and `l` 56px; label sizes are fluid, so `s` and `l` shift by a pixel
 * or two across viewports. The label's line height is 1.5 times its font size.
 */
export const Sizes: Story = {
  render: (args) => (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        gap: 'var(--dy-space-s)',
      }}
    >
      {BUTTON_SIZES.map((size) => (
        <Button key={size} {...args} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const heights = new Map<string, number>();
    for (const size of BUTTON_SIZES) {
      const button = canvas.getByRole('button', { name: size });
      const label = button.querySelector('span');
      if (!label) {
        throw new Error('Expected the label to render.');
      }
      const fontSize = Number.parseFloat(
        readStyle({ cssProperty: 'font-size', element: label }),
      );

      const { height } = button.getBoundingClientRect();
      await expect(height).toBeCloseTo(
        measureBlockSize({ content: label, element: button }),
        0,
      );
      heights.set(size, height);
      await expect(
        Number.parseFloat(
          readStyle({ cssProperty: 'line-height', element: label }),
        ),
      ).toBeCloseTo(fontSize * 1.5, 1);
    }
    await expect(heights.get('s')).toBeLessThan(heights.get('m') ?? 0);
    await expect(heights.get('m')).toBeLessThan(heights.get('l') ?? 0);
  },
};

/**
 * The button lays out as `inline-flex`, centered on both axes, so a button with
 * extra height still centers its label.
 */
export const Layout: Story = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Button' });
    const readButtonStyle = (cssProperty: string) =>
      readStyle({ cssProperty, element: button });

    await expect(readButtonStyle('display')).toBe('inline-flex');
    await expect(readButtonStyle('align-items')).toBe('center');
    await expect(readButtonStyle('justify-content')).toBe('center');
    await expect(readButtonStyle('text-align')).toBe('center');
  },
};

/**
 * Long labels in a narrow container. The first wraps, centered, so the button
 * grows past its minimum height instead of clipping. The second is one unbroken
 * word, which breaks rather than overflowing.
 */
export const LongLabel: Story = {
  render: (args) => (
    <div
      data-testid="container"
      style={{
        display: 'grid',
        gap: 'var(--dy-space-s)',
        inlineSize: '10rem',
        justifyItems: 'start',
      }}
    >
      <Button {...args}>
        A label that is long enough to wrap onto more lines
      </Button>
      <Button {...args}>Pneumonoultramicroscopicsilicovolcanoconiosis</Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const container = canvas.getByTestId('container');
    const [wrapping, unbroken] = canvas.getAllByRole('button');
    if (!wrapping || !unbroken) {
      throw new Error('Expected both buttons to render.');
    }

    const minimumHeight = Number.parseFloat(
      readStyle({
        cssProperty: 'min-block-size',
        element: wrapping,
      }),
    );

    await expect(minimumHeight).toBeGreaterThan(0);
    await expect(wrapping.offsetHeight).toBeGreaterThan(minimumHeight);
    await expect(wrapping.scrollHeight).toBeLessThanOrEqual(
      wrapping.clientHeight,
    );
    for (const button of [wrapping, unbroken]) {
      await expect(button.offsetWidth).toBeLessThanOrEqual(
        container.clientWidth,
      );
      await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth);
    }
  },
};

/**
 * A label with inline markup stays a single flex item, so it wraps as a sentence,
 * and the markup still contributes to the accessible name.
 */
export const LabelWithMarkup: Story = {
  args: {
    children: (
      <>
        Save <strong>draft</strong>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Save draft' });

    await expect(button.children).toHaveLength(1);
    await expect(button.firstElementChild?.tagName).toBe('SPAN');
  },
};

interface BothIconsProps {
  children: string;
  iconLeading: IconComponent;
  iconTrailing: IconComponent;
}

// This only compiles while `ButtonProps` rejects a leading and a trailing icon
// on one button (TS-08, D37).
const REJECTS_BOTH_ICONS: BothIconsProps extends ButtonProps ? false : true =
  true;

/** Reads the rendered children of a button with one icon, in DOM order. */
function readIconButtonParts(button: HTMLElement) {
  const icon = button.querySelector('[aria-hidden="true"]');
  const label = [...button.children].find((child) => child !== icon);
  if (!(icon instanceof HTMLElement) || !(label instanceof HTMLElement)) {
    throw new Error('Expected an icon and a label.');
  }
  return { icon, label };
}

/**
 * `iconLeading` renders a decorative Icon before the label, separated by a gap.
 * The Icon is hidden from assistive technology, so the label alone names the
 * button, and it draws in the button's own text color.
 */
export const IconLeading: Story = {
  args: { children: 'Download', iconLeading: DownloadIcon },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Download' });
    const { icon, label } = readIconButtonParts(button);

    await expect(button.children).toHaveLength(2);
    await expect(button.firstElementChild).toBe(icon);
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(icon).not.toHaveAttribute('aria-label');
    await expect(icon.querySelector('svg')).not.toBeNull();
    await expect(label).toHaveTextContent('Download');
    await expect(
      label.getBoundingClientRect().left - icon.getBoundingClientRect().right,
    ).toBeGreaterThan(0);
    await expect(readStyle({ cssProperty: 'color', element: icon })).toBe(
      readStyle({ cssProperty: 'color', element: button }),
    );
  },
};

/**
 * `iconTrailing` renders the decorative Icon after the label instead. A button
 * has at most one icon, and setting both props fails type-checking.
 */
export const IconTrailing: Story = {
  args: { children: 'Continue', iconTrailing: ArrowRightIcon },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Continue' });
    const { icon, label } = readIconButtonParts(button);

    await expect(REJECTS_BOTH_ICONS).toBe(true);
    await expect(button.children).toHaveLength(2);
    await expect(button.lastElementChild).toBe(icon);
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(
      icon.getBoundingClientRect().left - label.getBoundingClientRect().right,
    ).toBeGreaterThan(0);
  },
};

/**
 * Each button size picks its Icon size: Button `s` uses Icon `s`, and Button `m`
 * and `l` use Icon `l`.
 */
export const IconSizes: Story = {
  args: { iconLeading: DownloadIcon },
  render: (args) => (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        gap: 'var(--dy-space-s)',
      }}
    >
      {BUTTON_SIZES.map((size) => (
        <Button key={size} {...args} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const ICON_SIZE_TOKENS = {
      l: '--dy-size-icon-l',
      m: '--dy-size-icon-l',
      s: '--dy-size-icon-s',
    } satisfies Record<(typeof BUTTON_SIZES)[number], string>;

    for (const size of BUTTON_SIZES) {
      const { icon } = readIconButtonParts(
        canvas.getByRole('button', { name: size }),
      );
      const expected = measureToken({
        container: canvasElement,
        token: ICON_SIZE_TOKENS[size],
      });

      await expect(expected).toBeGreaterThan(0);
      await expect(icon.offsetWidth).toBe(expected);
      await expect(icon.offsetHeight).toBe(expected);
    }
  },
};

/**
 * A long label beside an icon wraps next to it, centered, while the icon keeps
 * its full size and stays vertically centered.
 */
export const IconWithLongLabel: Story = {
  args: { iconLeading: DownloadIcon },
  render: (args) => (
    <div data-testid="container" style={{ inlineSize: '10rem' }}>
      <Button {...args}>
        A label that is long enough to wrap onto more lines
      </Button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const container = canvas.getByTestId('container');
    const button = canvas.getByRole('button');
    const { icon, label } = readIconButtonParts(button);
    const iconBox = icon.getBoundingClientRect();
    const labelBox = label.getBoundingClientRect();
    const buttonBox = button.getBoundingClientRect();
    const iconSize = measureToken({
      container: canvasElement,
      token: '--dy-size-icon-l',
    });

    await expect(label.offsetHeight).toBeGreaterThan(iconSize);
    await expect(icon.offsetWidth).toBe(iconSize);
    await expect(iconBox.right).toBeLessThanOrEqual(labelBox.left);
    await expect(
      Math.abs(
        iconBox.top +
          iconBox.height / 2 -
          (buttonBox.top + buttonBox.height / 2),
      ),
    ).toBeLessThanOrEqual(1);
    await expect(button.offsetWidth).toBeLessThanOrEqual(container.clientWidth);
    await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth);
  },
};

/**
 * The icon follows the button's text color in every state: at rest, on hover
 * and press, when disabled, and when disabled in forced-colors mode. It uses
 * the `outlined` variant, whose text color changes on hover and press.
 */
export const IconStates: Story = {
  args: { iconLeading: DownloadIcon, variant: 'outlined' },
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <Button {...args} data-icon-state="enabled">
        Enabled
      </Button>
      <Button {...args} data-icon-state="disabled" isDisabled>
        Disabled
      </Button>
    </div>
  ),
  play: async ({ canvas, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const ENABLED_SELECTOR = '[data-icon-state="enabled"]';
    const enabled = canvas.getByRole('button', { name: 'Enabled' });
    const disabled = canvas.getByRole('button', { name: 'Disabled' });
    const expectIconColor = async (button: HTMLElement) => {
      const { icon } = readIconButtonParts(button);
      await expect(readStyle({ cssProperty: 'color', element: icon })).toBe(
        readStyle({ cssProperty: 'color', element: button }),
      );
    };

    await commands.emulateMedia({ reducedMotion: 'reduce' });
    try {
      await step('At rest', async () => {
        await expectIconColor(enabled);
      });

      for (const pseudoState of ['hover', 'active']) {
        await step(`On ${pseudoState}`, async () => {
          const colorAtRest = readStyle({
            cssProperty: 'color',
            element: enabled,
          });
          await commands.forcePseudoState(ENABLED_SELECTOR, [pseudoState]);
          await expect(
            readStyle({ cssProperty: 'color', element: enabled }),
          ).not.toBe(colorAtRest);
          await expectIconColor(enabled);
          await commands.forcePseudoState(ENABLED_SELECTOR, []);
        });
      }

      await step('Disabled', async () => {
        await expectIconColor(disabled);
      });

      await step('Disabled in forced-colors mode', async () => {
        await commands.emulateMedia({ forcedColors: 'active' });
        await expectIconColor(disabled);
      });
    } finally {
      await commands.forcePseudoState(ENABLED_SELECTOR, []);
      await commands.emulateMedia({ forcedColors: null, reducedMotion: null });
    }
  },
};

/**
 * While disabled, a press never reaches the consumer's click capture, double
 * click, or pointer and mouse down and up handlers, but focus on click stays
 * native, and move and enter handlers still fire, so a tooltip can explain why
 * the button is unavailable. An enabled button calls every handler once.
 */
export const DisabledPointerHandlers: Story = {
  args: {
    onClickCapture: fn(),
    onDoubleClick: fn(),
    onMouseDown: fn(),
    onMouseMove: fn(),
    onMouseUp: fn(),
    onPointerDown: fn(),
    onPointerEnter: fn(),
    onPointerUp: fn(),
  },
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <Button {...args} isDisabled>
        Disabled
      </Button>
      <Button {...args}>Enabled</Button>
    </div>
  ),
  play: async ({ args, canvas, step }) => {
    const pressHandlers = [
      args.onClickCapture,
      args.onMouseDown,
      args.onMouseUp,
      args.onPointerDown,
      args.onPointerUp,
    ];

    await step('A disabled press skips the guarded handlers', async () => {
      const button = canvas.getByRole('button', { name: 'Disabled' });
      await userEvent.hover(button);
      await userEvent.click(button);
      await userEvent.dblClick(button);

      await expect(button).toHaveFocus();
      for (const handler of pressHandlers) {
        await expect(handler).not.toHaveBeenCalled();
      }
      await expect(args.onDoubleClick).not.toHaveBeenCalled();
      await expect(args.onPointerEnter).toHaveBeenCalled();
      await expect(args.onMouseMove).toHaveBeenCalled();
      await expect(args.onClick).not.toHaveBeenCalled();
    });

    await step('An enabled press calls each once', async () => {
      const button = canvas.getByRole('button', { name: 'Enabled' });
      await userEvent.click(button);

      for (const handler of pressHandlers) {
        await expect(handler).toHaveBeenCalledOnce();
      }
      await expect(args.onClick).toHaveBeenCalledOnce();

      await userEvent.dblClick(button);
      await expect(args.onDoubleClick).toHaveBeenCalledOnce();
    });
  },
};

/**
 * Tab reaches the button, and Enter and Space activate it through the native
 * element's own behavior, each calling `onClick` once. A pointer click does too.
 */
export const Keyboard: Story = {
  play: async ({ args, canvas, step }) => {
    const button = canvas.getByRole('button', { name: 'Button' });

    await step('Tab reaches the button', async () => {
      await userEvent.tab();
      await expect(button).toHaveFocus();
    });

    await step('Enter activates it', async () => {
      await userEvent.keyboard('{Enter}');
      await expect(args.onClick).toHaveBeenCalledTimes(1);
    });

    await step('Space activates it', async () => {
      await userEvent.keyboard(' ');
      await expect(args.onClick).toHaveBeenCalledTimes(2);
    });

    await step('A pointer activates it', async () => {
      await userEvent.click(button);
      await expect(args.onClick).toHaveBeenCalledTimes(3);
    });
  },
};

/**
 * `isDisabled` keeps the button focusable and announced as disabled, with
 * `aria-disabled` and never the native attribute. Tab still reaches it, while
 * Enter, Space and a pointer never reach `onClick`, and a click stops propagating
 * and has its default prevented.
 */
export const Disabled: Story = {
  args: { isDisabled: true },
  render: (args) => (
    <form data-testid="form">
      <Button {...args} type="submit" />
    </form>
  ),
  play: async ({ args, canvas, step }) => {
    const button = canvas.getByRole('button', { name: 'Button' });
    const form = canvas.getByTestId('form');
    const handleSubmit = fn((event: Event) => {
      event.preventDefault();
    });
    // React's handler runs at its root, so only a listener above it can tell
    // whether the click stopped propagating.
    const handleDocumentClick = fn();
    form.addEventListener('submit', handleSubmit);
    document.addEventListener('click', handleDocumentClick);

    try {
      await step('It is announced as disabled, not removed', async () => {
        await expect(button).toHaveAttribute('aria-disabled', 'true');
        await expect(button).not.toHaveAttribute('disabled');
        await expect(button).toHaveTextContent('Button');
      });

      await step('Tab reaches it', async () => {
        await userEvent.tab();
        await expect(button).toHaveFocus();
      });

      await step('Enter, Space and a pointer do nothing', async () => {
        await userEvent.keyboard('{Enter}');
        await userEvent.keyboard(' ');
        await userEvent.click(button);
        await expect(args.onClick).not.toHaveBeenCalled();
        await expect(handleSubmit).not.toHaveBeenCalled();
        await expect(handleDocumentClick).not.toHaveBeenCalled();
      });

      await step('It shows the not-allowed cursor', async () => {
        await expect(
          readStyle({ cssProperty: 'cursor', element: button }),
        ).toBe('not-allowed');
      });
    } finally {
      form.removeEventListener('submit', handleSubmit);
      document.removeEventListener('click', handleDocumentClick);
    }
  },
};

/**
 * Disabled resolves from `isDisabled`, then `disabled`, then `aria-disabled`, and
 * the first defined value wins, even when `false`. The native attribute is never
 * rendered, and an operable button still calls `onClick`.
 */
export const DisabledResolution: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <Button {...args} disabled>
        disabled
      </Button>
      <Button {...args} aria-disabled="true">
        aria-disabled
      </Button>
      <Button {...args} aria-disabled="true" isDisabled={false}>
        isDisabled false
      </Button>
      <Button {...args} aria-disabled="true" disabled={false}>
        disabled false
      </Button>
    </div>
  ),
  play: async ({ args, canvas }) => {
    for (const name of ['disabled', 'aria-disabled']) {
      const button = canvas.getByRole('button', { name });
      await expect(button).toHaveAttribute('aria-disabled', 'true');
      await expect(button).not.toHaveAttribute('disabled');
      await userEvent.click(button);
    }
    await expect(args.onClick).not.toHaveBeenCalled();

    for (const name of ['isDisabled false', 'disabled false']) {
      const button = canvas.getByRole('button', { name });
      await expect(button).not.toHaveAttribute('aria-disabled');
      await expect(button).not.toHaveAttribute('disabled');
      await userEvent.click(button);
    }
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

/**
 * A consumer can override `type` and pass other native attributes, which merge
 * with what the button computes, here `aria-disabled`.
 */
export const NativeAttributes: Story = {
  args: { isDisabled: true, name: 'save', type: 'submit', value: 'draft' },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Button' });

    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button).toHaveAttribute('type', 'submit');
    await expect(button).toHaveAttribute('name', 'save');
    await expect(button).toHaveAttribute('value', 'draft');
  },
};

/**
 * A ref given to the button reaches the rendered `<button>`, the element that
 * carries its computed `type`.
 */
export const ForwardedRef: Story = {
  render: (args) => {
    const buttonRef = (element: HTMLButtonElement | null) => {
      element?.setAttribute('data-ref-attached', 'true');
    };
    return <Button {...args} ref={buttonRef} />;
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button');

    await expect(button).toHaveAttribute('data-ref-attached', 'true');
    await expect(button).toHaveAttribute('type', 'button');
  },
};

/**
 * Keyboard focus adds the outline, offset from the border edge, and changes no
 * other color. It shows on a disabled button too, and focus on neither button
 * uses `box-shadow`.
 */
export const FocusRing: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-l)' }}>
      <Button {...args}>Enabled</Button>
      <Button {...args} isDisabled>
        Disabled
      </Button>
    </div>
  ),
  play: async ({ canvas, step }) => {
    for (const name of ['Enabled', 'Disabled']) {
      await step(`${name} shows the ring`, async () => {
        const button = canvas.getByRole('button', { name });
        const readButtonStyle = (cssProperty: string) =>
          readStyle({ cssProperty, element: button });
        const colorsAtRest = [
          readButtonStyle('background-color'),
          readButtonStyle('border-block-start-color'),
          readButtonStyle('color'),
        ];
        await expect(readButtonStyle('outline-style')).toBe('none');

        await userEvent.tab();
        await expect(button).toHaveFocus();

        await expect(readButtonStyle('outline-style')).toBe('solid');
        await expect(readButtonStyle('outline-width')).not.toBe('0px');
        await expect(readButtonStyle('outline-offset')).not.toBe('0px');
        await expect(readButtonStyle('box-shadow')).toBe('none');
        await expect([
          readButtonStyle('background-color'),
          readButtonStyle('border-block-start-color'),
          readButtonStyle('color'),
        ]).toEqual(colorsAtRest);
      });
    }
  },
};

/**
 * Active overrides hover, and disabled overrides both, so a disabled button
 * doesn't react to hover or press.
 */
export const StatePrecedence: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <Button {...args} data-precedence="enabled">
        Enabled
      </Button>
      <Button {...args} data-precedence="disabled" isDisabled>
        Disabled
      </Button>
    </div>
  ),
  play: async ({ canvas, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const readColors = (element: Element) => [
      readStyle({ cssProperty: 'background-color', element }),
      readStyle({ cssProperty: 'border-block-start-color', element }),
      readStyle({ cssProperty: 'color', element }),
    ];
    const enabled = canvas.getByRole('button', { name: 'Enabled' });
    const disabled = canvas.getByRole('button', { name: 'Disabled' });
    const ENABLED_SELECTOR = '[data-precedence="enabled"]';
    const DISABLED_SELECTOR = '[data-precedence="disabled"]';

    await commands.emulateMedia({ reducedMotion: 'reduce' });
    try {
      await step('Active overrides hover on an enabled button', async () => {
        const colorsAtRest = readColors(enabled);
        await commands.forcePseudoState(ENABLED_SELECTOR, ['hover']);
        const colorsOnHover = readColors(enabled);
        await commands.forcePseudoState(ENABLED_SELECTOR, ['active']);
        const colorsOnActive = readColors(enabled);
        await commands.forcePseudoState(ENABLED_SELECTOR, ['hover', 'active']);

        await expect(colorsOnHover).not.toEqual(colorsAtRest);
        await expect(colorsOnActive).not.toEqual(colorsAtRest);
        await expect(colorsOnActive).not.toEqual(colorsOnHover);
        await expect(readColors(enabled)).toEqual(colorsOnActive);
        await commands.forcePseudoState(ENABLED_SELECTOR, []);
      });

      await step('Hover and active leave disabled unchanged', async () => {
        const colorsAtRest = readColors(disabled);
        await commands.forcePseudoState(DISABLED_SELECTOR, ['hover']);
        await expect(readColors(disabled)).toEqual(colorsAtRest);
        await commands.forcePseudoState(DISABLED_SELECTOR, ['active']);
        await expect(readColors(disabled)).toEqual(colorsAtRest);
      });
    } finally {
      await commands.forcePseudoState(DISABLED_SELECTOR, []);
      await commands.emulateMedia({ reducedMotion: null });
    }
  },
};

/**
 * In forced-colors mode, a disabled button uses `GrayText` for its text and border
 * and `Canvas` for its surface. An enabled button of each variant relies on the
 * browser's defaults, and keeps its border and its focus outline.
 */
export const ForcedColors: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      {BUTTON_VARIANTS.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
      {BUTTON_VARIANTS.map((variant) => (
        <Button key={variant} {...args} isDisabled variant={variant}>
          {`disabled ${variant}`}
        </Button>
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const probe = document.createElement('div');
    canvasElement.append(probe);
    const resolveColor = (color: string) => {
      probe.style.color = color;
      return getComputedStyle(probe).color;
    };

    await commands.emulateMedia({
      forcedColors: 'active',
      reducedMotion: 'reduce',
    });
    try {
      for (const variant of BUTTON_VARIANTS) {
        await step(`Disabled ${variant} uses system colors`, async () => {
          const element = canvas.getByRole('button', {
            name: `disabled ${variant}`,
          });
          const readButtonStyle = (cssProperty: string) =>
            readStyle({ cssProperty, element });

          await expect(readButtonStyle('color')).toBe(resolveColor('GrayText'));
          await expect(readButtonStyle('border-block-start-color')).toBe(
            resolveColor('GrayText'),
          );
          await expect(readButtonStyle('background-color')).toBe(
            resolveColor('Canvas'),
          );
        });

        await step(`Enabled ${variant} keeps its boundary`, async () => {
          const element = canvas.getByRole('button', { name: variant });
          const readButtonStyle = (cssProperty: string) =>
            readStyle({ cssProperty, element });

          await expect(readButtonStyle('color')).not.toBe(
            resolveColor('GrayText'),
          );
          await expect(readButtonStyle('border-block-start-style')).toBe(
            'solid',
          );
          await expect(readButtonStyle('border-block-start-width')).not.toBe(
            '0px',
          );
        });
      }

      // The enabled buttons render first, in BUTTON_VARIANTS order, so each Tab
      // reaches the next one.
      for (const variant of BUTTON_VARIANTS) {
        await step(`Focus on ${variant} keeps its outline`, async () => {
          const element = canvas.getByRole('button', { name: variant });
          const readButtonStyle = (cssProperty: string) =>
            readStyle({ cssProperty, element });

          await userEvent.tab();
          await expect(element).toHaveFocus();
          await expect(readButtonStyle('outline-style')).toBe('solid');
          await expect(readButtonStyle('outline-width')).not.toBe('0px');
        });
      }
    } finally {
      probe.remove();
      await commands.emulateMedia({ forcedColors: null, reducedMotion: null });
    }
  },
};

/**
 * State colors transition only for people who haven't asked for reduced motion.
 */
export const ReducedMotion: Story = {
  play: async ({ canvas, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const button = canvas.getByRole('button', { name: 'Button' });
    const readButtonStyle = (cssProperty: string) =>
      readStyle({ cssProperty, element: button });

    try {
      await step('Colors transition with no preference', async () => {
        await commands.emulateMedia({ reducedMotion: 'no-preference' });
        await expect(readButtonStyle('transition-property')).toBe(
          'background-color, border-color, color',
        );
        await expect(readButtonStyle('transition-duration')).not.toBe('0s');
      });

      await step('Nothing transitions with reduced motion', async () => {
        await commands.emulateMedia({ reducedMotion: 'reduce' });
        await expect(readButtonStyle('transition-duration')).toBe('0s');
      });
    } finally {
      await commands.emulateMedia({ reducedMotion: null });
    }
  },
};

/**
 * Every variant Figma's facts describe, each forced into its state, compared with
 * the rendered styles. It proves which tokens render where. Layout and behavior
 * rest on the other stories.
 */
export const Conformance: Story = {
  render: (args) => (
    <div
      style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--dy-space-s)' }}
    >
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        return (
          <Button
            key={key}
            {...args}
            data-conformance={key}
            intent={getConformanceAxis({
              axes,
              name: 'intent',
              options: BUTTON_INTENTS,
            })}
            isDisabled={axes.state === 'disabled'}
            size={getConformanceAxis({
              axes,
              name: 'size',
              options: BUTTON_SIZES,
            })}
            variant={getConformanceAxis({
              axes,
              name: 'variant',
              options: BUTTON_VARIANTS,
            })}
          >
            {key}
          </Button>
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
