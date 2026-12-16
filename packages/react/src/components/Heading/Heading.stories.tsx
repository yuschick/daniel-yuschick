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
  readStyle,
} from '@package-internal/utils/storybook';
import facts from '@package-specs/heading/heading.facts.json';
import { expect, userEvent } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Heading } from './Heading';
import { HEADING_ELEMENTS, HEADING_SIZES } from './Heading.types';
import type { HeadingProps } from './Heading.types';

const HEADING_INTENTS = [
  'strong',
  'neutral',
] as const satisfies readonly NonNullable<HeadingProps['intent']>[];

// The sizes Figma uppercases (D8, D15).
const UPPERCASE_SIZES = [
  '2xs',
  'm',
  'l',
  'xl',
] as const satisfies readonly NonNullable<HeadingProps['size']>[];

// Each size's letter spacing, named in full so its token is checked (D7, D15).
const LETTER_SPACINGS = {
  '2xs': 'calc(var(--dy-font-letter-spacing-loose) * 1em)',
  l: 'calc(var(--dy-font-letter-spacing-tight) * 1em)',
  m: 'calc(var(--dy-font-letter-spacing-tight) * 1em)',
  s: 'calc(var(--dy-font-letter-spacing-none) * 1em)',
  xl: 'calc(var(--dy-font-letter-spacing-tight) * 1em)',
  xs: 'calc(var(--dy-font-letter-spacing-none) * 1em)',
} satisfies Record<NonNullable<HeadingProps['size']>, string>;

// Each surface named in full so its token is checked.
const SURFACES = {
  overlay: 'var(--dy-color-surface-overlay)',
  page: 'var(--dy-color-surface-page)',
  raised: 'var(--dy-color-surface-raised)',
  sunken: 'var(--dy-color-surface-sunken)',
};

// The surfaces each intent has a contrast pair on (D10).
const INTENT_SURFACES = {
  neutral: ['page', 'raised'],
  strong: ['page', 'raised', 'sunken', 'overlay'],
} satisfies Record<
  NonNullable<HeadingProps['intent']>,
  (keyof typeof SURFACES)[]
>;

// Each size's font size token, named in full so it's checked.
const DISPLAY_FONT_SIZES = {
  '2xs': 'var(--dy-font-size-body-l)',
  l: 'var(--dy-font-size-display-l)',
  m: 'var(--dy-font-size-display-m)',
  s: 'var(--dy-font-size-display-s)',
  xl: 'var(--dy-font-size-display-xl)',
  xs: 'var(--dy-font-size-display-xs)',
} satisfies Record<NonNullable<HeadingProps['size']>, string>;

const TEXT = 'How I can help';
const LONG_TEXT =
  'Design systems that teams trust, built for every reader and every screen';

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: facts.payload,
  layers: {
    root: {
      fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
      // alignCounter, alignPrimary, itemSpacing, layoutMode and padding*: Figma's
      // zero-padding vertical auto layout is the block box itself, checked by the
      // Layout story (Anatomy, D5).
      // width: Figma's 360px and 720px are specimen frames, never CSS (D5).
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
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: 'root',
    },
    'root/0:Label': {
      fields: CONFORMANCE_TEXT_FIELDS,
      // letterSpacing: Figma holds an unbound value, and the token comes from D7,
      // checked by the Typography story.
      // lineHeight: Figma holds an unbound value, and the token comes from D6,
      // checked by the Typography story.
      // textCase: becomes text-transform, checked by the Typography story (D8).
      // textStyle: no CSS equivalent; its bound tokens are checked here (D9).
      ignored: ['letterSpacing', 'lineHeight', 'textCase', 'textStyle'],
      // The Label collapses into the heading element itself (Anatomy, D1).
      part: 'root',
    },
  },
});

const meta = preview.meta({
  title: 'Components/Heading',
  component: Heading,
  args: {
    as: 'h2',
    children: TEXT,
  },
  argTypes: {
    as: createArgType({
      description:
        'The heading element, chosen from the document outline and never from the size. Keep one `h1` per page, and never skip a level.',
      options: HEADING_ELEMENTS,
      type: 'HeadingElement',
    }),
    children: createArgType({
      control: 'text',
      description:
        'The heading text, written in its natural case. Sizes `2xs`, `m`, `l` and `xl` uppercase it with CSS.',
      type: 'string',
    }),
    intent: createArgType({
      defaultValue: 'strong',
      description:
        "The heading's color: `strong` for the most contrast, or `neutral` for the default text color. `neutral` isn't for sunken or overlay surfaces.",
      options: HEADING_INTENTS,
      type: 'Intent',
    }),
    ref: createArgType({
      description: 'A ref to the rendered `<h1>`–`<h6>`.',
      type: 'React.Ref<HTMLHeadingElement>',
    }),
    size: createArgType({
      defaultValue: 'm',
      description:
        "The heading's step on the display type scale. `2xs` is a small uppercase title for services and topics. `l` and `xl` are statement sizes: step them down in narrow containers.",
      options: HEADING_SIZES,
      type: 'HeadingSize',
    }),
    ...createAdditionalTableGroups({
      htmlAttributes:
        "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLHeadingElement>, 'aria-level' | 'children' | 'dangerouslySetInnerHTML' | 'role'>",
    }),
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `The system's one heading component, for every section, card, feature and hero title. It renders a native \`<h1>\`–\`<h6>\` chosen by the required \`as\` prop, and is styled by \`size\` from the display type scale. The level and the size are independent: pick the level from the document outline and the size from the design. It's static and non-interactive.

Keep one \`h1\` per page, and never skip a level. As a guide: the hero name is an \`h1\` at \`xl\`, section titles are \`h2\` at \`m\`, card, feature and list titles are \`h3\` at \`xs\` or \`s\`, and service and topic titles are \`h3\` at \`2xs\`, a small uppercase title. \`l\` and \`xl\` are statement sizes, to be stepped down in narrow containers.

Every size is fluid: it scales with the viewport between its compact and wide values. A long word breaks only when it would overflow its container. In a grid, give the track holding a heading \`minmax(0, 1fr)\`, not \`auto\` or \`1fr\`, so long words can wrap instead of widening the track.

Heading has no fill, so it takes its contrast from the surface it sits on. Place \`strong\` on the page, raised, sunken or overlay surface, and \`neutral\` only on the page or raised surface.

\`\`\`tsx
import { Heading } from '@dy/react';

<Heading as="h2">How I can help</Heading>;
\`\`\``,
      },
    },
  },
});

/**
 * The Heading in its bare minimum use and default state: an `h2` at size `m`
 * with the `strong` intent. It renders one native `<h2>` holding its text, with
 * no wrapper, `role`, `aria-level` or `tabindex`.
 */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const root = canvas.getByRole('heading', { level: 2, name: TEXT });

    await expect(root.tagName).toBe('H2');
    await expect(root.children).toHaveLength(0);
    await expect(root.textContent).toBe(TEXT);
    await expect(root).not.toHaveAttribute('role');
    await expect(root).not.toHaveAttribute('aria-level');
    await expect(root).not.toHaveAttribute('tabindex');
  },
});

/**
 * Every element `as` allows, `h1` through `h6`. Each is exposed with the
 * `heading` role, the level of its element and its text as its name.
 */
export const Elements = meta.story({
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {HEADING_ELEMENTS.map((element) => (
        <Heading key={element} {...args} as={element}>
          {`Heading ${element}`}
        </Heading>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const [index, element] of HEADING_ELEMENTS.entries()) {
      const root = canvas.getByRole('heading', {
        level: index + 1,
        name: `Heading ${element}`,
      });

      await expect(root.tagName).toBe(element.toUpperCase());
      await expect(root).not.toHaveAttribute('role');
      await expect(root).not.toHaveAttribute('aria-level');
    }
  },
});

/**
 * Every size on the scale, from `2xs` to `xl`, each larger than the one before it. The
 * level stays the `h2` given to `as` at every size.
 */
export const Sizes = meta.story({
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {HEADING_SIZES.map((size) => (
        <Heading key={size} {...args} data-testid={size} size={size} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const readFontSize = (size: string) =>
      Number.parseFloat(
        readStyle({
          cssProperty: 'font-size',
          element: canvas.getByTestId(size),
        }),
      );

    for (const [index, size] of HEADING_SIZES.entries()) {
      await expect(canvas.getByTestId(size).tagName).toBe('H2');
      const previous = HEADING_SIZES[index - 1];
      if (previous) {
        await expect(readFontSize(size)).toBeGreaterThan(
          readFontSize(previous),
        );
      }
    }
  },
});

/**
 * Levels and sizes are independent: an `h2` at `xs` and an `h3` at `l` keep
 * their own levels, and the `h3` renders larger than the `h2`.
 */
export const LevelAndSize = meta.story({
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      <Heading {...args} as="h2" data-testid="h2-xs" size="xs">
        A section title at xs
      </Heading>
      <Heading {...args} as="h3" data-testid="h3-l" size="l">
        A subsection title at l
      </Heading>
    </div>
  ),
  play: async ({ canvas }) => {
    const small = canvas.getByRole('heading', {
      level: 2,
      name: 'A section title at xs',
    });
    const large = canvas.getByRole('heading', {
      level: 3,
      name: 'A subsection title at l',
    });

    await expect(small).toBe(canvas.getByTestId('h2-xs'));
    await expect(large).toBe(canvas.getByTestId('h3-l'));
    await expect(
      Number.parseFloat(
        readStyle({ cssProperty: 'font-size', element: large }),
      ),
    ).toBeGreaterThan(
      Number.parseFloat(
        readStyle({ cssProperty: 'font-size', element: small }),
      ),
    );
  },
});

/**
 * The line height, letter spacing and text transform of every size. `2xs`,
 * `m`, `l` and `xl` are uppercased by `text-transform`; `2xs` is spaced by the
 * loose letter spacing and the others by the tight one. `xs` and `s` set no
 * transform and no letter spacing explicitly, so a parent's never reaches
 * them. The text keeps its source case in the DOM.
 */
export const Typography = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gap: 'var(--dy-space-m)',
        letterSpacing: '0.5em',
        textTransform: 'lowercase',
      }}
    >
      {HEADING_SIZES.map((size) => (
        <Heading key={size} {...args} data-testid={size} size={size} />
      ))}
      {HEADING_SIZES.map((size) => (
        <span
          key={`probe-${size}`}
          data-testid={`probe-${size}`}
          style={{
            fontSize: DISPLAY_FONT_SIZES[size],
            letterSpacing: LETTER_SPACINGS[size],
            lineHeight: ['l', 'xl'].includes(size)
              ? 'var(--dy-font-line-height-none)'
              : 'var(--dy-font-line-height-tight)',
          }}
        />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of HEADING_SIZES) {
      const root = canvas.getByTestId(size);
      const probe = canvas.getByTestId(`probe-${size}`);
      const isUppercase = UPPERCASE_SIZES.some(
        (uppercaseSize) => uppercaseSize === size,
      );

      await expect(root.textContent).toBe(TEXT);
      await expect(
        readStyle({ cssProperty: 'text-transform', element: root }),
      ).toBe(isUppercase ? 'uppercase' : 'none');
      await expect(
        readStyle({ cssProperty: 'line-height', element: root }),
      ).toBe(readStyle({ cssProperty: 'line-height', element: probe }));
      await expect(
        readStyle({ cssProperty: 'letter-spacing', element: root }),
      ).toBe(readStyle({ cssProperty: 'letter-spacing', element: probe }));
    }
  },
});

/**
 * Both intents on each surface they have a contrast pair on: `strong` on page,
 * raised, sunken and overlay, and `neutral` on page and raised. Heading has no
 * fill, so axe checks its contrast against each surface.
 */
export const Intents = meta.story({
  render: (args) => (
    <div style={{ display: 'grid' }}>
      {HEADING_INTENTS.flatMap((intent) =>
        INTENT_SURFACES[intent].map((surface) => (
          <div
            key={`${intent}-${surface}`}
            style={{
              backgroundColor: SURFACES[surface],
              padding: 'var(--dy-space-m)',
            }}
          >
            <Heading
              {...args}
              data-testid={`${intent}-${surface}`}
              intent={intent}
            >
              {`${intent} on ${surface}`}
            </Heading>
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const intent of HEADING_INTENTS) {
      for (const surface of INTENT_SURFACES[intent]) {
        const root = canvas.getByTestId(`${intent}-${surface}`);

        await expect(root).toHaveAccessibleName(`${intent} on ${surface}`);
        await expect(
          readStyle({ cssProperty: 'background-color', element: root }),
        ).toBe('rgba(0, 0, 0, 0)');
        await expect(
          readStyle({
            cssProperty: 'background-color',
            element: root.parentElement ?? root,
          }),
        ).not.toBe('rgba(0, 0, 0, 0)');
      }
    }
  },
});

/**
 * The root is a block box with no padding, margin or set width: it fills its
 * container in normal flow, and hugs its text in a flex parent.
 */
export const Layout = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      <div data-testid="flow" style={{ inlineSize: '480px' }}>
        <Heading {...args} data-testid="in-flow" size="xs" />
      </div>
      <div data-testid="flex" style={{ display: 'flex', inlineSize: '480px' }}>
        <Heading {...args} data-testid="in-flex" size="xs" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const inFlow = canvas.getByTestId('in-flow');
    const inFlex = canvas.getByTestId('in-flex');

    await expect(readStyle({ cssProperty: 'display', element: inFlow })).toBe(
      'block',
    );
    for (const cssProperty of ['padding', 'margin']) {
      await expect(readStyle({ cssProperty, element: inFlow })).toBe('0px');
    }
    await expect(inFlow.getBoundingClientRect().width).toBeCloseTo(
      canvas.getByTestId('flow').getBoundingClientRect().width,
      1,
    );
    await expect(inFlex.getBoundingClientRect().width).toBeLessThan(
      canvas.getByTestId('flex').getBoundingClientRect().width,
    );
  },
});

/**
 * Heading isn't focusable. Tab moves from the control before it to the control
 * after it, and the heading carries no `tabindex`.
 */
export const NotFocusable = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-s)' }}>
      <button type="button">Before</button>
      <Heading {...args} />
      <button type="button">After</button>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Before' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
    await expect(canvas.getByRole('heading')).not.toHaveAttribute('tabindex');
  },
});

/**
 * Other native attributes, such as `id`, `title`, `data-*` and
 * `aria-describedby`, merge onto the root, so a heading can be the target of
 * `aria-labelledby` or an in-page link.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  args: {
    'aria-describedby': 'heading-description',
    id: 'services',
    title: TEXT,
  },
  render: (args) => (
    <>
      <Heading {...args} data-testid="heading" />
      <p id="heading-description">Three ways to work together</p>
      <section aria-labelledby="services" data-testid="section" />
    </>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('heading');

    await expect(root).toHaveAttribute('id', 'services');
    await expect(root).toHaveAttribute('title', TEXT);
    await expect(root).toHaveAttribute(
      'aria-describedby',
      'heading-description',
    );
    await expect(canvas.getByTestId('section')).toHaveAccessibleName(TEXT);
  },
});

/**
 * A ref given to the Heading reaches the rendered heading element.
 */
export const ForwardedRef = meta.story({
  tags: ['test-only'],
  render: (args) => {
    const headingRef = (element: HTMLHeadingElement | null) => {
      element?.setAttribute('data-ref-attached', 'true');
    };
    return <Heading {...args} ref={headingRef} />;
  },
  play: async ({ canvas }) => {
    const root = canvas.getByRole('heading', { name: TEXT });

    await expect(root.tagName).toBe('H2');
    await expect(root).toHaveAttribute('data-ref-attached', 'true');
  },
});

/**
 * In forced-colors mode, the heading's color follows the system text color, and
 * Heading sets no system color of its own.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  play: async ({ canvas, canvasElement }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const root = canvas.getByRole('heading', { name: TEXT });
    const probe = document.createElement('div');
    canvasElement.append(probe);

    await commands.emulateMedia({ forcedColors: 'active' });
    try {
      probe.style.color = 'CanvasText';

      await expect(readStyle({ cssProperty: 'color', element: root })).toBe(
        readStyle({ cssProperty: 'color', element: probe }),
      );
    } finally {
      probe.remove();
      await commands.emulateMedia({ forcedColors: null });
    }
  },
});

/**
 * When the root font size doubles, every size grows, and its line height and
 * letter spacing keep their ratio to its font size, because the line heights
 * are unitless and the letter spacing is in `em`. The display tokens are fluid
 * `clamp()` values with `rem` endpoints, so a size grows by less than 2×: their
 * `vi` term doesn't follow the root font size. The token build's 2.5 ratio cap
 * meets WCAG 1.4.4 under full browser zoom (D12).
 */
export const TextResize = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {HEADING_SIZES.map((size) => (
        <Heading key={size} {...args} data-testid={size} size={size} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const measure = (size: string) => {
      const element = canvas.getByTestId(size);
      return {
        fontSize: Number.parseFloat(
          readStyle({ cssProperty: 'font-size', element }),
        ),
        letterSpacing: Number.parseFloat(
          readStyle({ cssProperty: 'letter-spacing', element }),
        ),
        lineHeight: Number.parseFloat(
          readStyle({ cssProperty: 'line-height', element }),
        ),
      };
    };
    const rootStyle = document.documentElement.style;
    const originalFontSize = rootStyle.fontSize;
    const atDefault = HEADING_SIZES.map(measure);
    const defaultFontSize = Number.parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    );

    rootStyle.fontSize = `${String(defaultFontSize * 2)}px`;
    try {
      for (const [index, size] of HEADING_SIZES.entries()) {
        const before = atDefault[index];
        const after = measure(size);
        if (!before) {
          throw new Error(`Expected a measurement for ${size}.`);
        }

        await expect(after.fontSize).toBeGreaterThan(before.fontSize);
        await expect(after.lineHeight / after.fontSize).toBeCloseTo(
          before.lineHeight / before.fontSize,
          2,
        );
        if (before.letterSpacing > 0) {
          await expect(after.letterSpacing / after.fontSize).toBeCloseTo(
            before.letterSpacing / before.fontSize,
            2,
          );
        }
      }
    } finally {
      rootStyle.fontSize = originalFontSize;
    }
  },
});

/**
 * At 320px wide, with the WCAG 1.4.12 text-spacing overrides applied, every
 * size renders a long single word and a multi-line title without overflowing
 * its container. Long words break only when they'd overflow, and multi-line
 * headings wrap into balanced lines.
 */
export const Reflow = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div
      data-testid="container"
      data-text-spacing="true"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--dy-space-m)',
        inlineSize: '320px',
      }}
    >
      {HEADING_SIZES.flatMap((size) => [
        <Heading
          key={`word-${size}`}
          {...args}
          data-testid={`word-${size}`}
          size={size}
        >
          Accessibility
        </Heading>,
        <Heading
          key={`long-${size}`}
          {...args}
          data-testid={`long-${size}`}
          size={size}
        >
          {LONG_TEXT}
        </Heading>,
      ])}
    </div>
  ),
  play: async ({ canvas }) => {
    const container = canvas.getByTestId('container');
    // WCAG 1.4.12's overrides, applied the way a user style sheet would.
    const textSpacing = document.createElement('style');
    textSpacing.textContent = `[data-text-spacing="true"] * {
  letter-spacing: 0.12em !important;
  line-height: 1.5 !important;
  word-spacing: 0.16em !important;
}`;
    document.head.append(textSpacing);

    try {
      for (const size of HEADING_SIZES) {
        for (const kind of ['word', 'long']) {
          const root = canvas.getByTestId(`${kind}-${size}`);

          await expect(
            readStyle({ cssProperty: 'overflow-wrap', element: root }),
          ).toBe('break-word');
          await expect(
            readStyle({ cssProperty: 'text-wrap-style', element: root }),
          ).toBe('balance');
          await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
          await expect(root.getBoundingClientRect().right).toBeLessThanOrEqual(
            container.getBoundingClientRect().right,
          );
        }
        // A block box has one client rect, so wrapping shows in its height.
        const title = canvas.getByTestId(`long-${size}`);
        const lineHeight = Number.parseFloat(
          readStyle({ cssProperty: 'line-height', element: title }),
        );
        await expect(title.getBoundingClientRect().height).toBeGreaterThan(
          lineHeight * 1.5,
        );
      }
    } finally {
      textSpacing.remove();
    }
  },
});

/**
 * Every variant Figma's facts describe, compared with the rendered styles. It
 * proves which tokens render where. Layout and behavior rest on the other
 * stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        return (
          <Heading
            key={key}
            {...args}
            data-conformance={key}
            intent={getConformanceAxis({
              axes,
              name: 'intent',
              options: HEADING_INTENTS,
            })}
            size={getConformanceAxis({
              axes,
              name: 'size',
              options: HEADING_SIZES,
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
