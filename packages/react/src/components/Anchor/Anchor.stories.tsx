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
import facts from '@package-specs/anchor/anchor.facts.json';
import { expect, fn, userEvent } from 'storybook/test';

import {
  ArrowRightIcon,
  DownloadIcon,
  ExternalLinkIcon,
} from '@dy/icons/react';
import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Anchor } from './Anchor';
import type { AnchorAsProps, AnchorProps } from './Anchor.types';

const ANCHOR_INTENTS = [
  'brand',
  'subtle',
  'strong',
] as const satisfies readonly NonNullable<AnchorProps['intent']>[];

const ANCHOR_SIZES = ['l', 'm', 's'] as const satisfies readonly NonNullable<
  AnchorProps['size']
>[];

const ANCHOR_VARIANTS = [
  'inline',
  'filled',
  'outlined',
  'ghost',
] as const satisfies readonly NonNullable<AnchorProps['variant']>[];

/** The button-styled variants, which the spec calls the default form. */
const ANCHOR_DEFAULT_VARIANTS = [
  'filled',
  'outlined',
  'ghost',
] as const satisfies readonly NonNullable<AnchorProps['variant']>[];

const DESTINATION = '#destination';

// Inline facts this story can't compare, each proved by its own story instead.
// root paddingTop and paddingBottom: the inline form has invisible block padding
// for its target size (D10, InlineTarget). fontStyle: it inherits every font
// property (D3, InlineInheritsTypography). minHeight: it has no minimum height
// (D3, Inline), and `auto` computes differently on a flex item, as this story
// renders it, than on the block-level probe the check resolves against.
// itemSpacing: the inline gap is the icon slot's margin, not the root's (D25,
// InlineIcons). stroke and strokeWidth: the check reads Figma's none as CSS-08's
// transparent border, but the inline form has no border at all (D14, Inline).
const OVERRULED_INLINE_FACTS = new Set([
  'root minHeight',
  'root itemSpacing',
  'root paddingTop',
  'root paddingBottom',
  'root stroke',
  'root strokeWidth',
  'root/1:Anchor fontStyle',
]);

const CONFORMANCE_FACTS = {
  ...facts.payload,
  summarized: facts.payload.summarized.map((layer) => ({
    ...layer,
    facts: layer.facts.map((fact) =>
      OVERRULED_INLINE_FACTS.has(`${layer.path} ${fact.field}`) && fact.values
        ? {
            ...fact,
            values: Object.fromEntries(
              // A key lists one value per axis the fact depends on, in any
              // order, and only the variant axis has an `inline` value.
              Object.entries(fact.values).filter(
                ([key]) => !key.split('|').includes('inline'),
              ),
            ),
          }
        : fact,
    ),
  })),
};

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: CONFORMANCE_FACTS,
  layers: {
    root: {
      fields: {
        ...CONFORMANCE_BOX_FIELDS,
        // Figma's minimum heights (D9, D35).
        minHeight: 'min-block-size',
        // The gap between the icon and the label on the default form (D20).
        itemSpacing: 'column-gap',
      },
      // alignCounter, alignPrimary and layoutMode: Anatomy, checked by the Layout story.
      ignored: ['alignCounter', 'alignPrimary', 'layoutMode'],
      // radius: the inline form has none (D3).
      none: { ...CONFORMANCE_BOX_NONE, radius: '0px' },
      part: 'root',
    },
    'root/1:Anchor': {
      fields: CONFORMANCE_TEXT_FIELDS,
      // letterSpacing: stays unset, because Figma's value is 0 (Anatomy).
      // lineHeight and textStyle: Figma holds an unbound 150% and a text style
      // with no CSS equivalent, so the label uses --dy-font-line-height-default
      // and the style's bound tokens (D29), checked by the Sizes story.
      // textDecoration: the underline keyword has no token, and the Inline story checks it (D7).
      ignored: ['letterSpacing', 'lineHeight', 'textDecoration', 'textStyle'],
      part: 'span',
    },
    'root/3:Focus ring': {
      fields: {
        stroke: 'outline-color',
        strokeWidth: 'outline-width',
      },
      // fill: the ring is the anchor's own outline, which has no fill (D8).
      // radius: the outline follows the anchor's border-radius, so code doesn't
      // use --dy-border-radius-rounded-focus (D31). The root radius rows check
      // the border-radius it follows.
      // x and y: the offset is --dy-space-2xs from the border edge (D8).
      ignored: ['fill', 'radius', 'x', 'y'],
      part: 'root',
      state: 'focus',
    },
  },
});

const handleClick = fn((event: React.MouseEvent<HTMLAnchorElement>) => {
  event.preventDefault();
});

const meta = preview.meta({
  title: 'Components/Anchor',
  component: Anchor,
  args: {
    children: 'Anchor',
    href: DESTINATION,
    onClick: handleClick,
  },
  argTypes: {
    as: createArgType({
      defaultValue: 'a',
      description:
        'What the root renders as: the anchor’s own `<a>`, or a component such as the app’s router link. A component receives the finished props, including `ref` and the composed children, and must render an `<a href>` that spreads every one of them. Declare it once at module level, never inline.',
      type: "'a' | React.ComponentType<AnchorAsProps>",
    }),
    children: createArgType({
      control: 'text',
      description: 'The label, which is also the accessible name. Required.',
      type: 'React.ReactNode',
    }),
    href: createArgType({
      control: 'text',
      description: "The link's destination. Required.",
      type: 'string',
    }),
    iconLeading: createArgType({
      description:
        'A decorative icon before the label, such as `DownloadIcon` from `@dy/icons/react`, on either form. An anchor has at most one icon, so it can’t be set with `iconTrailing`.',
      type: 'IconComponent',
    }),
    iconTrailing: createArgType({
      description:
        'A decorative icon after the label, such as `ExternalLinkIcon` from `@dy/icons/react`, on either form. An anchor has at most one icon, so it can’t be set with `iconLeading`.',
      type: 'IconComponent',
    }),
    intent: createArgType({
      defaultValue: 'brand',
      description: 'The meaning of the link.',
      options: ANCHOR_INTENTS,
      type: 'Intent',
    }),
    onClick: createArgType({
      category: 'HTML Attributes',
      description: 'Called on click and on Enter.',
      type: 'React.MouseEventHandler<HTMLAnchorElement>',
    }),
    ref: createArgType({
      description: 'A ref to the rendered `<a>`.',
      type: 'React.Ref<HTMLAnchorElement>',
    }),
    size: createArgType({
      defaultValue: 'm',
      description:
        "The scale of the link's dimensions. Not available when `variant` is `inline`.",
      options: ANCHOR_SIZES,
      type: 'Size',
    }),
    variant: createArgType({
      defaultValue: 'filled',
      description:
        'The visual style of the link, and with it its priority within a screen region. `filled`, `outlined` and `ghost` are button-styled, and `inline` is recolored text inside a run of prose.',
      options: ANCHOR_VARIANTS,
      type: 'Variant',
    }),
    ...createAdditionalTableGroups({
      htmlAttributes:
        "SanitizedHTMLAttributes<Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'aria-disabled' | 'href'>>",
    }),
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `Every control that navigates and carries a text label, optionally with one decorative icon before or after it. It renders a native \`<a href>\`, either styled like Button or, with \`variant="inline"\`, as recolored text inside a run of prose. Use Button when activation performs an action in place.

Pass an icon component, not an element, to \`iconLeading\` or \`iconTrailing\`. The anchor sizes and colors it and hides it from assistive technology, so the label alone names the link. On an inline link the icon scales with the surrounding text and never wraps onto a line by itself. An icon never replaces the new-tab or download text in the name.

Use one filled anchor per screen region, and step everything else down to outlined or ghost. The label names the destination. Anchor has no disabled state: if a destination is unavailable, don't render the link.

To render a router's link, such as Next's Link, pass a component to \`as\`. It receives the finished props: the classes, \`href\`, \`ref\`, ARIA and consumer attributes, and the composed children. It must render an \`<a href>\` that spreads every one of them, or the link loses its styles, its name or its ref; the types can't check this. Declare it once at module level, not inline, or the link remounts on every render.

\`\`\`tsx
import type { AnchorAsProps } from '@dy/react';

function AppLink(props: AnchorAsProps) {
  return <NextLink {...props} />;
}

<Anchor as={AppLink} href="/work">
  See the work
</Anchor>;
\`\`\`

A link with \`target="_blank"\` or \`download\` says so in its accessible name, in English. Pass \`aria-label\` to replace that text, and include both the visible label and the new-tab or download cue.

\`\`\`tsx
import { Anchor } from '@dy/react';

<Anchor href="/work" intent="brand" variant="filled" size="m">
  See the work
</Anchor>;

<p>
  Read <Anchor href="/about" variant="inline">more about me</Anchor>.
</p>;
\`\`\``,
      },
    },
  },
});

/**
 * The anchor in its bare minimum use and default state: `brand`, `filled` and
 * `m`, with a label and a destination. It renders one native `<a>` whose only
 * child is the label's `<span>`.
 */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const anchor = canvas.getByRole('link', { name: 'Anchor' });

    await expect(anchor.tagName).toBe('A');
    await expect(anchor).toHaveAttribute('href', DESTINATION);
    await expect(anchor).not.toHaveAttribute('role');
    await expect(anchor).not.toHaveAttribute('tabindex');
    await expect(anchor.children).toHaveLength(1);
    await expect(anchor.firstElementChild?.tagName).toBe('SPAN');
    await expect(anchor.firstElementChild).toHaveTextContent('Anchor');
  },
});

/**
 * Every intent at the `filled` variant. Each one renders its own fill.
 */
export const Intents = meta.story({
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      {ANCHOR_INTENTS.map((intent) => (
        <Anchor key={intent} {...args} intent={intent}>
          {intent}
        </Anchor>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const fills = ANCHOR_INTENTS.map((intent) =>
      readStyle({
        cssProperty: 'background-color',
        element: canvas.getByRole('link', { name: intent }),
      }),
    );

    await expect(new Set(fills).size).toBe(ANCHOR_INTENTS.length);
  },
});

/**
 * Every button-styled variant at `brand` intent. Filled is a solid fill,
 * outlined has a visible border and no fill at rest, and ghost has neither. All
 * three keep a border, and where Figma has none, it's transparent.
 */
export const Variants = meta.story({
  render: ({ href, onClick }) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      {ANCHOR_DEFAULT_VARIANTS.map((variant) => (
        <Anchor key={variant} href={href} onClick={onClick} variant={variant}>
          {variant}
        </Anchor>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const TRANSPARENT = 'rgba(0, 0, 0, 0)';
    const readAnchorStyle = ({
      cssProperty,
      name,
    }: {
      cssProperty: string;
      name: string;
    }) =>
      readStyle({
        cssProperty,
        element: canvas.getByRole('link', { name }),
      });
    const readBorderColor = (name: string) =>
      readAnchorStyle({ cssProperty: 'border-block-start-color', name });
    const readFill = (name: string) =>
      readAnchorStyle({ cssProperty: 'background-color', name });

    for (const name of ANCHOR_DEFAULT_VARIANTS) {
      await expect(
        readAnchorStyle({ cssProperty: 'border-block-start-style', name }),
      ).toBe('solid');
      await expect(
        readAnchorStyle({ cssProperty: 'border-block-start-width', name }),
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
 * padding and border give, growing from `s` to `l`, each at least 24px tall.
 * At 1440px that's `s` 39px, `m` 44px and `l` 56px; label sizes are fluid, so
 * `s` and `l` shift by a pixel or two across viewports. The label's line height
 * is 1.5 times its font size (D29, D35).
 */
export const Sizes = meta.story({
  render: ({ href, onClick }) => (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        gap: 'var(--dy-space-s)',
      }}
    >
      {ANCHOR_SIZES.map((size) => (
        <Anchor key={size} href={href} onClick={onClick} size={size}>
          {size}
        </Anchor>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const heights = new Map<string, number>();

    for (const size of ANCHOR_SIZES) {
      const anchor = canvas.getByRole('link', { name: size });
      const label = anchor.querySelector('span');
      if (!label) {
        throw new Error('Expected the label to render.');
      }
      const fontSize = Number.parseFloat(
        readStyle({ cssProperty: 'font-size', element: label }),
      );

      const { height } = anchor.getBoundingClientRect();
      await expect(height).toBeCloseTo(
        measureBlockSize({ content: label, element: anchor }),
        0,
      );
      await expect(height).toBeGreaterThanOrEqual(24);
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
 * The default form lays out as `inline-flex`, centered on both axes, with no
 * underline, and is the containing block for its hidden text.
 */
export const Layout = meta.story({
  tags: ['test-only'],
  play: async ({ canvas }) => {
    const anchor = canvas.getByRole('link', { name: 'Anchor' });
    const readAnchorStyle = (cssProperty: string) =>
      readStyle({ cssProperty, element: anchor });

    await expect(readAnchorStyle('display')).toBe('inline-flex');
    await expect(readAnchorStyle('align-items')).toBe('center');
    await expect(readAnchorStyle('justify-content')).toBe('center');
    await expect(readAnchorStyle('text-align')).toBe('center');
    await expect(readAnchorStyle('text-decoration-line')).toBe('none');
    await expect(readAnchorStyle('position')).toBe('relative');
  },
});

/**
 * Long labels in a narrow container. The first wraps, so the anchor grows past
 * its minimum height. The second is one unbroken word, which breaks rather than
 * overflowing.
 */
export const LongLabel = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <div
      data-testid="container"
      style={{
        display: 'grid',
        gap: 'var(--dy-space-s)',
        inlineSize: '10rem',
        justifyItems: 'start',
      }}
    >
      <Anchor href={href} onClick={onClick}>
        A label that is long enough to wrap onto more lines
      </Anchor>
      <Anchor href={href} onClick={onClick}>
        Pneumonoultramicroscopicsilicovolcanoconiosis
      </Anchor>
    </div>
  ),
  play: async ({ canvas }) => {
    const container = canvas.getByTestId('container');
    const [wrapping, unbroken] = canvas.getAllByRole('link');
    if (!wrapping || !unbroken) {
      throw new Error('Expected both anchors to render.');
    }

    const minimumHeight = Number.parseFloat(
      readStyle({ cssProperty: 'min-block-size', element: wrapping }),
    );

    await expect(minimumHeight).toBeGreaterThan(0);
    await expect(wrapping.offsetHeight).toBeGreaterThan(minimumHeight);
    for (const anchor of [wrapping, unbroken]) {
      await expect(anchor.offsetWidth).toBeLessThanOrEqual(
        container.clientWidth,
      );
      await expect(anchor.scrollWidth).toBeLessThanOrEqual(anchor.clientWidth);
    }
  },
});

/**
 * The default form with a leading and a trailing icon. Each Icon sits in an
 * `aria-hidden` slot that lays out as `display: contents`, so the Icon itself is
 * the flex item, `--dy-space-xs` from the label. The Icon is decorative, takes
 * the anchor's color, and is Icon `l` at size `m`. The accessible name is the
 * label alone.
 */
export const Icons = meta.story({
  render: ({ href, onClick }) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <Anchor href={href} iconLeading={DownloadIcon} onClick={onClick}>
        Download the report
      </Anchor>
      <Anchor href={href} iconTrailing={ArrowRightIcon} onClick={onClick}>
        See the work
      </Anchor>
    </div>
  ),
  play: async ({ canvas, canvasElement, step }) => {
    const gap = measureToken({
      container: canvasElement,
      token: '--dy-space-xs',
    });
    const iconSize = measureToken({
      container: canvasElement,
      token: '--dy-size-icon-l',
    });

    for (const [name, isLeading] of [
      ['Download the report', true],
      ['See the work', false],
    ] satisfies [string, boolean][]) {
      await step(name, async () => {
        const anchor = canvas.getByRole('link', { name });
        const [first, second] = [...anchor.children];
        const slot = isLeading ? first : second;
        const label = isLeading ? second : first;
        const icon = slot?.firstElementChild;
        const glyph = icon?.querySelector('svg');
        if (!slot || !label || !icon || !glyph) {
          throw new Error(`Expected the ${name} icon and label to render.`);
        }
        const iconBox = icon.getBoundingClientRect();
        const labelBox = label.getBoundingClientRect();

        await expect(anchor).toHaveAccessibleName(name);
        await expect(anchor.children).toHaveLength(2);
        await expect(slot).toHaveAttribute('aria-hidden', 'true');
        await expect(readStyle({ cssProperty: 'display', element: slot })).toBe(
          'contents',
        );
        await expect(icon).toHaveAttribute('aria-hidden', 'true');
        await expect(readStyle({ cssProperty: 'stroke', element: glyph })).toBe(
          readStyle({ cssProperty: 'color', element: anchor }),
        );
        await expect(iconBox.width).toBeCloseTo(iconSize, 1);
        await expect(
          isLeading
            ? labelBox.left - iconBox.right
            : iconBox.left - labelBox.right,
        ).toBeCloseTo(gap, 1);
      });
    }
  },
});

/**
 * On the default form the Icon follows the anchor's size: Icon `s` at size `s`,
 * and Icon `l` at sizes `m` and `l`.
 */
export const IconSizes = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        gap: 'var(--dy-space-s)',
      }}
    >
      {ANCHOR_SIZES.map((size) => (
        <Anchor
          key={size}
          href={href}
          iconTrailing={ArrowRightIcon}
          onClick={onClick}
          size={size}
        >
          {size}
        </Anchor>
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const expectedTokens = {
      l: '--dy-size-icon-l',
      m: '--dy-size-icon-l',
      s: '--dy-size-icon-s',
    } satisfies Record<(typeof ANCHOR_SIZES)[number], string>;

    for (const size of ANCHOR_SIZES) {
      const icon = canvas
        .getByRole('link', { name: size })
        .querySelector('[aria-hidden="true"] > span');
      if (!icon) {
        throw new Error(`Expected the ${size} icon to render.`);
      }

      await expect(icon.getBoundingClientRect().width).toBeCloseTo(
        measureToken({ container: canvasElement, token: expectedTokens[size] }),
        1,
      );
    }
  },
});

/**
 * A long label wraps beside its icon instead of dropping below it, and the icon
 * stays vertically centered on the wrapped label.
 */
export const IconBesideWrappedLabel = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <div style={{ inlineSize: '12rem' }}>
      <Anchor href={href} iconLeading={DownloadIcon} onClick={onClick}>
        Download the annual report for this year
      </Anchor>
    </div>
  ),
  play: async ({ canvas }) => {
    const anchor = canvas.getByRole('link');
    const [slot, label] = [...anchor.children];
    const icon = slot?.firstElementChild;
    if (!label || !icon) {
      throw new Error('Expected the icon and label to render.');
    }
    const iconBox = icon.getBoundingClientRect();
    const labelBox = label.getBoundingClientRect();

    await expect(labelBox.height).toBeGreaterThan(iconBox.height * 1.5);
    await expect(iconBox.right).toBeLessThanOrEqual(labelBox.left);
    await expect(iconBox.top + iconBox.height / 2).toBeCloseTo(
      labelBox.top + labelBox.height / 2,
      0,
    );
  },
});

/**
 * Inline links with a leading and a trailing icon, in larger text. Each Icon is
 * as tall and wide as the surrounding font size, `--dy-space-2xs` from the
 * label, and takes the link's color. Its slot is an inline, `aria-hidden` span,
 * so the name is the label alone, plus any new-tab text.
 */
export const InlineIcons = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <p
      data-testid="prose"
      style={{ fontSize: 'var(--dy-font-size-display-s)' }}
    >
      Get{' '}
      <Anchor
        href={href}
        iconLeading={DownloadIcon}
        onClick={onClick}
        variant="inline"
      >
        the report
      </Anchor>{' '}
      or read{' '}
      <Anchor
        href={href}
        iconTrailing={ExternalLinkIcon}
        onClick={onClick}
        target="_blank"
        variant="inline"
      >
        the case study
      </Anchor>
      .
    </p>
  ),
  play: async ({ canvas, canvasElement, step }) => {
    const fontSize = Number.parseFloat(
      readStyle({
        cssProperty: 'font-size',
        element: canvas.getByTestId('prose'),
      }),
    );
    const gap = measureToken({
      container: canvasElement,
      token: '--dy-space-2xs',
    });

    for (const [name, isLeading] of [
      ['the report', true],
      ['the case study (opens in new tab)', false],
    ] satisfies [string, boolean][]) {
      await step(name, async () => {
        const anchor = canvas.getByRole('link', { name });
        const [first, second] = [...anchor.children];
        const slot = isLeading ? first : second;
        const label = isLeading ? second : first;
        const icon = slot?.firstElementChild;
        const glyph = icon?.querySelector('svg');
        const labelBoxes = label ? [...label.getClientRects()] : [];
        const labelBox = isLeading ? labelBoxes[0] : labelBoxes.at(-1);
        if (!slot || !icon || !glyph || !labelBox) {
          throw new Error(`Expected the ${name} icon and label to render.`);
        }
        const iconBox = icon.getBoundingClientRect();

        await expect(anchor).toHaveAccessibleName(name);
        await expect(slot).toHaveAttribute('aria-hidden', 'true');
        await expect(readStyle({ cssProperty: 'display', element: slot })).toBe(
          'inline',
        );
        await expect(icon).toHaveAttribute('aria-hidden', 'true');
        await expect(iconBox.width).toBeCloseTo(fontSize, 1);
        await expect(iconBox.height).toBeCloseTo(fontSize, 1);
        await expect(readStyle({ cssProperty: 'stroke', element: glyph })).toBe(
          readStyle({ cssProperty: 'color', element: anchor }),
        );
        await expect(
          isLeading
            ? labelBox.left - iconBox.right
            : iconBox.left - labelBox.right,
        ).toBeCloseTo(gap, 0);
      });
    }
  },
});

/**
 * In a container as narrow as its longest word, where the text breaks at every
 * chance it gets, an inline icon still never wraps onto a line by itself: a
 * trailing icon stays on its last word's line, and a leading icon on its first.
 */
export const InlineIconStaysWithWord = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <div style={{ inlineSize: 'min-content' }}>
      <p>
        <Anchor
          href={href}
          iconTrailing={ExternalLinkIcon}
          onClick={onClick}
          variant="inline"
        >
          Read the case study
        </Anchor>
      </p>
      <p>
        <Anchor
          href={href}
          iconLeading={DownloadIcon}
          onClick={onClick}
          variant="inline"
        >
          Download the report
        </Anchor>
      </p>
    </div>
  ),
  play: async ({ canvas, step }) => {
    for (const [name, isLeading] of [
      ['Read the case study', false],
      ['Download the report', true],
    ] satisfies [string, boolean][]) {
      await step(name, async () => {
        const anchor = canvas.getByRole('link', { name });
        const [first, second] = [...anchor.children];
        const slot = isLeading ? first : second;
        const label = isLeading ? second : first;
        const icon = slot?.firstElementChild;
        const labelBoxes = label ? [...label.getClientRects()] : [];
        const wordBox = isLeading ? labelBoxes[0] : labelBoxes.at(-1);
        if (!icon || !wordBox) {
          throw new Error(`Expected the ${name} icon and label to render.`);
        }
        const iconBox = icon.getBoundingClientRect();
        const iconMiddle = iconBox.top + iconBox.height / 2;

        await expect(labelBoxes.length).toBeGreaterThan(1);
        await expect(iconMiddle).toBeGreaterThanOrEqual(wordBox.top);
        await expect(iconMiddle).toBeLessThanOrEqual(wordBox.bottom);
      });
    }
  },
});

/**
 * The inline form inside a sentence. It renders inline with no fill, border,
 * radius, minimum height or inline padding, and it stays underlined. It wraps
 * across lines with the sentence.
 */
export const Inline = meta.story({
  render: ({ href, onClick }) => (
    <p style={{ inlineSize: '12rem' }}>
      A sentence with{' '}
      <Anchor href={href} onClick={onClick} variant="inline">
        a link that is long enough to wrap across more than one line
      </Anchor>{' '}
      inside it.
    </p>
  ),
  play: async ({ canvas }) => {
    const anchor = canvas.getByRole('link');
    const readAnchorStyle = (cssProperty: string) =>
      readStyle({ cssProperty, element: anchor });

    await expect(readAnchorStyle('display')).toBe('inline');
    await expect(readAnchorStyle('text-decoration-line')).toBe('underline');
    await expect(readAnchorStyle('background-color')).toBe('rgba(0, 0, 0, 0)');
    await expect(readAnchorStyle('border-block-start-style')).toBe('none');
    await expect(readAnchorStyle('border-start-start-radius')).toBe('0px');
    await expect(readAnchorStyle('min-block-size')).toBe('0px');
    await expect(readAnchorStyle('padding-inline-start')).toBe('0px');
    await expect(readAnchorStyle('padding-inline-end')).toBe('0px');
    await expect(readAnchorStyle('position')).toBe('relative');
    await expect(anchor.getClientRects().length).toBeGreaterThan(1);
  },
});

/**
 * The inline form sets no typography, so each intent inherits every font property
 * from the surrounding text.
 */
export const InlineInheritsTypography = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <p
      data-testid="prose"
      style={{
        fontFamily: 'monospace',
        fontSize: '1.125rem',
        fontStyle: 'italic',
        fontWeight: 300,
        letterSpacing: '0.1em',
        lineHeight: 2,
      }}
    >
      {ANCHOR_INTENTS.map((intent) => (
        <Anchor
          key={intent}
          href={href}
          intent={intent}
          onClick={onClick}
          variant="inline"
        >
          {intent}{' '}
        </Anchor>
      ))}
    </p>
  ),
  play: async ({ canvas }) => {
    const prose = canvas.getByTestId('prose');
    const properties = [
      'font-family',
      'font-size',
      'font-style',
      'font-weight',
      'letter-spacing',
      'line-height',
    ];

    for (const intent of ANCHOR_INTENTS) {
      const anchor = canvas.getByRole('link', { name: intent });
      for (const cssProperty of properties) {
        await expect(readStyle({ cssProperty, element: anchor })).toBe(
          readStyle({ cssProperty, element: prose }),
        );
      }
    }
  },
});

/**
 * Invisible block padding gives each line of the inline form a 24px hit height,
 * and a paragraph with the link is exactly as tall as one without it.
 */
export const InlineTarget = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <>
      <p data-testid="without">A sentence with a word inside it.</p>
      <p data-testid="with">
        A sentence with{' '}
        <Anchor href={href} onClick={onClick} variant="inline">
          a
        </Anchor>{' '}
        word inside it.
      </p>
    </>
  ),
  play: async ({ canvas }) => {
    const anchor = canvas.getByRole('link');

    await expect(
      Number.parseFloat(
        readStyle({ cssProperty: 'padding-block-start', element: anchor }),
      ),
    ).toBeGreaterThan(0);
    await expect(anchor.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      24,
    );
    await expect(canvas.getByTestId('with').offsetHeight).toBe(
      canvas.getByTestId('without').offsetHeight,
    );
  },
});

/**
 * A flex or grid parent turns the inline form into a block, where its target
 * padding would take up space. A negative margin takes it back, so focus, which
 * removes the padding, moves nothing around the link.
 */
export const InlineInFlexContainer = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <div data-testid="container" style={{ display: 'flex' }}>
      <Anchor href={href} onClick={onClick} variant="inline">
        Anchor
      </Anchor>
    </div>
  ),
  play: async ({ canvas }) => {
    const anchor = canvas.getByRole('link');
    const container = canvas.getByTestId('container');
    const heightAtRest = container.offsetHeight;

    await expect(
      Number.parseFloat(
        readStyle({ cssProperty: 'padding-block-start', element: anchor }),
      ),
    ).toBeGreaterThan(0);

    await userEvent.tab();
    await expect(anchor).toHaveFocus();
    await expect(
      readStyle({ cssProperty: 'padding-block-start', element: anchor }),
    ).toBe('0px');
    await expect(container.offsetHeight).toBe(heightAtRest);
  },
});

/**
 * Tab reaches the link and Enter activates it through the native element. Space
 * does not, as on every native link.
 */
export const Keyboard = meta.story({
  tags: ['test-only'],
  play: async ({ args, canvas, step }) => {
    const anchor = canvas.getByRole('link', { name: 'Anchor' });
    const onClick = args.onClick;

    await step('Tab reaches the link', async () => {
      await userEvent.tab();
      await expect(anchor).toHaveFocus();
    });

    await step('Space does not activate it', async () => {
      await userEvent.keyboard(' ');
      await expect(onClick).not.toHaveBeenCalled();
    });

    await step('Enter activates it', async () => {
      await userEvent.keyboard('{Enter}');
      await expect(onClick).toHaveBeenCalledTimes(1);
    });

    await step('A pointer activates it', async () => {
      await userEvent.click(anchor);
      await expect(onClick).toHaveBeenCalledTimes(2);
    });
  },
});

/**
 * A link that opens a new tab says so in its accessible name, in visually hidden
 * text that takes no space.
 */
export const OpensInNewTab = meta.story({
  args: { children: 'Read the case study', target: '_blank' },
  play: async ({ canvas }) => {
    const anchor = canvas.getByRole('link', {
      name: 'Read the case study (opens in new tab)',
    });
    const hiddenText = canvas.getByText('(opens in new tab)');
    const readHiddenStyle = (cssProperty: string) =>
      readStyle({ cssProperty, element: hiddenText });

    await expect(anchor).toHaveAccessibleName(
      'Read the case study (opens in new tab)',
    );
    await expect(readHiddenStyle('position')).toBe('absolute');
    await expect(readHiddenStyle('overflow-x')).toBe('hidden');
    await expect(readHiddenStyle('white-space')).toBe('nowrap');
    await expect(readHiddenStyle('clip-path')).not.toBe('none');
    await expect(hiddenText.offsetWidth).toBeLessThanOrEqual(1);
  },
});

/**
 * On an inline link the appended text adds nothing visible, so punctuation right
 * after the link sits as close as it does after a plain link, while the name
 * still has its space.
 */
export const InlineAppendedText = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <>
      <p>
        <Anchor href={href} onClick={onClick} variant="inline">
          docs
        </Anchor>
        .
      </p>
      <p>
        <Anchor href={href} onClick={onClick} target="_blank" variant="inline">
          docs
        </Anchor>
        .
      </p>
    </>
  ),
  play: async ({ canvas }) => {
    const plain = canvas.getByRole('link', { name: 'docs' });
    const newTab = canvas.getByRole('link', {
      name: 'docs (opens in new tab)',
    });

    await expect(newTab.getBoundingClientRect().width).toBe(
      plain.getBoundingClientRect().width,
    );
  },
});

/**
 * A download says so in its accessible name, and that text wins when the link
 * also opens a new tab.
 */
export const Downloads = meta.story({
  render: ({ href, onClick }) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <Anchor download href={href} onClick={onClick}>
        Report
      </Anchor>
      <Anchor download href={href} onClick={onClick} target="_blank">
        Résumé
      </Anchor>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'Report (downloads file)' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('link', { name: 'Résumé (downloads file)' }),
    ).toBeVisible();
  },
});

/**
 * A consumer label replaces the appended text, so nothing is appended. A correct
 * label includes the visible text and the new-tab or download cue, which types
 * can't enforce.
 */
export const ConsumerLabel = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <Anchor
        aria-label="Report, in a new window"
        href={href}
        onClick={onClick}
        target="_blank"
      >
        Report
      </Anchor>
      <span id="custom-name">Résumé, in a new window</span>
      <Anchor
        aria-labelledby="custom-name"
        href={href}
        onClick={onClick}
        target="_blank"
      >
        Résumé
      </Anchor>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'Report, in a new window' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('link', { name: 'Résumé, in a new window' }),
    ).toBeVisible();
    await expect(canvas.queryByText('(opens in new tab)')).toBeNull();
  },
});

/**
 * Other native attributes reach the `<a>`.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  args: { id: 'native', rel: 'author' },
  play: async ({ canvas }) => {
    const anchor = canvas.getByRole('link', { name: 'Anchor' });

    await expect(anchor).toHaveAttribute('id', 'native');
    await expect(anchor).toHaveAttribute('rel', 'author');
  },
});

/**
 * Stands in for a router's link: a module-level component that spreads every
 * prop it's given on an `<a>`, with a marker that shows it rendered the root.
 */
function StandInLink({ children, ...htmlAttributes }: AnchorAsProps) {
  return (
    <a data-stand-in="true" {...htmlAttributes}>
      {children}
    </a>
  );
}

/**
 * With `as` set to a component, that component is the root, with no wrapper.
 * It gets the same classes, `href`, attributes and children as the anchor's
 * own `<a>`, so the name keeps its new-tab text, the ref reaches it, and Enter
 * activates it.
 */
export const AsComponent = meta.story({
  render: function AsComponent({ href, onClick }) {
    const anchorRef = (element: HTMLAnchorElement | null) => {
      element?.setAttribute('data-ref-attached', 'true');
    };
    return (
      <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
        <Anchor
          href={href}
          iconTrailing={ArrowRightIcon}
          onClick={onClick}
          target="_blank"
          variant="outlined"
        >
          Native
        </Anchor>
        <Anchor
          ref={anchorRef}
          as={StandInLink}
          href={href}
          iconTrailing={ArrowRightIcon}
          onClick={onClick}
          target="_blank"
          variant="outlined"
        >
          Rendered
        </Anchor>
      </div>
    );
  },
  play: async ({ args, canvas, canvasElement }) => {
    const native = canvas.getByRole('link', {
      name: 'Native (opens in new tab)',
    });
    const rendered = canvas.getByRole('link', {
      name: 'Rendered (opens in new tab)',
    });

    await expect(rendered).toHaveAttribute('data-stand-in', 'true');
    await expect(rendered.tagName).toBe('A');
    await expect(rendered).not.toHaveAttribute('as');
    await expect(rendered.parentElement).toBe(native.parentElement);
    await expect(rendered).toHaveAttribute('href', DESTINATION);
    await expect(rendered).toHaveAttribute('target', '_blank');
    await expect(rendered).toHaveAttribute('data-ref-attached', 'true');
    await expect(rendered.className).not.toBe('');
    await expect(rendered.className).toBe(native.className);
    await expect(rendered.children).toHaveLength(native.children.length);
    await expect(
      Array.from(rendered.children, (child) => child.className),
    ).toEqual(Array.from(native.children, (child) => child.className));
    await expect(
      canvasElement.querySelectorAll('[data-stand-in]'),
    ).toHaveLength(1);

    await userEvent.tab();
    await userEvent.tab();
    await expect(rendered).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

/**
 * A ref given to the anchor reaches the rendered `<a>`.
 */
export const ForwardedRef = meta.story({
  tags: ['test-only'],
  render: ({ children, href, onClick }) => {
    const anchorRef = (element: HTMLAnchorElement | null) => {
      element?.setAttribute('data-ref-attached', 'true');
    };
    return (
      <Anchor ref={anchorRef} href={href} onClick={onClick}>
        {children}
      </Anchor>
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link')).toHaveAttribute(
      'data-ref-attached',
      'true',
    );
  },
});

/**
 * Keyboard focus adds the outline on both forms, offset from the edge, and changes
 * no color. It never uses `box-shadow`.
 */
export const FocusRing = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-l)' }}>
      <Anchor href={href} onClick={onClick}>
        Default
      </Anchor>
      <p>
        <Anchor href={href} onClick={onClick} variant="inline">
          Inline
        </Anchor>
      </p>
    </div>
  ),
  play: async ({ canvas, step }) => {
    for (const name of ['Default', 'Inline']) {
      await step(`${name} shows the ring`, async () => {
        const anchor = canvas.getByRole('link', { name });
        const readAnchorStyle = (cssProperty: string) =>
          readStyle({ cssProperty, element: anchor });
        const colorsAtRest = [
          readAnchorStyle('background-color'),
          readAnchorStyle('color'),
        ];
        await expect(readAnchorStyle('outline-style')).toBe('none');

        await userEvent.tab();
        await expect(anchor).toHaveFocus();

        await expect(readAnchorStyle('outline-style')).toBe('solid');
        await expect(readAnchorStyle('outline-width')).not.toBe('0px');
        await expect(readAnchorStyle('outline-offset')).not.toBe('0px');
        await expect(readAnchorStyle('box-shadow')).toBe('none');
        await expect([
          readAnchorStyle('background-color'),
          readAnchorStyle('color'),
        ]).toEqual(colorsAtRest);
      });
    }
  },
});

/**
 * Keyboard focus drops the inline form's block padding, so the ring is a true
 * offset from the text on every side, and the prose doesn't move.
 */
export const InlineFocusPadding = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <p data-testid="prose">
      A sentence with{' '}
      <Anchor href={href} onClick={onClick} variant="inline">
        a link
      </Anchor>{' '}
      inside it.
    </p>
  ),
  play: async ({ canvas }) => {
    const anchor = canvas.getByRole('link');
    const prose = canvas.getByTestId('prose');
    const heightAtRest = prose.offsetHeight;
    const readPadding = () =>
      readStyle({ cssProperty: 'padding-block-start', element: anchor });

    await expect(readPadding()).not.toBe('0px');
    await userEvent.tab();
    await expect(anchor).toHaveFocus();
    await expect(readPadding()).toBe('0px');
    await expect(prose.offsetHeight).toBe(heightAtRest);
  },
});

/**
 * Active overrides hover for color, and for the inline underline's thickness,
 * which thickens on hover and active. Focus doesn't change thickness, so a link
 * that is focused and hovered uses the hover thickness.
 */
export const StatePrecedence = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <Anchor data-precedence="default" href={href} onClick={onClick}>
        Default
      </Anchor>
      <p>
        <Anchor
          data-precedence="inline"
          href={href}
          intent="strong"
          onClick={onClick}
          variant="inline"
        >
          Inline
        </Anchor>
      </p>
    </div>
  ),
  play: async ({ canvas, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const readColors = (element: Element) => [
      readStyle({ cssProperty: 'background-color', element }),
      readStyle({ cssProperty: 'color', element }),
    ];
    const defaultAnchor = canvas.getByRole('link', { name: 'Default' });
    const inlineAnchor = canvas.getByRole('link', { name: 'Inline' });
    const DEFAULT_SELECTOR = '[data-precedence="default"]';
    const INLINE_SELECTOR = '[data-precedence="inline"]';
    const readThickness = () =>
      readStyle({
        cssProperty: 'text-decoration-thickness',
        element: inlineAnchor,
      });

    await commands.emulateMedia({ reducedMotion: 'reduce' });
    try {
      await step('Active overrides hover on colors', async () => {
        const colorsAtRest = readColors(defaultAnchor);
        await commands.forcePseudoState(DEFAULT_SELECTOR, ['hover']);
        const colorsOnHover = readColors(defaultAnchor);
        await commands.forcePseudoState(DEFAULT_SELECTOR, ['active']);
        const colorsOnActive = readColors(defaultAnchor);
        await commands.forcePseudoState(DEFAULT_SELECTOR, ['hover', 'active']);

        await expect(colorsOnHover).not.toEqual(colorsAtRest);
        await expect(colorsOnActive).not.toEqual(colorsOnHover);
        await expect(readColors(defaultAnchor)).toEqual(colorsOnActive);
        await commands.forcePseudoState(DEFAULT_SELECTOR, []);
      });

      await step('The inline underline thickens', async () => {
        await expect(readThickness()).toBe('1px');
        await commands.forcePseudoState(INLINE_SELECTOR, ['focus-visible']);
        await expect(readThickness()).toBe('1px');
        await commands.forcePseudoState(INLINE_SELECTOR, ['hover']);
        await expect(readThickness()).toBe('2px');
        await commands.forcePseudoState(INLINE_SELECTOR, [
          'focus-visible',
          'hover',
        ]);
        await expect(readThickness()).toBe('2px');
        await commands.forcePseudoState(INLINE_SELECTOR, ['active']);
        await expect(readThickness()).toBe('2px');
      });
    } finally {
      await commands.forcePseudoState(DEFAULT_SELECTOR, []);
      await commands.forcePseudoState(INLINE_SELECTOR, []);
      await commands.emulateMedia({ reducedMotion: null });
    }
  },
});

/**
 * In forced-colors mode both forms rely on the browser's link colors. The default
 * form keeps its border and outline, and the inline form keeps its underline.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  render: ({ href, onClick }) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      {ANCHOR_DEFAULT_VARIANTS.map((variant) => (
        <Anchor key={variant} href={href} onClick={onClick} variant={variant}>
          {variant}
        </Anchor>
      ))}
      <p>
        <Anchor href={href} onClick={onClick} variant="inline">
          Inline
        </Anchor>
      </p>
    </div>
  ),
  play: async ({ canvas, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }

    await commands.emulateMedia({
      forcedColors: 'active',
      reducedMotion: 'reduce',
    });
    try {
      for (const name of ANCHOR_DEFAULT_VARIANTS) {
        await step(`${name} keeps its boundary and outline`, async () => {
          const element = canvas.getByRole('link', { name });
          const readAnchorStyle = (cssProperty: string) =>
            readStyle({ cssProperty, element });

          await expect(readAnchorStyle('border-block-start-style')).toBe(
            'solid',
          );
          await expect(readAnchorStyle('border-block-start-width')).not.toBe(
            '0px',
          );
          await userEvent.tab();
          await expect(element).toHaveFocus();
          await expect(readAnchorStyle('outline-style')).toBe('solid');
        });
      }

      await step('Inline keeps its underline and outline', async () => {
        const element = canvas.getByRole('link', { name: 'Inline' });

        await expect(
          readStyle({ cssProperty: 'text-decoration-line', element }),
        ).toBe('underline');
        await userEvent.tab();
        await expect(element).toHaveFocus();
        await expect(readStyle({ cssProperty: 'outline-style', element })).toBe(
          'solid',
        );
      });
    } finally {
      await commands.emulateMedia({ forcedColors: null, reducedMotion: null });
    }
  },
});

/**
 * State colors transition only for people who haven't asked for reduced motion,
 * and underline thickness never animates.
 */
export const ReducedMotion = meta.story({
  tags: ['test-only'],
  play: async ({ canvas, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const anchor = canvas.getByRole('link', { name: 'Anchor' });
    const readAnchorStyle = (cssProperty: string) =>
      readStyle({ cssProperty, element: anchor });

    try {
      await step('Colors transition with no preference', async () => {
        await commands.emulateMedia({ reducedMotion: 'no-preference' });
        await expect(readAnchorStyle('transition-property')).toBe(
          'background-color, border-color, color',
        );
        await expect(readAnchorStyle('transition-duration')).not.toBe('0s');
      });

      await step('Nothing transitions with reduced motion', async () => {
        await commands.emulateMedia({ reducedMotion: 'reduce' });
        await expect(readAnchorStyle('transition-duration')).toBe('0s');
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
  render: ({ href, onClick }) => (
    <div
      style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--dy-space-s)' }}
    >
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        const intent = getConformanceAxis({
          axes,
          name: 'intent',
          options: ANCHOR_INTENTS,
        });
        return axes.variant === 'inline' ? (
          <Anchor
            key={key}
            data-conformance={key}
            href={href}
            intent={intent}
            onClick={onClick}
            variant="inline"
          >
            {key}
          </Anchor>
        ) : (
          <Anchor
            key={key}
            data-conformance={key}
            href={href}
            intent={intent}
            onClick={onClick}
            size={getConformanceAxis({
              axes,
              name: 'size',
              options: ANCHOR_SIZES,
            })}
            variant={getConformanceAxis({
              axes,
              name: 'variant',
              options: ANCHOR_DEFAULT_VARIANTS,
            })}
          >
            {key}
          </Anchor>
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
