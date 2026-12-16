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
  matchScreenshot,
  measureBlockSize,
  measureToken,
  readStyle,
} from '@package-internal/utils/storybook';
import facts from '@package-specs/button/button.facts.json';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor } from 'storybook/test';

import { ArrowRightIcon, DownloadIcon } from '@dy/icons/react';
import type { IconComponent } from '@dy/icons/react';
import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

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

// Every stroke draws in the button's text color (D71).
const STROKE_LAYER = {
  fields: { fill: 'fill' },
  // width and height: Figma's strokes are the Logo's mark scaled to the icon
  // size, so they need no tokens (D71).
  ignored: ['height', 'width'],
  state: 'pending',
};

// The resting layer leads the button, and the pending layer follows it (D79).
const RESTING_LABEL = ':scope > span:nth-child(1) > span';
const PENDING_LABEL = ':scope > span:nth-child(2) > span';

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
      part: RESTING_LABEL,
    },
    'root/1:Pending text': {
      fields: CONFORMANCE_TEXT_FIELDS,
      // letterSpacing, lineHeight and textStyle: the label's typography (D81).
      ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
      part: PENDING_LABEL,
      state: 'pending',
    },
    'root/2:Label (hidden while pending)': {
      fields: CONFORMANCE_TEXT_FIELDS,
      // letterSpacing, lineHeight and textStyle: the label's typography (D81).
      // opacity, x and y: Figma's drawing aid for the hidden resting layer,
      // which code stacks in the same grid cell instead (D79).
      ignored: [
        'letterSpacing',
        'lineHeight',
        'opacity',
        'textStyle',
        'x',
        'y',
      ],
      part: RESTING_LABEL,
      state: 'pending',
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
    'root/0:PendingIndicator': {
      fields: { fill: 'background-color' },
      // width and height: the icon size tokens that equal Figma's 16 and 24
      // (D71), checked by the PendingSizes story.
      ignored: ['height', 'width'],
      none: { fill: 'transparent' },
      part: 'svg',
      state: 'pending',
    },
    'root/0:PendingIndicator/0:Stroke 1': {
      ...STROKE_LAYER,
      part: 'svg > g:nth-of-type(1) > path',
    },
    'root/0:PendingIndicator/1:Stroke 2': {
      ...STROKE_LAYER,
      part: 'svg > g:nth-of-type(2) > path',
    },
    'root/0:PendingIndicator/2:Stroke 3': {
      ...STROKE_LAYER,
      part: 'svg > g:nth-of-type(3) > path',
    },
    'root/0:PendingIndicator/3:Stroke 4': {
      ...STROKE_LAYER,
      part: 'svg > g:nth-of-type(4) > path',
    },
  },
});

const meta = preview.meta({
  title: 'Components/Button',
  component: Button,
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
    isPending: createArgType({
      control: 'boolean',
      defaultValue: 'false',
      description:
        'Shows that the action is in progress. An indicator leads `pendingText` in place of any icon, and the button is inoperable while it stays focusable and announced. `isDisabled={false}` doesn’t make a pending button operable.',
      type: 'boolean',
    }),
    pendingText: createArgType({
      control: 'text',
      description:
        'The label while pending, such as “Sending…”, which also names the button then. The button stays as wide as the wider of it and `children`, so set it on every button that can pend. Unset or blank, the pending label repeats `children`.',
      type: 'string',
    }),
    onClick: createArgType({
      category: 'HTML Attributes',
      description:
        'Called on click, and on Enter and Space, unless the button is disabled or pending.',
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
        "SanitizedHTMLAttributes<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-busy'>",
    }),
  },
  parameters: {
    ...createFigmaParameters({ facts }),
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
\`\`\`

Set \`isPending\` while the action is in progress, and \`pendingText\` to say so. The button shows \`pendingText\` after an indicator, looks busy rather than unavailable, ignores every press, and keeps its focus. It stays as wide as the wider of its two labels, so it never jumps when pending starts or ends. Set \`pendingText\` on every button that can pend, and keep \`children\` the same while pending: never swap \`children\` to say "Sending…". Without \`pendingText\` the pending label repeats \`children\`, and a button with no icon grows by the indicator. That copy of \`children\` mounts while pending, so the \`children\` of a button that can pend carry no \`id\` and no stateful or effectful component.

The button doesn't announce anything itself, so announce the result in a live region outside the button that's already on the page before its text changes.

\`\`\`tsx
<Button isPending={isSending} pendingText="Sending…" type="submit">
  Send message
</Button>
<p role="status">{isSent ? 'Message sent.' : ''}</p>
\`\`\``,
      },
    },
  },
});

/**
 * The button in its bare minimum use and default state: `brand`, `filled` and
 * `m`, with a label and nothing else. It renders one native `<button>` of type
 * `button`, whose only child is the resting layer's `<span>`, holding the
 * label's `<span>`.
 */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Button' });

    await expect(button.tagName).toBe('BUTTON');
    await expect(button).toHaveAttribute('type', 'button');
    await expect(button).not.toHaveAttribute('aria-disabled');
    await expect(button).not.toHaveAttribute('aria-busy');
    await expect(button).not.toHaveAttribute('data-pending');
    await expect(button.children).toHaveLength(1);
    await expect(button.firstElementChild?.tagName).toBe('SPAN');
    await expect(button.firstElementChild?.children).toHaveLength(1);
    await expect(button.firstElementChild?.firstElementChild?.tagName).toBe(
      'SPAN',
    );
    await expect(button.firstElementChild).toHaveTextContent('Button');
  },
});

/**
 * Every intent at the `filled` variant. Each one renders its own fill.
 */
export const Intents = meta.story({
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
});

/**
 * Every variant at `brand` intent. Filled is a solid fill, outlined has a
 * visible border and no fill at rest, and ghost has neither. All three keep a
 * border, and where Figma has none, it's transparent.
 */
export const Variants = meta.story({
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
});

/**
 * Every size, at the block size its minimum height, its label line and its
 * padding and border give, growing from `s` to `l`. At 1440px that's `s` 39px,
 * `m` 44px and `l` 56px; label sizes are fluid, so `s` and `l` shift by a pixel
 * or two across viewports. The label's line height is 1.5 times its font size.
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
});

/**
 * The button lays out as `inline-grid`, centered on both axes, so a button with
 * extra height still centers its label. Both layers share its one grid cell,
 * and each is a centered `inline-flex` row.
 */
export const Layout = meta.story({
  tags: ['test-only'],
  args: { pendingText: 'Sending…' },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Button' });
    const readButtonStyle = (cssProperty: string) =>
      readStyle({ cssProperty, element: button });

    await expect(readButtonStyle('display')).toBe('inline-grid');
    await expect(readButtonStyle('align-content')).toBe('center');
    await expect(readButtonStyle('align-items')).toBe('center');
    await expect(readButtonStyle('justify-content')).toBe('center');
    await expect(readButtonStyle('justify-items')).toBe('center');
    await expect(readButtonStyle('text-align')).toBe('center');
    await expect(button.children).toHaveLength(2);
    for (const layer of button.children) {
      // A grid item's `inline-flex` computes as `flex`, because the grid
      // blockifies it.
      await expect(readStyle({ cssProperty: 'display', element: layer })).toBe(
        'flex',
      );
      await expect(
        readStyle({ cssProperty: 'grid-area', element: layer }),
      ).toBe('1 / 1');
      await expect(
        readStyle({ cssProperty: 'align-items', element: layer }),
      ).toBe('center');
      await expect(
        readStyle({ cssProperty: 'justify-content', element: layer }),
      ).toBe('center');
    }
  },
});

/**
 * Long labels in a narrow container. The first wraps, centered, so the button
 * grows past its minimum height instead of clipping. The second is one unbroken
 * word, which breaks rather than overflowing.
 */
export const LongLabel = meta.story({
  tags: ['test-only'],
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
});

/**
 * A label with inline markup stays a single flex item, so it wraps as a sentence,
 * and the markup still contributes to the accessible name.
 */
export const LabelWithMarkup = meta.story({
  tags: ['test-only'],
  args: {
    children: (
      <>
        Save <strong>draft</strong>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Save draft' });
    const restingLayer = button.firstElementChild;

    await expect(button.children).toHaveLength(1);
    await expect(restingLayer?.children).toHaveLength(1);
    await expect(restingLayer?.firstElementChild?.tagName).toBe('SPAN');
  },
});

interface BothIconsProps {
  children: string;
  iconLeading: IconComponent;
  iconTrailing: IconComponent;
}

// This only compiles while `ButtonProps` rejects a leading and a trailing icon
// on one button (TS-08, D37).
const REJECTS_BOTH_ICONS: BothIconsProps extends ButtonProps ? false : true =
  true;

/** Reads the resting layer of a button with one icon, and its icon and label. */
function readIconButtonParts(button: HTMLElement) {
  const layer = button.firstElementChild;
  const icon = layer?.querySelector('[aria-hidden="true"]');
  const label = [...(layer?.children ?? [])].find((child) => child !== icon);
  if (
    !(layer instanceof HTMLElement) ||
    !(icon instanceof HTMLElement) ||
    !(label instanceof HTMLElement)
  ) {
    throw new Error('Expected an icon and a label.');
  }
  return { icon, label, layer };
}

/**
 * `iconLeading` renders a decorative Icon before the label, separated by a gap.
 * The Icon is hidden from assistive technology, so the label alone names the
 * button, and it draws in the button's own text color.
 */
export const IconLeading = meta.story({
  args: { children: 'Download', iconLeading: DownloadIcon },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Download' });
    const { icon, label, layer } = readIconButtonParts(button);

    await expect(button.children).toHaveLength(1);
    await expect(layer.children).toHaveLength(2);
    await expect(layer.firstElementChild).toBe(icon);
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
});

/**
 * `iconTrailing` renders the decorative Icon after the label instead. A button
 * has at most one icon, and setting both props fails type-checking.
 */
export const IconTrailing = meta.story({
  args: { children: 'Continue', iconTrailing: ArrowRightIcon },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Continue' });
    const { icon, label, layer } = readIconButtonParts(button);

    await expect(REJECTS_BOTH_ICONS).toBe(true);
    await expect(layer.children).toHaveLength(2);
    await expect(layer.lastElementChild).toBe(icon);
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(
      icon.getBoundingClientRect().left - label.getBoundingClientRect().right,
    ).toBeGreaterThan(0);
  },
});

/**
 * Each button size picks its Icon size: Button `s` uses Icon `s`, and Button `m`
 * and `l` use Icon `l`.
 */
export const IconSizes = meta.story({
  tags: ['test-only'],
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
});

/**
 * A long label beside an icon wraps next to it, centered, while the icon keeps
 * its full size and stays vertically centered.
 */
export const IconWithLongLabel = meta.story({
  tags: ['test-only'],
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
});

/**
 * The icon follows the button's text color in every state: at rest, on hover
 * and press, when disabled, and when disabled in forced-colors mode. It uses
 * the `outlined` variant, whose text color changes on hover and press.
 */
export const IconStates = meta.story({
  tags: ['test-only'],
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
});

/**
 * While disabled or pending, a press never reaches the consumer's click capture,
 * double click, or pointer and mouse down and up handlers, but focus on click
 * stays native, and move and enter handlers still fire, so a tooltip can explain
 * why the button can't be used. An enabled button calls every handler once.
 */
export const InoperablePointerHandlers = meta.story({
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
      <Button {...args} isDisabled>
        Disabled
      </Button>
      <Button {...args} isPending>
        Pending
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

    for (const name of ['Disabled', 'Pending']) {
      await step(`A ${name} press skips the guarded handlers`, async () => {
        const button = canvas.getByRole('button', { name });
        await userEvent.hover(button);
        await userEvent.click(button);
        await userEvent.dblClick(button);

        await expect(button).toHaveFocus();
        for (const handler of pressHandlers) {
          await expect(handler).not.toHaveBeenCalled();
        }
        await expect(args.onDoubleClick).not.toHaveBeenCalled();
        for (const handler of [args.onPointerEnter, args.onMouseMove]) {
          await expect(handler).toHaveBeenLastCalledWith(
            expect.objectContaining({ target: button }),
          );
        }
        await expect(args.onClick).not.toHaveBeenCalled();
      });
    }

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
});

/**
 * Disabled resolves from `isDisabled`, then `disabled`, then `aria-disabled`, and
 * the first defined value wins, even when `false`. The native attribute is never
 * rendered, and an operable button still calls `onClick`.
 */
export const DisabledResolution = meta.story({
  tags: ['test-only'],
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
});

/**
 * Reads a button's pending layer: the layer, its indicator and label, and the
 * indicator's four strokes in order.
 */
function readPendingButtonParts(button: HTMLElement) {
  // The pending layer follows the resting layer, which may hold an icon's svg.
  const layer = button.children.length === 2 ? button.lastElementChild : null;
  const indicator = layer?.querySelector(':scope > svg');
  const label = indicator?.nextElementSibling;
  if (
    !(layer instanceof HTMLElement) ||
    !(indicator instanceof SVGSVGElement) ||
    !(label instanceof HTMLElement)
  ) {
    throw new Error('Expected a pending indicator and a label.');
  }
  const strokes = [...indicator.querySelectorAll('g')];
  return { indicator, label, layer, strokes };
}

/**
 * `isPending` shows that the action is in progress. The resting layer hides and
 * the pending layer shows: the indicator, hidden from assistive technology, then
 * `pendingText`, which alone names the button, announced as busy and disabled.
 * Tab still reaches it, but Enter, Space, a pointer, and Enter in a field of its
 * form all do nothing. It keeps the cursor of an operable button, because it's
 * busy, not unavailable.
 */
export const Pending = meta.story({
  args: { children: 'Send message', isPending: true, pendingText: 'Sending…' },
  render: (args) => (
    <form data-testid="form">
      <label>
        Name <input name="name" />
      </label>
      <Button {...args} type="submit" />
    </form>
  ),
  play: async ({ args, canvas, step }) => {
    const button = canvas.getByRole('button', { name: 'Sending…' });
    const form = canvas.getByTestId('form');
    const handleSubmit = fn((event: Event) => {
      event.preventDefault();
    });
    // React's handler runs at its root, so only a listener above it can tell
    // whether the click stopped propagating.
    const handleDocumentClick = fn();

    await step('It is announced as busy and disabled', async () => {
      await expect(button).toHaveAttribute('aria-busy', 'true');
      await expect(button).toHaveAttribute('aria-disabled', 'true');
      await expect(button).toHaveAttribute('data-pending', 'true');
      await expect(button).not.toHaveAttribute('disabled');
    });

    await step('A decorative indicator leads the pending text', async () => {
      const { indicator, label, layer, strokes } =
        readPendingButtonParts(button);
      const restingLayer = button.firstElementChild;

      await expect([...button.children]).toEqual([restingLayer, layer]);
      await expect([...layer.children]).toEqual([indicator, label]);
      await expect(label).toHaveTextContent('Sending…');
      await expect(restingLayer).toHaveTextContent('Send message');
      await expect(
        readStyle({ cssProperty: 'visibility', element: layer }),
      ).toBe('visible');
      if (!restingLayer) {
        throw new Error('Expected the resting layer.');
      }
      await expect(
        readStyle({ cssProperty: 'visibility', element: restingLayer }),
      ).toBe('hidden');
      await expect(indicator).toHaveAttribute('aria-hidden', 'true');
      await expect(indicator).not.toHaveAttribute('aria-label');
      await expect(strokes).toHaveLength(4);
      for (const stroke of strokes) {
        await expect(stroke.querySelectorAll('path')).toHaveLength(2);
      }
    });

    await step('It keeps the default cursor', async () => {
      await expect(readStyle({ cssProperty: 'cursor', element: button })).toBe(
        'default',
      );
    });

    form.addEventListener('submit', handleSubmit);
    document.addEventListener('click', handleDocumentClick);
    try {
      await step('Tab reaches it', async () => {
        canvas.getByRole('textbox', { name: 'Name' }).focus();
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
        await expect(button).toHaveFocus();
      });

      const commands = getBrowserCommands();
      if (commands) {
        // Only trusted input makes the browser submit a form from a field.
        await step('Enter in a field does not submit', async () => {
          canvas.getByRole('textbox', { name: 'Name' }).focus();
          await commands.pressKey('Enter');
          await expect(handleSubmit).not.toHaveBeenCalled();
        });
      }
    } finally {
      form.removeEventListener('submit', handleSubmit);
      document.removeEventListener('click', handleDocumentClick);
    }
  },
});

/** How long the PendingWithStatus example pretends to send for. */
const SENDING_MS = 2000;

/**
 * Pending in use. Pressing the button starts sending: it shows `pendingText`,
 * keeps its width and its focus, and `children` never changes. When the work
 * ends, the page announces the result in a live region that was already there.
 * The button itself announces nothing.
 */
export const PendingWithStatus = meta.story({
  render: function Render(args) {
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
    const isSending = status === 'sending';
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      args.onClick(event);
      setStatus('sending');
      setTimeout(() => {
        setStatus('sent');
      }, SENDING_MS);
    };
    return (
      <>
        <Button
          {...args}
          isPending={isSending}
          onClick={handleClick}
          pendingText="Sending…"
        >
          Send message
        </Button>
        <p role="status">{status === 'sent' ? 'Message sent.' : ''}</p>
      </>
    );
  },
  play: async ({ canvas, step }) => {
    const button = canvas.getByRole('button', { name: 'Send message' });
    const status = canvas.getByRole('status');
    await expect(status).toBeEmptyDOMElement();
    await expect(button).not.toContainElement(status);
    const widthAtRest = button.getBoundingClientRect().width;

    await step('Pressing it starts pending and keeps focus', async () => {
      await userEvent.tab();
      await userEvent.keyboard('{Enter}');

      await expect(button).toHaveAccessibleName('Sending…');
      await expect(button).toHaveAttribute('aria-busy', 'true');
      await expect(button).toHaveFocus();
      await expect(button.getBoundingClientRect().width).toBe(widthAtRest);
    });

    await step('The page announces the result', async () => {
      await waitFor(() => expect(status).toHaveTextContent('Message sent.'), {
        timeout: SENDING_MS * 3,
      });
      await expect(button).toHaveAccessibleName('Send message');
      await expect(button).not.toHaveAttribute('aria-busy');
      await expect(button).not.toHaveAttribute('aria-disabled');
      await expect(button).toHaveFocus();
      await expect(button.getBoundingClientRect().width).toBe(widthAtRest);
    });
  },
});

/**
 * The pending indicator takes the place of either icon, and always leads the
 * label, so a button with a trailing icon shows it first too.
 */
export const PendingReplacesIcon = meta.story({
  tags: ['test-only'],
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <Button iconLeading={DownloadIcon} isPending>
        Leading
      </Button>
      <Button iconTrailing={ArrowRightIcon} isPending>
        Trailing
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ['Leading', 'Trailing']) {
      const button = canvas.getByRole('button', { name });
      const { indicator, label, layer } = readPendingButtonParts(button);

      await expect([...layer.children]).toEqual([indicator, label]);
      await expect(
        label.getBoundingClientRect().left -
          indicator.getBoundingClientRect().right,
      ).toBeCloseTo(
        Number.parseFloat(
          readStyle({ cssProperty: 'column-gap', element: button }),
        ),
        0,
      );
    }
  },
});

/**
 * A button keeps its inline size when `isPending` changes: with `pendingText`,
 * because both layers always render in one grid cell, and with an icon, because
 * the indicator takes the icon's size. With neither, it grows by the indicator
 * while pending. The hidden indicator of a button that isn't pending never
 * animates.
 */
export const PendingWidth = meta.story({
  tags: ['test-only'],
  render: () => (
    <div
      style={{
        alignItems: 'start',
        display: 'grid',
        gap: 'var(--dy-space-s)',
        justifyItems: 'start',
      }}
    >
      {[false, true].map((isPending) => (
        <div
          key={String(isPending)}
          style={{ display: 'flex', gap: 'var(--dy-space-s)' }}
        >
          <Button
            data-width={`text-${String(isPending)}`}
            isPending={isPending}
            pendingText="Sending…"
          >
            Send
          </Button>
          <Button
            data-width={`icon-${String(isPending)}`}
            iconLeading={DownloadIcon}
            isPending={isPending}
          >
            Download
          </Button>
          <Button
            data-width={`bare-${String(isPending)}`}
            isPending={isPending}
          >
            Save
          </Button>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const readWidth = (key: string) => {
      const button = canvasElement.querySelector(`[data-width="${key}"]`);
      if (!(button instanceof HTMLElement)) {
        throw new Error(`Expected the ${key} button.`);
      }
      return { button, width: button.getBoundingClientRect().width };
    };

    await step('With pendingText, as wide as the wider layer', async () => {
      const atRest = readWidth('text-false');
      const pending = readWidth('text-true');

      await expect(pending.width).toBe(atRest.width);
      await expect(atRest.button.children).toHaveLength(2);
      await expect(atRest.button).toHaveAccessibleName('Send');
      await expect(pending.button).toHaveAccessibleName('Sending…');
    });

    await step('With an icon, the indicator takes its place', async () => {
      await expect(readWidth('icon-true').width).toBe(
        readWidth('icon-false').width,
      );
    });

    await step('With neither, it grows by the indicator', async () => {
      const atRest = readWidth('bare-false');
      const pending = readWidth('bare-true');
      const { indicator, label } = readPendingButtonParts(pending.button);

      await expect(atRest.button.children).toHaveLength(1);
      await expect(pending.button.children).toHaveLength(2);
      await expect(label).toHaveTextContent('Save');
      await expect(pending.button).toHaveAccessibleName('Save');
      await expect(pending.width - atRest.width).toBeCloseTo(
        label.getBoundingClientRect().left -
          indicator.getBoundingClientRect().left,
        0,
      );
    });

    await step('The hidden indicator never animates', async () => {
      const { layer, strokes } = readPendingButtonParts(
        readWidth('text-false').button,
      );

      await expect(
        readStyle({ cssProperty: 'visibility', element: layer }),
      ).toBe('hidden');
      for (const stroke of strokes) {
        await expect(stroke.getAnimations()).toHaveLength(0);
      }
    });
  },
});

/**
 * An empty or whitespace-only `pendingText` counts as unset, so the pending
 * label repeats `children` and a pending button always has a name.
 */
export const PendingTextBlank = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <Button {...args} isPending pendingText="   ">
        Pending
      </Button>
      <Button {...args} pendingText="">
        Resting
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const pending = canvas.getByRole('button', { name: 'Pending' });
    const resting = canvas.getByRole('button', { name: 'Resting' });
    const { label, layer } = readPendingButtonParts(pending);

    await expect(layer.parentElement).toBe(pending);
    await expect(label).toHaveTextContent('Pending');
    await expect(pending).toHaveAccessibleName('Pending');
    await expect(resting.children).toHaveLength(1);
  },
});

/** Attributes a consumer passes that only Button may set (D83). */
const CONSUMER_PENDING_ATTRIBUTES = {
  'aria-busy': 'false',
  'data-pending': 'false',
  name: 'send',
};

/**
 * Only `isPending` sets `aria-busy` and `data-pending`. A consumer's own values
 * never reach the DOM, pending or not, so the look and the announcement always
 * match `isPending`. `aria-busy` isn't a typed prop, so this passes it untyped.
 */
export const PendingAttributes = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <Button {...args} {...CONSUMER_PENDING_ATTRIBUTES} isPending>
        Pending
      </Button>
      <Button {...args} {...CONSUMER_PENDING_ATTRIBUTES}>
        Resting
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const pending = canvas.getByRole('button', { name: 'Pending' });
    const resting = canvas.getByRole('button', { name: 'Resting' });

    await expect(pending).toHaveAttribute('aria-busy', 'true');
    await expect(pending).toHaveAttribute('data-pending', 'true');
    await expect(resting).not.toHaveAttribute('aria-busy');
    await expect(resting).not.toHaveAttribute('data-pending');
    for (const button of [pending, resting]) {
      await expect(button).toHaveAttribute('name', 'send');
    }
  },
});

/**
 * The indicator is the size of the icon it replaces: `s` on Button `s`, and `l`
 * on `m` and `l`. Beside a long label that wraps, it keeps that size.
 */
export const PendingSizes = meta.story({
  tags: ['test-only'],
  args: { isPending: true },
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
      {BUTTON_SIZES.map((size) => (
        <Button key={size} {...args} size={size}>
          {size}
        </Button>
      ))}
      <Button {...args}>
        A label that is long enough to wrap onto more lines
      </Button>
    </div>
  ),
  play: async ({ canvas, canvasElement, step }) => {
    const expectIndicatorSize = async ({
      button,
      token,
    }: {
      button: HTMLElement;
      token: string;
    }) => {
      const { indicator } = readPendingButtonParts(button);
      const expected = measureToken({ container: canvasElement, token });
      const { height, width } = indicator.getBoundingClientRect();

      await expect(expected).toBeGreaterThan(0);
      await expect(width).toBe(expected);
      await expect(height).toBe(expected);
    };
    const SIZE_TOKENS = {
      l: '--dy-size-icon-l',
      m: '--dy-size-icon-l',
      s: '--dy-size-icon-s',
    } satisfies Record<(typeof BUTTON_SIZES)[number], string>;

    for (const size of BUTTON_SIZES) {
      await step(`Button ${size}`, async () => {
        await expectIndicatorSize({
          button: canvas.getByRole('button', { name: size }),
          token: SIZE_TOKENS[size],
        });
      });
    }

    await step('Beside a wrapped label', async () => {
      const button = canvas.getByRole('button', { name: /long enough/ });
      const { label } = readPendingButtonParts(button);

      await expect(label.offsetHeight).toBeGreaterThan(
        measureToken({ container: canvasElement, token: SIZE_TOKENS.m }),
      );
      await expectIndicatorSize({ button, token: SIZE_TOKENS.m });
      await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth);
    });
  },
});

/**
 * A pending button looks like an operable one at rest, and doesn't react to
 * hover or press. That look wins when the button is disabled too. In
 * forced-colors mode it also matches the operable button, with no `GrayText`,
 * and the indicator follows its text.
 */
export const PendingStates = meta.story({
  tags: ['test-only'],
  args: { variant: 'outlined' },
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <Button {...args}>Operable</Button>
      <Button {...args} data-pending-state="pending" isPending>
        Pending
      </Button>
      <Button {...args} data-pending-state="both" isDisabled isPending>
        Disabled and pending
      </Button>
    </div>
  ),
  play: async ({ canvas, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const readLook = (element: Element) =>
      [
        'background-color',
        'border-block-start-color',
        'color',
        'cursor',
        'opacity',
      ].map((cssProperty) => readStyle({ cssProperty, element }));
    const operable = canvas.getByRole('button', { name: 'Operable' });
    const PENDING_BUTTONS = [
      { name: 'Pending', selector: '[data-pending-state="pending"]' },
      { name: 'Disabled and pending', selector: '[data-pending-state="both"]' },
    ];

    await commands.emulateMedia({ reducedMotion: 'reduce' });
    try {
      for (const { name, selector } of PENDING_BUTTONS) {
        const button = canvas.getByRole('button', { name });

        await step(`${name} matches the operable button`, async () => {
          await expect(readLook(button)).toEqual(readLook(operable));
        });

        for (const pseudoState of ['hover', 'active']) {
          await step(`${name} ignores ${pseudoState}`, async () => {
            await commands.forcePseudoState(selector, [pseudoState]);
            await expect(readLook(button)).toEqual(readLook(operable));
            await commands.forcePseudoState(selector, []);
          });
        }
      }

      await commands.emulateMedia({ forcedColors: 'active' });
      for (const { name } of PENDING_BUTTONS) {
        await step(`${name} matches it in forced colors`, async () => {
          const button = canvas.getByRole('button', { name });
          const { strokes } = readPendingButtonParts(button);
          const path = strokes[0]?.querySelector('path');
          if (!path) {
            throw new Error('Expected the first stroke to render.');
          }

          await expect(readLook(button)).toEqual(readLook(operable));
          await expect(readStyle({ cssProperty: 'fill', element: path })).toBe(
            readStyle({ cssProperty: 'color', element: button }),
          );
        });
      }
    } finally {
      for (const { selector } of PENDING_BUTTONS) {
        await commands.forcePseudoState(selector, []);
      }
      await commands.emulateMedia({ forcedColors: null, reducedMotion: null });
    }
  },
});

/** One stroke's animation, paused so a story can read any point of its loop. */
function readStrokeAnimation(stroke: Element) {
  const [animation, ...others] = stroke.getAnimations();
  if (!animation?.effect || others.length > 0) {
    throw new Error('Expected exactly one animation on the stroke.');
  }
  animation.pause();
  const timing = animation.effect.getTiming();
  return {
    timing,
    /** Reads the style at a share of the first loop, after the stroke's delay. */
    readAt: ({
      cssProperty,
      progress,
    }: {
      cssProperty: string;
      progress: number;
    }) => {
      animation.currentTime =
        (timing.delay ?? 0) + progress * Number(timing.duration);
      return readStyle({ cssProperty, element: stroke });
    },
  };
}

/**
 * The indicator loops for as long as the button is pending, every three times
 * the `slow` duration. With no motion preference, the first two strokes slide
 * down their slant and the last two slide up, each a moment after the one
 * before, with a copy arriving where each began, then they rest as the whole
 * mark. With reduced motion nothing moves: the strokes dim and return in turn.
 */
export const PendingMotion = meta.story({
  tags: ['test-only'],
  args: { isPending: true },
  play: async ({ canvas, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const button = canvas.getByRole('button', { name: 'Button' });
    const { indicator, strokes } = readPendingButtonParts(button);
    const LOOP_MS = 1650;
    const REST = 'matrix(1, 0, 0, 1, 0, 0)';
    const TRAVEL_DOWN = 'matrix(1, 0, 0, 1, -63.94, 194)';
    const TRAVEL_UP = 'matrix(1, 0, 0, 1, 63.94, -194)';

    try {
      await step('Strokes slide with no preference', async () => {
        await commands.emulateMedia({ reducedMotion: 'no-preference' });
        await expect(
          readStyle({ cssProperty: 'overflow-x', element: indicator }),
        ).not.toBe('visible');

        for (const [index, stroke] of strokes.entries()) {
          const { readAt, timing } = readStrokeAnimation(stroke);
          const travel = index < 2 ? TRAVEL_DOWN : TRAVEL_UP;
          const copy = stroke.querySelectorAll('path')[1];

          await expect(timing.duration).toBeCloseTo(LOOP_MS, 0);
          await expect(timing.delay).toBeCloseTo(LOOP_MS * 0.06 * index, 0);
          await expect(timing.iterations).toBe(Infinity);
          await expect(readAt({ cssProperty: 'transform', progress: 0 })).toBe(
            REST,
          );
          await expect([REST, travel]).not.toContain(
            readAt({ cssProperty: 'transform', progress: 0.3 }),
          );
          await expect(
            readAt({ cssProperty: 'transform', progress: 0.66 }),
          ).toBe(travel);
          await expect(
            readAt({ cssProperty: 'transform', progress: 0.9 }),
          ).toBe(travel);
          await expect(readAt({ cssProperty: 'opacity', progress: 0.3 })).toBe(
            '1',
          );
          // The copy waits one travel behind, so it lands where the stroke began.
          await expect(copy).toHaveAttribute(
            'transform',
            index < 2 ? 'translate(63.94 -194)' : 'translate(-63.94 194)',
          );
        }
      });

      await step('Strokes only dim with reduced motion', async () => {
        await commands.emulateMedia({ reducedMotion: 'reduce' });

        for (const [index, stroke] of strokes.entries()) {
          const { readAt, timing } = readStrokeAnimation(stroke);

          await expect(timing.duration).toBeCloseTo(LOOP_MS, 0);
          await expect(timing.delay).toBeCloseTo(LOOP_MS * 0.15 * index, 0);
          await expect(timing.iterations).toBe(Infinity);
          await expect(readAt({ cssProperty: 'opacity', progress: 0 })).toBe(
            '1',
          );
          await expect(
            Number(readAt({ cssProperty: 'opacity', progress: 0.27 })),
          ).toBeCloseTo(0.35, 2);
          await expect(
            Number(readAt({ cssProperty: 'opacity', progress: 0.41 })),
          ).toBeCloseTo(0.675, 2);
          await expect(readAt({ cssProperty: 'opacity', progress: 0.55 })).toBe(
            '1',
          );
          await expect(readAt({ cssProperty: 'opacity', progress: 0.9 })).toBe(
            '1',
          );
          await expect(
            readAt({ cssProperty: 'transform', progress: 0.27 }),
          ).toBe('none');
        }
      });
    } finally {
      await commands.emulateMedia({ reducedMotion: null });
    }
  },
});

/**
 * A consumer can override `type` and pass other native attributes, which merge
 * with what the button computes, here `aria-disabled`.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  args: { isDisabled: true, name: 'save', type: 'submit', value: 'draft' },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Button' });

    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button).toHaveAttribute('type', 'submit');
    await expect(button).toHaveAttribute('name', 'save');
    await expect(button).toHaveAttribute('value', 'draft');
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
    return <Button {...args} ref={buttonRef} />;
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button');

    await expect(button).toHaveAttribute('data-ref-attached', 'true');
    await expect(button).toHaveAttribute('type', 'button');
  },
});

/**
 * Keyboard focus adds the outline, offset from the border edge, and changes no
 * other color. It shows on disabled and pending buttons too, and none of them
 * uses `box-shadow`.
 */
export const FocusRing = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-l)' }}>
      <Button {...args}>Enabled</Button>
      <Button {...args} isDisabled>
        Disabled
      </Button>
      <Button {...args} isPending>
        Pending
      </Button>
    </div>
  ),
  play: async ({ canvas, step }) => {
    for (const name of ['Enabled', 'Disabled', 'Pending']) {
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
 * Active overrides hover, and disabled overrides both, so a disabled button
 * doesn't react to hover or press.
 */
export const StatePrecedence = meta.story({
  tags: ['test-only'],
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
});

/**
 * In forced-colors mode, a disabled button uses `GrayText` for its text and border
 * and `Canvas` for its surface. An enabled button of each variant relies on the
 * browser's defaults, and keeps its border and its focus outline.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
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
});

/**
 * Every variant Figma's facts describe, each forced into its state, compared with
 * the rendered styles. It proves which tokens render where. Layout and behavior
 * rest on the other stories.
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
            isPending={axes.state === 'pending'}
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
});

/**
 * Every intent, variant and size at rest, one row per intent and variant with
 * the sizes side by side, compared with a reference screenshot from CI's Linux
 * runner. It catches what computed styles can't: layout, clipping, overflow and
 * stacking. Where no reference is committed, such as on macOS, it only checks
 * that every combination renders.
 */
export const Matrix = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div
      data-testid="matrix"
      style={{
        display: 'grid',
        gap: 'var(--dy-space-s)',
        justifyItems: 'start',
      }}
    >
      {BUTTON_INTENTS.flatMap((intent) =>
        BUTTON_VARIANTS.map((variant) => (
          <div
            key={`${intent}-${variant}`}
            style={{
              alignItems: 'center',
              display: 'flex',
              gap: 'var(--dy-space-s)',
            }}
          >
            {BUTTON_SIZES.map((size) => (
              <Button
                key={size}
                {...args}
                intent={intent}
                size={size}
                variant={variant}
              >
                {`${intent} ${variant} ${size}`}
              </Button>
            ))}
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('button')).toHaveLength(
      BUTTON_INTENTS.length * BUTTON_VARIANTS.length * BUTTON_SIZES.length,
    );
    await matchScreenshot({
      element: canvas.getByTestId('matrix'),
      name: 'matrix',
    });
  },
});
