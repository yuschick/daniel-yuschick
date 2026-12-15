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
import facts from '@package-specs/typography/typography.facts.json';
import { SIZES } from '@package-types/common';
import { expect, userEvent } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Typography } from './Typography';
import {
  TYPOGRAPHY_CASINGS,
  TYPOGRAPHY_ELEMENTS,
  TYPOGRAPHY_WEIGHTS,
} from './Typography.types';
import type { TypographyProps } from './Typography.types';

const TYPOGRAPHY_INTENTS = [
  'neutral',
  'subtle',
  'strong',
  'brand',
  'highlight',
] as const satisfies readonly NonNullable<TypographyProps['intent']>[];

// Each surface named in full so its token is checked.
const SURFACES = {
  brand: 'var(--dy-color-surface-brand)',
  overlay: 'var(--dy-color-surface-overlay)',
  page: 'var(--dy-color-surface-page)',
  raised: 'var(--dy-color-surface-raised)',
  sunken: 'var(--dy-color-surface-sunken)',
};

// The surfaces each intent has a contrast pair on (D15).
const ALL_SURFACES: (keyof typeof SURFACES)[] = [
  'page',
  'raised',
  'sunken',
  'overlay',
  'brand',
];
const INTENT_SURFACES = {
  brand: ['page', 'raised', 'sunken'],
  highlight: ['page', 'raised', 'sunken'],
  neutral: ALL_SURFACES,
  strong: ALL_SURFACES,
  subtle: ALL_SURFACES,
} satisfies Record<
  NonNullable<TypographyProps['intent']>,
  (keyof typeof SURFACES)[]
>;

// Each intent's text token, named in full so it's checked (D5).
const INTENT_COLORS = {
  brand: 'var(--dy-color-text-brand)',
  highlight: 'var(--dy-color-text-highlight)',
  neutral: 'var(--dy-color-text-default)',
  strong: 'var(--dy-color-text-strong)',
  subtle: 'var(--dy-color-text-subtle)',
} satisfies Record<NonNullable<TypographyProps['intent']>, string>;

// Each weight's token, named in full so it's checked (D3).
const WEIGHT_TOKENS = {
  default: 'var(--dy-font-weight-regular)',
  light: 'var(--dy-font-weight-light)',
  strong: 'var(--dy-font-weight-semi-bold)',
} satisfies Record<NonNullable<TypographyProps['weight']>, string>;

// Each casing's letter spacing, named in full so it's checked (D4).
const CASING_LETTER_SPACING = {
  default: 'calc(var(--dy-font-letter-spacing-none) * 1em)',
  uppercase: 'calc(var(--dy-font-letter-spacing-loose) * 1em)',
} satisfies Record<NonNullable<TypographyProps['casing']>, string>;

const CASING_TEXT_TRANSFORM = {
  default: 'none',
  uppercase: 'uppercase',
} satisfies Record<NonNullable<TypographyProps['casing']>, string>;

// Each element's implicit role, where it has one with a name testing can query.
const ELEMENT_ROLES = {
  dd: 'definition',
  dt: 'term',
  em: 'emphasis',
  p: 'paragraph',
  strong: 'strong',
  time: 'time',
} as const;

const TEXT = 'The quick brown fox jumps over the lazy dog.';
const LONG_TEXT =
  'Design systems that teams trust, built for every reader and every screen, with documentation people actually read.';
const DATE_TIME = '2026-12-04';

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: facts.payload,
  layers: {
    root: {
      fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
      // alignCounter, alignPrimary, itemSpacing, layoutMode and padding*: Figma's
      // zero-padding vertical auto layout is the element's own box, checked by
      // the Layout story (Anatomy, D8).
      // width: Figma's 360px is a specimen frame, never CSS (D8).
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
      // letterSpacing: Figma holds an unbound value, and the token comes from D4,
      // checked by the Casings story.
      // lineHeight: Figma holds an unbound value, and the token comes from D9,
      // checked by the Sizes story.
      // textCase: becomes text-transform, checked by the Casings story (D4).
      // textStyle: no CSS equivalent; its bound tokens are checked here (D10).
      ignored: ['letterSpacing', 'lineHeight', 'textCase', 'textStyle'],
      // The Label collapses into the rendered element itself (Anatomy, D1).
      part: 'root',
    },
  },
});

const meta = preview.meta({
  title: 'Components/Typography',
  component: Typography,
  args: {
    children: TEXT,
  },
  argTypes: {
    as: createArgType({
      defaultValue: 'p',
      description:
        'The element to render, chosen for its meaning and never for its look. Use `strong` for importance and `em` for stress. `dt` and `dd` belong in a `<dl>`, and `figcaption` in a `<figure>`.',
      options: TYPOGRAPHY_ELEMENTS,
      type: 'TypographyElement',
    }),
    casing: createArgType({
      defaultValue: 'default',
      description:
        '`uppercase` uppercases the text with CSS and spaces it out; write the text in its natural case. For short labels only, never running text.',
      options: TYPOGRAPHY_CASINGS,
      type: 'TypographyCasing',
    }),
    children: createArgType({
      control: 'text',
      description:
        'The content, written in its natural case. It may hold inline elements, such as an inline Anchor, a native `<strong>` or a nested Typography.',
      type: 'React.ReactNode | React.ReactNode[]',
    }),
    dateTime: createArgType({
      description:
        'The machine-readable date or time. Required when `as` is `time`, and not allowed otherwise.',
      type: 'string',
    }),
    intent: createArgType({
      defaultValue: 'neutral',
      description:
        "The text color. `brand` is brand-coloured text that isn't an action, and `highlight` is for highlighted figures and metrics, never a warning. `brand` and `highlight` aren't for overlay or brand surfaces.",
      options: TYPOGRAPHY_INTENTS,
      type: 'Intent',
    }),
    ref: createArgType({
      description: 'A ref to the rendered element.',
      type: 'React.Ref<HTMLElement>',
    }),
    size: createArgType({
      defaultValue: 'm',
      description: 'The step on the body type scale.',
      options: SIZES,
      type: 'Size',
    }),
    weight: createArgType({
      defaultValue: 'default',
      description:
        'The visual weight. It adds no meaning: render `as="strong"` for importance. Light suits `l` and `xl` intros; avoid it at `xs` and `s`.',
      options: TYPOGRAPHY_WEIGHTS,
      type: 'TypographyWeight',
    }),
    ...createAdditionalTableGroups({
      htmlAttributes:
        "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLElement>, 'children' | 'dangerouslySetInnerHTML'>",
    }),
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `The system's one component for body type: running text, intros, metadata and eyebrows. It renders a single native element chosen by \`as\` (default \`<p>\`), styled by \`size\`, \`weight\`, \`casing\` and \`intent\` from the body type scale. It's static and non-interactive. For headings use Heading, and for links use Anchor with \`variant="inline"\`.

An eyebrow or label is \`weight="strong"\` with \`casing="uppercase"\`, in any intent. Light suits \`l\` and \`xl\` intros; avoid it at \`xs\` and \`s\`. Uppercase is for short labels, never running text, and comes only from CSS: write the text in its natural case.

\`weight\` is visual only. For importance or stress, render \`as="strong"\` or \`as="em"\`, and pair \`as="strong"\` with \`weight="strong"\` for visible emphasis. \`dt\` and \`dd\` belong in a \`<dl>\`, and \`figcaption\` in a \`<figure>\`. \`as="time"\` requires \`dateTime\`.

Every Typography sets its own \`size\`, \`weight\`, \`casing\` and \`intent\`, defaulting to \`m\`, \`default\`, \`default\` and \`neutral\`, so a Typography nested in another doesn't inherit from it. For text that keeps the surrounding type, such as stress inside a sentence, use a native inline element like \`<em>\`.

Typography has no fill, so it takes its contrast from the surface it sits on. \`neutral\`, \`subtle\` and \`strong\` work on the page, raised, sunken, overlay and brand surfaces. \`brand\` and \`highlight\` work only on the page, raised and sunken surfaces. Never let an intent's color carry meaning alone: say it in the words too.

\`\`\`tsx
import { Typography } from '@dy/react';

<Typography size="l" weight="light">
  I build design systems that teams <em>trust</em>.
</Typography>;
\`\`\``,
      },
    },
  },
});

/**
 * Typography in its bare minimum use and default state: a `<p>` at size `m`,
 * with the `default` weight and casing and the `neutral` intent. It renders one
 * native paragraph holding its text, with no wrapper, `role` or `tabindex`.
 */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const root = canvas.getByRole('paragraph');

    await expect(root.tagName).toBe('P');
    await expect(root.children).toHaveLength(0);
    await expect(root.textContent).toBe(TEXT);
    await expect(root).not.toHaveAttribute('role');
    await expect(root).not.toHaveAttribute('tabindex');
  },
});

/**
 * Every element `as` allows, each in a valid context: `dt` and `dd` in a
 * `<dl>`, `figcaption` in a `<figure>`, and the inline elements in a paragraph.
 * Each renders its native tag with no added `role`, exposing its implicit role
 * where it has one.
 */
export const Elements = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      <Typography data-testid="p">A paragraph</Typography>
      <dl>
        <Typography as="dt" data-testid="dt">
          A term
        </Typography>
        <Typography as="dd" data-testid="dd">
          A definition
        </Typography>
      </dl>
      <figure>
        <Typography as="figcaption" data-testid="figcaption">
          A caption
        </Typography>
      </figure>
      <p>
        <Typography as="span" data-testid="span">
          A span
        </Typography>{' '}
        <Typography as="strong" data-testid="strong">
          A strong
        </Typography>{' '}
        <Typography as="em" data-testid="em">
          An emphasis
        </Typography>{' '}
        <Typography as="time" data-testid="time" dateTime={DATE_TIME}>
          4 December 2026
        </Typography>
      </p>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const element of TYPOGRAPHY_ELEMENTS) {
      const root = canvas.getByTestId(element);

      await expect(root.tagName).toBe(element.toUpperCase());
      await expect(root).not.toHaveAttribute('role');
    }
    for (const [element, role] of Object.entries(ELEMENT_ROLES)) {
      await expect(canvas.getAllByRole(role)).toContain(
        canvas.getByTestId(element),
      );
    }
  },
});

/**
 * `as="time"` always carries its required `dateTime`, rendered as the
 * element's `datetime` attribute, so the date is machine-readable.
 */
export const DateTime = meta.story({
  args: {
    as: 'time',
    children: '4 December 2026',
    dateTime: DATE_TIME,
  },
  play: async ({ canvas }) => {
    const root = canvas.getByText('4 December 2026');

    await expect(root.tagName).toBe('TIME');
    await expect(root).toHaveAttribute('datetime', DATE_TIME);
  },
});

/**
 * Every size on the body scale, each larger than the one before it, all with
 * the default line height of 1.5.
 */
export const Sizes = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {SIZES.map((size) => (
        <Typography key={size} data-testid={size} size={size}>
          {`Size ${size}: ${TEXT}`}
        </Typography>
      ))}
      <span
        data-testid="probe"
        style={{ lineHeight: 'var(--dy-font-line-height-default)' }}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const probe = canvas.getByTestId('probe');
    const lineHeight = Number.parseFloat(
      readStyle({ cssProperty: 'line-height', element: probe }),
    );
    const probeFontSize = Number.parseFloat(
      readStyle({ cssProperty: 'font-size', element: probe }),
    );

    for (const [index, size] of SIZES.entries()) {
      const root = canvas.getByTestId(size);
      const fontSize = Number.parseFloat(
        readStyle({ cssProperty: 'font-size', element: root }),
      );

      await expect(
        Number.parseFloat(
          readStyle({ cssProperty: 'line-height', element: root }),
        ) / fontSize,
      ).toBeCloseTo(lineHeight / probeFontSize, 2);
      const previous = SIZES[index - 1];
      if (previous) {
        await expect(fontSize).toBeGreaterThan(
          Number.parseFloat(
            readStyle({
              cssProperty: 'font-size',
              element: canvas.getByTestId(previous),
            }),
          ),
        );
      }
    }
  },
});

/**
 * Every weight: `light`, `default` and `strong` render the light, regular and
 * semi-bold weights. The weight adds no semantics: each is still a `<p>`.
 */
export const Weights = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {TYPOGRAPHY_WEIGHTS.map((weight) => (
        <Typography key={weight} data-testid={weight} weight={weight}>
          {`Weight ${weight}: ${TEXT}`}
        </Typography>
      ))}
      {TYPOGRAPHY_WEIGHTS.map((weight) => (
        <span
          key={`probe-${weight}`}
          data-testid={`probe-${weight}`}
          style={{ fontWeight: WEIGHT_TOKENS[weight] }}
        />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const weight of TYPOGRAPHY_WEIGHTS) {
      const root = canvas.getByTestId(weight);

      await expect(root.tagName).toBe('P');
      await expect(
        readStyle({ cssProperty: 'font-weight', element: root }),
      ).toBe(
        readStyle({
          cssProperty: 'font-weight',
          element: canvas.getByTestId(`probe-${weight}`),
        }),
      );
    }
  },
});

/**
 * Both casings, inside a parent that sets its own letter spacing and text
 * transform. `uppercase` uppercases with `text-transform` and the loose letter
 * spacing; `default` sets no transform and no letter spacing explicitly, so the
 * parent's never reaches it. The text keeps its source case in the DOM.
 */
export const Casings = meta.story({
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: 'var(--dy-space-m)',
        letterSpacing: '0.5em',
        textTransform: 'lowercase',
      }}
    >
      {TYPOGRAPHY_CASINGS.map((casing) => (
        <Typography key={casing} casing={casing} data-testid={casing}>
          {TEXT}
        </Typography>
      ))}
      {TYPOGRAPHY_CASINGS.map((casing) => (
        <p
          key={`probe-${casing}`}
          data-testid={`probe-${casing}`}
          style={{
            fontSize: 'var(--dy-font-size-body-m)',
            letterSpacing: CASING_LETTER_SPACING[casing],
          }}
        />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const casing of TYPOGRAPHY_CASINGS) {
      const root = canvas.getByTestId(casing);

      await expect(root.textContent).toBe(TEXT);
      await expect(
        readStyle({ cssProperty: 'text-transform', element: root }),
      ).toBe(CASING_TEXT_TRANSFORM[casing]);
      await expect(
        readStyle({ cssProperty: 'letter-spacing', element: root }),
      ).toBe(
        readStyle({
          cssProperty: 'letter-spacing',
          element: canvas.getByTestId(`probe-${casing}`),
        }),
      );
    }
  },
});

/**
 * Every intent on each surface it has a contrast pair on: `neutral`, `subtle`
 * and `strong` on page, raised, sunken, overlay and brand, and `brand` and
 * `highlight` on page, raised and sunken. Typography has no fill, so axe checks
 * its contrast against each surface.
 */
export const Intents = meta.story({
  render: () => (
    <div style={{ display: 'grid' }}>
      {TYPOGRAPHY_INTENTS.flatMap((intent) =>
        INTENT_SURFACES[intent].map((surface) => (
          <div
            key={`${intent}-${surface}`}
            style={{
              backgroundColor: SURFACES[surface],
              padding: 'var(--dy-space-m)',
            }}
          >
            <Typography data-testid={`${intent}-${surface}`} intent={intent}>
              {`${intent} on ${surface}`}
            </Typography>
          </div>
        )),
      )}
      {TYPOGRAPHY_INTENTS.map((intent) => (
        <span
          key={`probe-${intent}`}
          data-testid={`probe-${intent}`}
          style={{ color: INTENT_COLORS[intent] }}
        />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const intent of TYPOGRAPHY_INTENTS) {
      for (const surface of INTENT_SURFACES[intent]) {
        const root = canvas.getByTestId(`${intent}-${surface}`);

        await expect(root.textContent).toBe(`${intent} on ${surface}`);
        await expect(readStyle({ cssProperty: 'color', element: root })).toBe(
          readStyle({
            cssProperty: 'color',
            element: canvas.getByTestId(`probe-${intent}`),
          }),
        );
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
 * A Typography nested in another sets its own type: with no props of its own,
 * the inner `em` renders the defaults, `m`, `default`, `default` and `neutral`,
 * not the outer's. A native `<em>` beside it inherits the outer's size, weight,
 * color and casing, which is how text keeps the surrounding type (D14).
 */
export const Nested = meta.story({
  tags: ['test-only'],
  render: () => (
    <>
      <Typography
        casing="uppercase"
        data-testid="outer"
        intent="subtle"
        size="l"
        weight="light"
      >
        An{' '}
        <Typography as="em" data-testid="nested">
          intro
        </Typography>{' '}
        that sets the <em data-testid="native">tone</em>
      </Typography>
      <p
        data-testid="probe"
        style={{
          color: 'var(--dy-color-text-default)',
          fontSize: 'var(--dy-font-size-body-m)',
          fontWeight: 'var(--dy-font-weight-regular)',
          letterSpacing: 'calc(var(--dy-font-letter-spacing-none) * 1em)',
          textTransform: 'none',
        }}
      />
    </>
  ),
  play: async ({ canvas }) => {
    const outer = canvas.getByTestId('outer');
    const nested = canvas.getByTestId('nested');
    const native = canvas.getByTestId('native');
    const probe = canvas.getByTestId('probe');

    for (const cssProperty of [
      'color',
      'font-size',
      'font-weight',
      'letter-spacing',
      'text-transform',
    ]) {
      await expect(readStyle({ cssProperty, element: nested })).toBe(
        readStyle({ cssProperty, element: probe }),
      );
    }
    for (const cssProperty of [
      'color',
      'font-size',
      'font-weight',
      'text-transform',
    ]) {
      await expect(readStyle({ cssProperty, element: native })).toBe(
        readStyle({ cssProperty, element: outer }),
      );
    }
    await expect(
      readStyle({ cssProperty: 'font-size', element: nested }),
    ).not.toBe(readStyle({ cssProperty: 'font-size', element: outer }));
    await expect(
      readStyle({ cssProperty: 'font-style', element: nested }),
    ).toBe('italic');
  },
});

/**
 * `weight` is independent of `as`: `as="strong"` paired with `weight="strong"`
 * renders semi-bold, and `as="em"` keeps the default weight and its native
 * italic. Each keeps its own implicit role (D13).
 */
export const StrongAndEmphasis = meta.story({
  tags: ['test-only'],
  render: () => (
    <Typography>
      Ship it{' '}
      <Typography as="strong" data-testid="strong" weight="strong">
        today
      </Typography>
      , not{' '}
      <Typography as="em" data-testid="em">
        someday
      </Typography>
      .
      <span
        data-testid="probe-strong"
        style={{ fontWeight: WEIGHT_TOKENS.strong }}
      />
      <span
        data-testid="probe-default"
        style={{ fontWeight: WEIGHT_TOKENS.default }}
      />
    </Typography>
  ),
  play: async ({ canvas }) => {
    const strong = canvas.getByTestId('strong');
    const emphasis = canvas.getByTestId('em');

    await expect(canvas.getByRole('strong')).toBe(strong);
    await expect(canvas.getByRole('emphasis')).toBe(emphasis);
    await expect(
      readStyle({ cssProperty: 'font-weight', element: strong }),
    ).toBe(
      readStyle({
        cssProperty: 'font-weight',
        element: canvas.getByTestId('probe-strong'),
      }),
    );
    await expect(
      readStyle({ cssProperty: 'font-weight', element: emphasis }),
    ).toBe(
      readStyle({
        cssProperty: 'font-weight',
        element: canvas.getByTestId('probe-default'),
      }),
    );
    await expect(
      readStyle({ cssProperty: 'font-style', element: emphasis }),
    ).toBe('italic');
  },
});

/**
 * The root keeps its element's native display, with no padding, margin or set
 * width: a `<p>` fills its container, and a `<span>` flows inline with the
 * text around it.
 */
export const Layout = meta.story({
  tags: ['test-only'],
  render: () => (
    <div data-testid="container" style={{ inlineSize: '480px' }}>
      <Typography data-testid="block">{TEXT}</Typography>
      <p>
        Before{' '}
        <Typography as="span" data-testid="inline">
          inline
        </Typography>{' '}
        after
      </p>
    </div>
  ),
  play: async ({ canvas }) => {
    const block = canvas.getByTestId('block');
    const inline = canvas.getByTestId('inline');

    await expect(readStyle({ cssProperty: 'display', element: block })).toBe(
      'block',
    );
    await expect(readStyle({ cssProperty: 'display', element: inline })).toBe(
      'inline',
    );
    for (const cssProperty of ['padding', 'margin']) {
      await expect(readStyle({ cssProperty, element: block })).toBe('0px');
    }
    await expect(block.getBoundingClientRect().width).toBeCloseTo(
      canvas.getByTestId('container').getBoundingClientRect().width,
      1,
    );
  },
});

/**
 * Typography isn't focusable. Tab moves from the button before it to the button
 * after it, and the text carries no `tabindex`.
 */
export const NotFocusable = meta.story({
  tags: ['test-only'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-s)' }}>
      <button type="button">Before</button>
      <Typography data-testid="root">{TEXT}</Typography>
      <button type="button">After</button>
    </div>
  ),
  play: async ({ canvas }) => {
    canvas.getByRole('button', { name: 'Before' }).focus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
    await expect(canvas.getByTestId('root')).not.toHaveAttribute('tabindex');
  },
});

/**
 * Other native attributes, such as `id`, `title`, `lang` and
 * `aria-describedby`, merge onto the root.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  args: {
    'aria-describedby': 'typography-description',
    id: 'intro',
    lang: 'en',
    title: 'Intro',
  },
  render: (args) => (
    <>
      <Typography
        aria-describedby={args['aria-describedby']}
        data-testid="root"
        id={args.id}
        lang={args.lang}
        title={args.title}
      >
        {TEXT}
      </Typography>
      <p id="typography-description">A short introduction</p>
    </>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('root');

    await expect(root).toHaveAttribute('id', 'intro');
    await expect(root).toHaveAttribute('lang', 'en');
    await expect(root).toHaveAttribute('title', 'Intro');
    await expect(root).toHaveAttribute(
      'aria-describedby',
      'typography-description',
    );
  },
});

/**
 * A ref given to Typography reaches the rendered element.
 */
export const ForwardedRef = meta.story({
  tags: ['test-only'],
  render: () => {
    const typographyRef = (element: HTMLElement | null) => {
      element?.setAttribute('data-ref-attached', 'true');
    };
    return (
      <Typography data-testid="root" ref={typographyRef}>
        {TEXT}
      </Typography>
    );
  },
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('root');

    await expect(root.tagName).toBe('P');
    await expect(root).toHaveAttribute('data-ref-attached', 'true');
  },
});

/**
 * In forced-colors mode, the text color follows the system text color, and
 * Typography sets no system color of its own.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  args: {
    intent: 'highlight',
  },
  play: async ({ canvas, canvasElement }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const root = canvas.getByRole('paragraph');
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
 * letter spacing keep their ratio to its font size, because the line height is
 * unitless and the letter spacing is in `em`. Fluid body sizes grow by less
 * than 2× under text-only resizing: their `vi` term doesn't follow the root
 * font size, and the token build's 2.5 ratio cap meets WCAG 1.4.4 under full
 * browser zoom.
 */
export const TextResize = meta.story({
  tags: ['test-only'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {SIZES.map((size) => (
        <Typography
          key={size}
          casing="uppercase"
          data-testid={size}
          size={size}
        >
          {TEXT}
        </Typography>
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
    const atDefault = SIZES.map(measure);
    const defaultFontSize = Number.parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    );

    rootStyle.fontSize = `${String(defaultFontSize * 2)}px`;
    try {
      for (const [index, size] of SIZES.entries()) {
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
        await expect(after.letterSpacing / after.fontSize).toBeCloseTo(
          before.letterSpacing / before.fontSize,
          2,
        );
      }
    } finally {
      rootStyle.fontSize = originalFontSize;
    }
  },
});

/**
 * At 320px wide, with all four WCAG 1.4.12 text-spacing overrides applied, every
 * size in both casings renders a long single word, a multi-line paragraph and
 * a multi-line figcaption without overflowing its container. Long words break
 * only when they'd overflow, and text wraps with `text-wrap: pretty`.
 */
export const Reflow = meta.story({
  tags: ['test-only'],
  render: () => (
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
      {SIZES.flatMap((size) =>
        TYPOGRAPHY_CASINGS.flatMap((casing) => [
          <Typography
            key={`word-${size}-${casing}`}
            casing={casing}
            data-testid={`word-${size}-${casing}`}
            size={size}
          >
            Accessibility
          </Typography>,
          <Typography
            key={`long-${size}-${casing}`}
            casing={casing}
            data-testid={`long-${size}-${casing}`}
            size={size}
          >
            {LONG_TEXT}
          </Typography>,
          // The reset already wraps a <p>, so a figcaption proves Typography's own rules.
          <figure key={`caption-${size}-${casing}`}>
            <Typography
              as="figcaption"
              casing={casing}
              data-testid={`caption-${size}-${casing}`}
              size={size}
            >
              {`Accessibility ${LONG_TEXT}`}
            </Typography>
          </figure>,
        ]),
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    const container = canvas.getByTestId('container');
    // All four of WCAG 1.4.12's overrides, applied the way a user style sheet would.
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
      for (const size of SIZES) {
        for (const casing of TYPOGRAPHY_CASINGS) {
          for (const kind of ['word', 'long', 'caption']) {
            const root = canvas.getByTestId(`${kind}-${size}-${casing}`);

            await expect(
              readStyle({ cssProperty: 'overflow-wrap', element: root }),
            ).toBe('break-word');
            await expect(
              readStyle({ cssProperty: 'text-wrap-style', element: root }),
            ).toBe('pretty');
            await expect(root.scrollWidth).toBeLessThanOrEqual(
              root.clientWidth,
            );
            await expect(
              root.getBoundingClientRect().right,
            ).toBeLessThanOrEqual(container.getBoundingClientRect().right);
          }
          const paragraph = canvas.getByTestId(`long-${size}-${casing}`);
          const paragraphFontSize = Number.parseFloat(
            readStyle({ cssProperty: 'font-size', element: paragraph }),
          );
          // Paragraph spacing, the fourth override, reaches the paragraph.
          await expect(
            Number.parseFloat(
              readStyle({
                cssProperty: 'margin-block-end',
                element: paragraph,
              }),
            ),
          ).toBeCloseTo(paragraphFontSize * 2, 1);
          await expect(
            paragraph.getBoundingClientRect().height,
          ).toBeGreaterThan(
            Number.parseFloat(
              readStyle({ cssProperty: 'line-height', element: paragraph }),
            ) * 1.5,
          );
        }
      }
    } finally {
      textSpacing.remove();
    }
  },
});

/**
 * Every variant Figma's facts describe, compared with the rendered styles. It
 * proves which tokens render where. Layout, nesting and behavior rest on
 * the other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-xs)' }}>
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        return (
          <Typography
            key={key}
            casing={getConformanceAxis({
              axes,
              name: 'casing',
              options: TYPOGRAPHY_CASINGS,
            })}
            data-conformance={key}
            intent={getConformanceAxis({
              axes,
              name: 'intent',
              options: TYPOGRAPHY_INTENTS,
            })}
            size={getConformanceAxis({ axes, name: 'size', options: SIZES })}
            weight={getConformanceAxis({
              axes,
              name: 'weight',
              options: TYPOGRAPHY_WEIGHTS,
            })}
          >
            {TEXT}
          </Typography>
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
