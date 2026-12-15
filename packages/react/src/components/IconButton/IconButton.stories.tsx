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
import facts from '@package-specs/icon-button/icon-button.facts.json';
import { expect, fn, userEvent } from 'storybook/test';

import { MenuIcon, XIcon } from '@dy/icons/react';
import type { IconComponent } from '@dy/icons/react';
import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { IconButton } from './IconButton';
import type { IconButtonProps } from './IconButton.types';

const ICON_BUTTON_INTENTS = [
  'brand',
  'subtle',
  'strong',
] as const satisfies readonly NonNullable<IconButtonProps['intent']>[];

const ICON_BUTTON_SIZES = [
  'l',
  'm',
  's',
] as const satisfies readonly NonNullable<IconButtonProps['size']>[];

const ICON_BUTTON_VARIANTS = [
  'filled',
  'outlined',
  'ghost',
] as const satisfies readonly NonNullable<IconButtonProps['variant']>[];

/** Each size's token, for the circle (D4) and for its Icon (D5). */
const SIZE_TOKENS = {
  l: { button: '--dy-size-component-l', icon: '--dy-size-icon-l' },
  m: { button: '--dy-size-component-m', icon: '--dy-size-icon-m' },
  s: { button: '--dy-size-component-s', icon: '--dy-size-icon-s' },
} satisfies Record<
  (typeof ICON_BUTTON_SIZES)[number],
  { button: string; icon: string }
>;

// A glyph layer's fill is the SVG `fill` property, which Figma's `none` leaves at `none`.
const GLYPH_NONE = { fill: 'none' };

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: facts.payload,
  layers: {
    root: {
      fields: {
        ...CONFORMANCE_BOX_FIELDS,
        // The circle is fixed at its size token on both axes (D4).
        height: 'block-size',
        width: 'inline-size',
      },
      // alignCounter, alignPrimary and layoutMode: Anatomy, checked by the Layout story.
      // itemSpacing and padding*: Figma's raw 0, so the button has no padding and
      // no gap (Anatomy), checked by the Layout story.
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
      none: CONFORMANCE_BOX_NONE,
      part: 'root',
    },
    'root/0:icon': {
      fields: {
        fill: CONFORMANCE_BOX_FIELDS.fill,
        height: 'block-size',
        width: 'inline-size',
      },
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: ':scope > span',
    },
    'root/0:icon/0:Glyph': {
      fields: { fill: 'fill' },
      // height and width: SVG geometry; the svg fills the Icon root (D6).
      ignored: ['height', 'width'],
      none: GLYPH_NONE,
      part: ':scope > span > svg',
    },
    'root/0:icon/0:Glyph/0:Vector': {
      // stroke: the button's color, which the glyph draws with currentColor (D5).
      fields: { fill: 'fill', stroke: 'stroke' },
      // height and width: path data in the 24×24 viewBox (D6).
      ignored: ['height', 'width'],
      none: GLYPH_NONE,
      part: ':scope > span > svg > :first-child',
    },
    'root/1:Focus ring': {
      fields: {
        stroke: 'outline-color',
        strokeWidth: 'outline-width',
      },
      // fill: the ring is the button's own outline, which has no fill (Anatomy).
      // radius: the outline follows the button's border-radius (Anatomy).
      // x and y: the offset is --dy-space-2xs from the border edge (D7).
      ignored: ['fill', 'radius', 'x', 'y'],
      part: 'root',
      state: 'focus',
    },
  },
});

/** The IconButton's Icon root, the button's only child. */
function readIcon(button: HTMLElement) {
  const icon = button.firstElementChild;
  if (!(icon instanceof HTMLElement)) {
    throw new Error('Expected the Icon to render.');
  }
  return icon;
}

/**
 * The stories name each button with `aria-label`, so their args are that member
 * of the union and a story can replace the label. LabelledBy renders the other.
 */
type IconButtonAriaLabelProps = Extract<
  IconButtonProps,
  { 'aria-label': string }
>;

const meta = preview.type<{ args: IconButtonAriaLabelProps }>().meta({
  title: 'Components/IconButton',
  component: IconButton,
  args: {
    'aria-label': 'Close',
    icon: XIcon,
    onClick: fn(),
  },
  argTypes: {
    'aria-disabled': createArgType({
      description:
        'Accepted as an input and resolved after `isDisabled` and `disabled`. The first defined value wins, even when `false`.',
      type: "React.AriaAttributes['aria-disabled']",
    }),
    'aria-label': createArgType({
      control: 'text',
      description:
        'The accessible name, describing the action rather than the glyph ("Close dialog", not "X"). Required unless `aria-labelledby` is set, and can’t be set with it.',
      type: 'string',
    }),
    'aria-labelledby': createArgType({
      description:
        'The id of an element whose text names the button. Required unless `aria-label` is set, and can’t be set with it.',
      type: 'string',
    }),
    disabled: createArgType({
      control: 'boolean',
      description:
        'Accepted as an input and resolved after `isDisabled`, so native-style usage works. The native attribute is never rendered.',
      type: 'boolean',
    }),
    icon: createArgType({
      description:
        'The decorative glyph, an icon component such as `XIcon` from `@dy/icons/react`. Required.',
      type: 'IconComponent',
    }),
    intent: createArgType({
      defaultValue: 'brand',
      description: 'The meaning of the action.',
      options: ICON_BUTTON_INTENTS,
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
      options: ICON_BUTTON_SIZES,
      type: 'Size',
    }),
    variant: createArgType({
      defaultValue: 'filled',
      description:
        "The visual style, and with it the button's priority within a screen region.",
      options: ICON_BUTTON_VARIANTS,
      type: 'Variant',
    }),
    ...createAdditionalTableGroups({
      htmlAttributes:
        "SanitizedHTMLAttributes<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'>",
    }),
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `An action whose meaning is clear from one icon, where a visible label wouldn't fit or would add noise, such as close, menu, next or download. It renders a native \`<button>\` holding one decorative icon. \`intent\` and \`variant\` mean exactly what they mean on Button.

An IconButton has no visible text, so its name comes from \`aria-label\` or \`aria-labelledby\`, and one of them is required. Describe the action, not the glyph: "Close dialog", not "X". When the icon alone isn't universally understood, use a Button with a label instead.

Pass an icon component, not an element, to \`icon\`. The button sizes and colors it and hides it from assistive technology. A disabled IconButton keeps its focus and its name.

\`\`\`tsx
import { IconButton } from '@dy/react';
import { XIcon } from '@dy/icons/react';

<IconButton aria-label="Close dialog" icon={XIcon} intent="subtle" variant="ghost" onClick={handleClose} />;
\`\`\``,
      },
    },
  },
});

/**
 * The button in its bare minimum use and default state: `brand`, `filled` and
 * `m`, with an icon and an `aria-label`. It renders one native `<button>` of
 * type `button`, named by its label, whose only child is the Icon.
 */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Close' });

    await expect(button.tagName).toBe('BUTTON');
    await expect(button).toHaveAttribute('type', 'button');
    await expect(button).toHaveAttribute('aria-label', 'Close');
    await expect(button).not.toHaveAttribute('aria-disabled');
    await expect(button.children).toHaveLength(1);
    await expect(button.firstElementChild?.tagName).toBe('SPAN');
    await expect(button.querySelector('svg')).not.toBeNull();
    await expect(button.textContent).toBe('');
  },
});

interface UnnamedProps {
  icon: IconComponent;
}

interface BothNamesProps {
  'aria-label': string;
  'aria-labelledby': string;
  icon: IconComponent;
}

// These only compile while `IconButtonProps` rejects an unnamed button and both
// names at once, and has no `children` prop (A11Y-04, TS-08, D1, D3).
const REJECTS_UNNAMED: UnnamedProps extends IconButtonProps ? false : true =
  true;
const REJECTS_BOTH_NAMES: BothNamesProps extends IconButtonProps
  ? false
  : true = true;
const REJECTS_CHILDREN: 'children' extends keyof IconButtonProps
  ? false
  : true = true;

/**
 * `aria-labelledby` names the button from visible text elsewhere, here a
 * heading. An unnamed IconButton, one with both names, and one with children
 * all fail type-checking.
 */
export const LabelledBy = meta.story({
  render: (args) => (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        gap: 'var(--dy-space-s)',
      }}
    >
      <h2 id="icon-button-menu-title">Site menu</h2>
      <IconButton
        aria-labelledby="icon-button-menu-title"
        icon={MenuIcon}
        onClick={args.onClick}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Site menu' });

    await expect(REJECTS_UNNAMED).toBe(true);
    await expect(REJECTS_BOTH_NAMES).toBe(true);
    await expect(REJECTS_CHILDREN).toBe(true);
    await expect(button).toHaveAttribute(
      'aria-labelledby',
      'icon-button-menu-title',
    );
    await expect(button).not.toHaveAttribute('aria-label');
  },
});

/**
 * The Icon is decorative: it hides itself from assistive technology, so the
 * button's name is its label alone, and it draws in the button's own color.
 */
export const DecorativeIcon = meta.story({
  tags: ['test-only'],
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Close' });
    const icon = readIcon(button);

    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(icon).not.toHaveAttribute('aria-label');
    await expect(readStyle({ cssProperty: 'color', element: icon })).toBe(
      readStyle({ cssProperty: 'color', element: button }),
    );
  },
});

/**
 * Every intent at the `filled` variant. Each one renders its own fill.
 */
export const Intents = meta.story({
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      {ICON_BUTTON_INTENTS.map((intent) => (
        <IconButton
          key={intent}
          {...args}
          aria-label={intent}
          intent={intent}
        />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const fills = ICON_BUTTON_INTENTS.map((intent) =>
      readStyle({
        cssProperty: 'background-color',
        element: canvas.getByRole('button', { name: intent }),
      }),
    );

    await expect(new Set(fills).size).toBe(ICON_BUTTON_INTENTS.length);
  },
});

/**
 * Every variant at `brand` intent. Filled is a solid fill, outlined has a
 * visible border and no fill at rest, and ghost has neither. All three keep a
 * border, and where Figma has none, it's transparent.
 */
export const Variants = meta.story({
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      {ICON_BUTTON_VARIANTS.map((variant) => (
        <IconButton
          key={variant}
          {...args}
          aria-label={variant}
          variant={variant}
        />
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

    for (const name of ICON_BUTTON_VARIANTS) {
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
});

/**
 * Every size is a fixed circle at its size token on both axes, border
 * included: `s` 36px, `m` 44px and `l` 56px at the default root size. Its Icon
 * steps with it: `s` uses Icon `s`, `m` Icon `m` and `l` Icon `l`.
 */
export const Sizes = meta.story({
  render: (args) => (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        gap: 'var(--dy-space-s)',
      }}
    >
      {ICON_BUTTON_SIZES.map((size) => (
        <IconButton key={size} {...args} aria-label={size} size={size} />
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const PIXELS = { l: 56, m: 44, s: 36 } satisfies Record<
      (typeof ICON_BUTTON_SIZES)[number],
      number
    >;

    for (const size of ICON_BUTTON_SIZES) {
      const button = canvas.getByRole('button', { name: size });
      const icon = readIcon(button);
      const buttonSize = measureToken({
        container: canvasElement,
        token: SIZE_TOKENS[size].button,
      });
      const iconSize = measureToken({
        container: canvasElement,
        token: SIZE_TOKENS[size].icon,
      });

      await expect(buttonSize).toBe(PIXELS[size]);
      await expect(button.offsetWidth).toBe(buttonSize);
      await expect(button.offsetHeight).toBe(buttonSize);
      await expect(
        readStyle({
          cssProperty: 'border-start-start-radius',
          element: button,
        }),
      ).toBe('50%');
      await expect(icon.offsetWidth).toBe(iconSize);
      await expect(icon.offsetHeight).toBe(iconSize);
    }
  },
});

/**
 * The size and icon tokens are in `rem`, so the circle and its icon grow with
 * the root font size, here from 16px to 20px.
 */
export const TextResize = meta.story({
  tags: ['test-only'],
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Close' });
    const icon = readIcon(button);
    const root = document.documentElement;
    const fontSizeBefore = root.style.fontSize;
    const buttonBefore = button.offsetWidth;
    const iconBefore = icon.offsetWidth;

    root.style.fontSize = '20px';
    try {
      await expect(button.offsetWidth).toBeCloseTo(buttonBefore * 1.25, 0);
      await expect(button.offsetHeight).toBe(button.offsetWidth);
      await expect(icon.offsetWidth).toBeCloseTo(iconBefore * 1.25, 0);
    } finally {
      root.style.fontSize = fontSizeBefore;
    }
  },
});

/**
 * The button lays out as `inline-flex`, centered on both axes, with no padding
 * and no gap, so the icon sits in the middle of the circle. In a crowded flex
 * row it keeps its size instead of shrinking.
 */
export const Layout = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div>
      <IconButton {...args} />
      {/* A flex item's display is blockified, so the crowded row is its own case. */}
      <div style={{ display: 'flex', inlineSize: '1rem' }}>
        <IconButton {...args} aria-label="In a crowded row" />
        <span style={{ flex: '1 0 10rem' }}>
          A neighbor that wants the space
        </span>
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole('button', { name: 'Close' });
    const crowded = canvas.getByRole('button', { name: 'In a crowded row' });
    const icon = readIcon(button);
    const readButtonStyle = (cssProperty: string) =>
      readStyle({ cssProperty, element: button });
    const buttonBox = button.getBoundingClientRect();
    const iconBox = icon.getBoundingClientRect();

    await expect(readButtonStyle('display')).toBe('inline-flex');
    await expect(readButtonStyle('align-items')).toBe('center');
    await expect(readButtonStyle('justify-content')).toBe('center');
    await expect(readButtonStyle('padding')).toBe('0px');
    // Figma's item spacing is 0, so no gap is set and both axes stay at `normal`.
    await expect(readButtonStyle('gap')).toBe('normal');
    await expect(readButtonStyle('flex-shrink')).toBe('0');
    await expect(crowded.offsetWidth).toBe(
      measureToken({ container: canvasElement, token: SIZE_TOKENS.m.button }),
    );
    await expect(
      Math.abs(
        iconBox.left +
          iconBox.width / 2 -
          (buttonBox.left + buttonBox.width / 2),
      ),
    ).toBeLessThanOrEqual(1);
    await expect(
      Math.abs(
        iconBox.top +
          iconBox.height / 2 -
          (buttonBox.top + buttonBox.height / 2),
      ),
    ).toBeLessThanOrEqual(1);
  },
});

/**
 * The icon follows the button's color in every state: at rest, on hover and
 * press, when disabled, and when disabled in forced-colors mode. It uses the
 * `outlined` variant, whose icon color changes on hover and press.
 */
export const IconStates = meta.story({
  tags: ['test-only'],
  args: { variant: 'outlined' },
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <IconButton {...args} aria-label="Enabled" data-icon-state="enabled" />
      <IconButton
        {...args}
        aria-label="Disabled"
        data-icon-state="disabled"
        isDisabled
      />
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
      await expect(
        readStyle({ cssProperty: 'color', element: readIcon(button) }),
      ).toBe(readStyle({ cssProperty: 'color', element: button }));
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
});

/**
 * While disabled, a press never reaches the consumer's click capture, double
 * click, or pointer and mouse down and up handlers, but focus on click stays
 * native, and move and enter handlers still fire, so a tooltip can explain why
 * the button is unavailable. An enabled button calls every handler once.
 */
export const DisabledPointerHandlers = meta.story({
  tags: ['test-only'],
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
      <IconButton {...args} aria-label="Disabled" isDisabled />
      <IconButton {...args} aria-label="Enabled" />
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
});

/**
 * Tab reaches the button, and Enter and Space activate it through the native
 * element's own behavior, each calling `onClick` once. A pointer click does too.
 */
export const Keyboard = meta.story({
  tags: ['test-only'],
  play: async ({ args, canvas, step }) => {
    const button = canvas.getByRole('button', { name: 'Close' });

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
});

/**
 * `isDisabled` keeps the button focusable and announced as disabled, with
 * `aria-disabled` and never the native attribute. Tab still reaches it, while
 * Enter, Space and a pointer never reach `onClick`, and a click stops propagating
 * and has its default prevented.
 */
export const Disabled = meta.story({
  args: { isDisabled: true },
  render: (args) => (
    <form data-testid="form">
      <IconButton {...args} type="submit" />
    </form>
  ),
  play: async ({ args, canvas, step }) => {
    const button = canvas.getByRole('button', { name: 'Close' });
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
        await expect(button).toHaveAccessibleName('Close');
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
});

/**
 * Disabled resolves from `isDisabled`, then `disabled`, then `aria-disabled`, and
 * the first defined value wins, even when `false`, so a consumer's
 * `aria-disabled` can't override it. The native attribute is never rendered,
 * and an operable button still calls `onClick`.
 */
export const DisabledResolution = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <IconButton {...args} aria-label="disabled" disabled />
      <IconButton {...args} aria-disabled="true" aria-label="aria-disabled" />
      <IconButton
        {...args}
        aria-disabled="true"
        aria-label="isDisabled false"
        isDisabled={false}
      />
      <IconButton
        {...args}
        aria-disabled="true"
        aria-label="disabled false"
        disabled={false}
      />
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
});

/**
 * A consumer can override `type` and pass other native attributes, which merge
 * with what the button computes, here `aria-disabled`.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  args: { isDisabled: true, name: 'dismiss', type: 'submit', value: 'banner' },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Close' });

    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button).toHaveAttribute('type', 'submit');
    await expect(button).toHaveAttribute('name', 'dismiss');
    await expect(button).toHaveAttribute('value', 'banner');
  },
});

/**
 * A ref given to the button reaches the rendered `<button>`, the element that
 * carries its computed `type`.
 */
export const ForwardedRef = meta.story({
  tags: ['test-only'],
  render: (args) => {
    const buttonRef = (element: HTMLButtonElement | null) => {
      element?.setAttribute('data-ref-attached', 'true');
    };
    return <IconButton {...args} ref={buttonRef} />;
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button');

    await expect(button).toHaveAttribute('data-ref-attached', 'true');
    await expect(button).toHaveAttribute('type', 'button');
  },
});

/**
 * Keyboard focus adds the outline, offset from the border edge, and changes no
 * other color. It shows on a disabled button too, and focus on neither button
 * uses `box-shadow`.
 */
export const FocusRing = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-l)' }}>
      <IconButton {...args} aria-label="Enabled" />
      <IconButton {...args} aria-label="Disabled" isDisabled />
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
});

/**
 * Active (`:active`) overrides hover, and disabled overrides both, so a
 * disabled button doesn't react to hover or press.
 */
export const StatePrecedence = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <IconButton {...args} aria-label="Enabled" data-precedence="enabled" />
      <IconButton
        {...args}
        aria-label="Disabled"
        data-precedence="disabled"
        isDisabled
      />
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
});

/**
 * In forced-colors mode, a disabled button uses `GrayText` for its icon and
 * border and `Canvas` for its surface. An enabled button of each variant relies
 * on the browser's defaults, and keeps its border and its focus outline.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      {ICON_BUTTON_VARIANTS.map((variant) => (
        <IconButton
          key={variant}
          {...args}
          aria-label={variant}
          variant={variant}
        />
      ))}
      {ICON_BUTTON_VARIANTS.map((variant) => (
        <IconButton
          key={variant}
          {...args}
          aria-label={`disabled ${variant}`}
          isDisabled
          variant={variant}
        />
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
      for (const variant of ICON_BUTTON_VARIANTS) {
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

      // The enabled buttons render first, in ICON_BUTTON_VARIANTS order, so each
      // Tab reaches the next one.
      for (const variant of ICON_BUTTON_VARIANTS) {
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
});

/**
 * State colors transition only for people who haven't asked for reduced motion.
 */
export const ReducedMotion = meta.story({
  tags: ['test-only'],
  play: async ({ canvas, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const button = canvas.getByRole('button', { name: 'Close' });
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
});

/**
 * Every variant Figma's facts describe, each forced into its state, compared with
 * the rendered styles. It proves which tokens render where, including the
 * icon's color in each state. Layout and behavior rest on the other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div
      style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--dy-space-s)' }}
    >
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        return (
          <IconButton
            key={key}
            {...args}
            aria-label={key}
            data-conformance={key}
            intent={getConformanceAxis({
              axes,
              name: 'intent',
              options: ICON_BUTTON_INTENTS,
            })}
            isDisabled={axes.state === 'disabled'}
            size={getConformanceAxis({
              axes,
              name: 'size',
              options: ICON_BUTTON_SIZES,
            })}
            variant={getConformanceAxis({
              axes,
              name: 'variant',
              options: ICON_BUTTON_VARIANTS,
            })}
          />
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
});
