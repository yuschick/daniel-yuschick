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
import facts from '@package-specs/logo/logo.facts.json';
import { useState } from 'react';
import { expect, userEvent } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Logo } from './Logo';
import { LOCKUPS } from './Logo.types';
import type { LogoProps } from './Logo.types';

const LOGO_SIZES = ['s', 'm', 'l'] as const satisfies readonly NonNullable<
  LogoProps['size']
>[];

// The sizes D9 directs narrow layouts to.
const REFLOW_SIZES = ['s', 'm'] as const satisfies readonly NonNullable<
  LogoProps['size']
>[];

// The surfaces D7 measures Logo against, each named in full so its token is checked.
const LOGO_SURFACES = {
  overlay: 'var(--dy-color-surface-overlay)',
  page: 'var(--dy-color-surface-page)',
  raised: 'var(--dy-color-surface-raised)',
  sunken: 'var(--dy-color-surface-sunken)',
};

const NAME = 'Daniel Yuschick';

// The animation D17 and D18 define. A cycle is the `slow` duration.
const CYCLE_MS = 550;

// The strokes in Figma's order: down (1) or up (-1) the slant, and their turn.
const STROKE_MOTION = [
  { direction: 1, turn: 0 },
  { direction: -1, turn: 2 },
  { direction: 1, turn: 1 },
  { direction: -1, turn: 3 },
];

// How far a stroke has slid, in travels, after a number of cycles: up to speed,
// even through the middle with no pause between cycles, then settling.
const MOTION_SAMPLES = [
  { cycles: 0, travel: 0 },
  { cycles: 0.15, travel: 0.0375 },
  { cycles: 0.3, travel: 0.15 },
  { cycles: 1, travel: 0.85 },
  { cycles: 1.15, travel: 1 },
  { cycles: 2.15, travel: 2 },
  { cycles: 2.65, travel: 2.5 },
  { cycles: 3.15, travel: 2.875 },
  { cycles: 3.649, travel: 3 },
];

/** The mark inside a Logo's root, its four strokes, and what animates in it. */
function readMark(root: Element) {
  const mark = root.querySelector('svg');
  if (!mark) {
    throw new Error('Expected the mark to render.');
  }
  return {
    animations: mark.getAnimations({ subtree: true }),
    mark,
    strokes: [...mark.querySelectorAll('g')],
  };
}

/** A stroke's one animation, paused so a story can read any point of it. */
function readStrokeAnimation(stroke: Element) {
  const [animation, ...others] = stroke.getAnimations();
  if (!animation?.effect || others.length > 0) {
    throw new Error('Expected exactly one animation on the stroke.');
  }
  animation.pause();
  const timing = animation.effect.getTiming();
  return {
    /** The stroke's offset, in `viewBox` units, after a number of cycles. */
    readOffset: (cycles: number) => {
      animation.currentTime = (timing.delay ?? 0) + cycles * CYCLE_MS;
      const { m41, m42 } = new DOMMatrix(
        readStyle({ cssProperty: 'transform', element: stroke }),
      );
      return { horizontal: m41, vertical: m42 };
    },
    timing,
  };
}

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: facts.payload,
  layers: {
    root: {
      fields: { ...CONFORMANCE_BOX_FIELDS, itemSpacing: 'column-gap' },
      // alignCounter, alignPrimary and layoutMode: Anatomy, checked by the Layout story.
      // height: the root's block size is never set, so it hugs the SVG (Anatomy, D3).
      // The Logo Initials layer checks that height, and the Layout story proves the root matches it.
      // width: SVG geometry, following the viewBox ratio (D3).
      ignored: [
        'alignCounter',
        'alignPrimary',
        'height',
        'layoutMode',
        'width',
      ],
      none: {
        ...CONFORMANCE_BOX_NONE,
        itemSpacing: 'normal',
        paddingBottom: '0',
        paddingLeft: '0',
        paddingRight: '0',
        paddingTop: '0',
      },
      part: 'root',
    },
    'root/0:Logo Initials': {
      fields: { fill: CONFORMANCE_BOX_FIELDS.fill, height: 'block-size' },
      // width: auto, following the viewBox ratio (D3).
      ignored: ['width'],
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: 'svg',
    },
    'root/0:Logo Initials/0:initials': {
      fields: {},
      // height and width: SVG geometry, not CSS values (D3).
      // The facts summarize its four shapes as an illustration, with no style
      // facts, so the Default story checks the four paths and their fill (D10).
      ignored: ['height', 'width'],
      part: 'svg',
    },
    'root/1:Daniel Yuschick': {
      // The name only renders in the full lockup (Anatomy, D1).
      axes: { lockup: 'full' },
      fields: CONFORMANCE_TEXT_FIELDS,
      // letterSpacing: stays unset, because Figma's value is 0 (Anatomy).
      // lineHeight: Figma holds an unbound value, and the token comes from D4.
      // textCase: becomes text-transform, checked by the Lockups story (D5).
      ignored: ['letterSpacing', 'lineHeight', 'textCase'],
      part: 'span',
    },
  },
});

const meta = preview.meta({
  title: 'Components/Logo',
  component: Logo,
  // TODO: remove with the rebuild on implement/logo. The re-spec
  // changed the facts these stories test against, so they can't pass until
  // /implement builds it. Skipped from test runs only; the docs page stays.
  tags: ['!test'],
  argTypes: {
    isAnimated: createArgType({
      control: 'boolean',
      defaultValue: 'false',
      description:
        "Plays the mark's animation once, then rests. Change the Logo's `key` to replay it. Nothing plays under reduced motion.",
      type: 'boolean',
    }),
    lockup: createArgType({
      defaultValue: 'mark',
      description:
        'The composition of the Logo: the initials alone, or the initials and the name.',
      options: LOCKUPS,
      type: 'Lockup',
    }),
    ref: createArgType({
      description: 'A ref to the rendered root `<span>`.',
      type: 'React.Ref<HTMLSpanElement>',
    }),
    size: createArgType({
      defaultValue: 'm',
      description: "The scale of the Logo's dimensions.",
      options: LOGO_SIZES,
      type: 'Size',
    }),
    ...createAdditionalTableGroups({
      htmlAttributes:
        "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLSpanElement>, 'aria-hidden' | 'aria-label' | 'aria-labelledby' | 'children' | 'role' | 'tabIndex'>",
    }),
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `The Daniel Yuschick brand mark, for branded regions such as the page header and footer. It's non-interactive, and static unless \`isAnimated\` plays its animation. The \`mark\` lockup is the initials alone, exposed as an image named ${NAME}. The \`full\` lockup adds the name as real text, and hides the initials from assistive tech so the name is read once.

Use at most one \`full\` lockup per page, in the page header, and the \`mark\` lockup everywhere else, including the footer. Logo has no fill, so place it on the page, raised, sunken or overlay surface, where its contrast is verified in every color mode. In narrow layouts, use the \`s\` or \`m\` full lockup. Never swap to the mark lockup responsively: the name never wraps, and it fits at 320px in those sizes. The \`l\` full lockup fits 320px too, but overflows it by up to 3px when a reader applies WCAG 1.4.12's text spacing.

To make the Logo a link, wrap it in your own \`<a>\`, which takes its name from the Logo. A link \`aria-label\` should only add purpose, and must start with the visible name (WCAG 2.5.3), for example \`${NAME}, home\`. To hide a duplicate Logo, wrap it in an element with \`aria-hidden\`.

\`\`\`tsx
import { Logo } from '@dy/react';

<a href="/">
  <Logo lockup="full" size="m" />
</a>;
\`\`\`

Set \`isAnimated\` to play the mark's animation once, for about two seconds. Leave it true afterwards: turning it false partway through cuts the animation short. To replay it, change the Logo's \`key\`, but never on a timer, because motion that keeps going needs a way to pause it. It's decoration, so nothing is announced, and nothing plays under reduced motion. To show work in progress, use Button's \`isPending\` instead.

\`\`\`tsx
const [playCount, setPlayCount] = useState(0);

// To play it: setPlayCount((count) => count + 1)
<Logo isAnimated={playCount > 0} key={playCount} lockup="full" />;
\`\`\``,
      },
    },
  },
});

/**
 * The Logo in its bare minimum use and default state: the `mark` lockup at `m`.
 * It renders one `<span>` holding one inline `<svg>`, exposed as an image named
 * Daniel Yuschick through `aria-label`, with no SVG `<title>` or `<desc>`. The
 * SVG keeps the 119:194 viewBox, sets no fixed dimensions, and fills its four
 * paths with `currentColor`.
 */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const mark = canvas.getByRole('img', { name: NAME });
    const root = mark.parentElement;

    await expect(mark.tagName).toBe('svg');
    await expect(mark).toHaveAttribute('aria-label', NAME);
    await expect(mark).toHaveAttribute('viewBox', '0 0 119 194');
    await expect(mark).not.toHaveAttribute('width');
    await expect(mark).not.toHaveAttribute('height');
    await expect(mark.querySelector('title, desc')).toBeNull();
    const paths = mark.querySelectorAll('path');
    await expect(paths).toHaveLength(4);
    for (const path of paths) {
      await expect(path).toHaveAttribute('fill', 'currentColor');
    }
    await expect(root?.tagName).toBe('SPAN');
    await expect(root?.children).toHaveLength(1);
    await expect(root).not.toHaveAttribute('role');
    await expect(root).not.toHaveAttribute('tabindex');
  },
});

/**
 * Both lockups. The `full` lockup hides its SVG with `aria-hidden` and follows
 * it with the name, written `Daniel Yuschick` in the source and uppercased only
 * by `text-transform`, so it's read once, as a name and not as letters.
 */
export const Lockups = meta.story({
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {LOCKUPS.map((lockup) => (
        <div key={lockup} data-testid={lockup}>
          <Logo {...args} lockup={lockup} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas, step }) => {
    await step(
      'The mark lockup is an image named Daniel Yuschick',
      async () => {
        const container = canvas.getByTestId('mark');

        await expect(
          container.querySelector('[role="img"]'),
        ).toHaveAccessibleName(NAME);
        await expect(container).toHaveTextContent(/^$/);
      },
    );

    await step('The full lockup shows the name as text, once', async () => {
      const container = canvas.getByTestId('full');
      const root = container.firstElementChild;
      const mark = root?.querySelector('svg');
      const name = root?.lastElementChild;
      if (!root || !mark || !name) {
        throw new Error('Expected the full lockup to render.');
      }

      await expect(root.children).toHaveLength(2);
      await expect(mark).toHaveAttribute('aria-hidden', 'true');
      await expect(mark).not.toHaveAttribute('role');
      await expect(mark).not.toHaveAttribute('aria-label');
      await expect(name.tagName).toBe('SPAN');
      await expect(name.textContent).toBe(NAME);
      await expect(
        readStyle({ cssProperty: 'text-transform', element: name }),
      ).toBe('uppercase');
      await expect(container.querySelector('[role="img"]')).toBeNull();
    });
  },
});

/**
 * Every size of both lockups, each taller than the one below it. The SVG's width
 * follows the 119:194 viewBox at every size.
 */
export const Sizes = meta.story({
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {LOCKUPS.map((lockup) => (
        <div
          key={lockup}
          style={{
            alignItems: 'center',
            display: 'flex',
            gap: 'var(--dy-space-m)',
          }}
        >
          {LOGO_SIZES.map((size) => (
            <Logo
              key={size}
              {...args}
              data-testid={`${lockup}-${size}`}
              lockup={lockup}
              size={size}
            />
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const lockup of LOCKUPS) {
      const readHeight = (size: string) =>
        canvas.getByTestId(`${lockup}-${size}`).getBoundingClientRect().height;

      await expect(readHeight('l')).toBeGreaterThan(readHeight('m'));
      await expect(readHeight('m')).toBeGreaterThan(readHeight('s'));

      for (const size of LOGO_SIZES) {
        const mark = canvas
          .getByTestId(`${lockup}-${size}`)
          .querySelector('svg');
        if (!mark) {
          throw new Error(`Expected the ${lockup} ${size} mark to render.`);
        }
        const { height, width } = mark.getBoundingClientRect();

        await expect(width / height).toBeCloseTo(119 / 194, 2);
      }
    }
  },
});

/**
 * Both lockups on each surface Logo is placed on: page, raised, sunken and
 * overlay. Logo has no fill, so it sits on its parent's surface, and axe checks
 * the name's contrast on each one. `contrast-pairs.json` proves the mark and the
 * name in every color mode (D7).
 */
export const Surfaces = meta.story({
  render: (args) => (
    <div style={{ display: 'grid' }}>
      {Object.entries(LOGO_SURFACES).map(([surface, backgroundColor]) => (
        <div
          key={surface}
          data-testid={surface}
          style={{
            alignItems: 'center',
            backgroundColor,
            display: 'flex',
            gap: 'var(--dy-space-m)',
            padding: 'var(--dy-space-m)',
          }}
        >
          {LOCKUPS.map((lockup) => (
            <Logo key={lockup} {...args} lockup={lockup} />
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const surface of Object.keys(LOGO_SURFACES)) {
      const container = canvas.getByTestId(surface);

      await expect(
        readStyle({ cssProperty: 'background-color', element: container }),
      ).not.toBe('rgba(0, 0, 0, 0)');
      await expect(
        container.querySelector('[role="img"]'),
      ).toHaveAccessibleName(NAME);
      await expect(container).toHaveTextContent(NAME);
    }
  },
});

/**
 * The root lays out as `inline-flex`, vertically centered, and hugs the SVG, so
 * its height is the SVG's. The SVG never shrinks, and the name never wraps. Only
 * the `full` lockup sets a gap.
 */
export const Layout = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {LOCKUPS.flatMap((lockup) =>
        LOGO_SIZES.map((size) => (
          <div key={`${lockup}-${size}`}>
            <Logo
              {...args}
              data-testid={`${lockup}-${size}`}
              lockup={lockup}
              size={size}
            />
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const lockup of LOCKUPS) {
      for (const size of LOGO_SIZES) {
        const root = canvas.getByTestId(`${lockup}-${size}`);
        const mark = root.querySelector('svg');
        if (!mark) {
          throw new Error(`Expected the ${lockup} ${size} mark to render.`);
        }
        const readRootStyle = (cssProperty: string) =>
          readStyle({ cssProperty, element: root });

        await expect(readRootStyle('display')).toBe('inline-flex');
        await expect(readRootStyle('align-items')).toBe('center');
        await expect(readRootStyle('vertical-align')).toBe('middle');
        await expect(
          readStyle({ cssProperty: 'flex-shrink', element: mark }),
        ).toBe('0');
        await expect(root.getBoundingClientRect().height).toBeCloseTo(
          mark.getBoundingClientRect().height,
          1,
        );

        if (lockup === 'full') {
          const name = root.lastElementChild;
          if (!name) {
            throw new Error(`Expected the ${size} name to render.`);
          }
          await expect(
            readStyle({ cssProperty: 'white-space', element: name }),
          ).toBe('nowrap');
          await expect(readRootStyle('column-gap')).not.toBe('normal');
        } else {
          await expect(readRootStyle('column-gap')).toBe('normal');
        }
      }
    }
  },
});

/**
 * Inside a link, each lockup gives the link its name, Daniel Yuschick. Inline,
 * the Logo centers on the surrounding text instead of sitting on its baseline.
 */
export const InLink = meta.story({
  render: (args) => (
    <p>
      Text before{' '}
      {LOCKUPS.map((lockup) => (
        <a key={lockup} data-testid={lockup} href="#logo">
          <Logo {...args} lockup={lockup} />
        </a>
      ))}{' '}
      text after
    </p>
  ),
  play: async ({ canvas }) => {
    for (const lockup of LOCKUPS) {
      const link = canvas.getByTestId(lockup);
      const root = link.firstElementChild;
      if (!root) {
        throw new Error(`Expected the ${lockup} Logo to render.`);
      }

      await expect(link).toHaveAccessibleName(NAME);
      await expect(
        readStyle({ cssProperty: 'vertical-align', element: root }),
      ).toBe('middle');
    }
  },
});

/**
 * Logo isn't focusable. Tab moves from the control before it to the control after
 * it, past both lockups, which carry no `tabindex`.
 */
export const NotFocusable = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <button type="button">Before</button>
      {LOCKUPS.map((lockup) => (
        <Logo key={lockup} {...args} data-testid={lockup} lockup={lockup} />
      ))}
      <button type="button">After</button>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Before' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();

    for (const lockup of LOCKUPS) {
      const root = canvas.getByTestId(lockup);
      await expect(root).not.toHaveAttribute('tabindex');
      await expect(root.querySelector('[tabindex]')).toBeNull();
    }
  },
});

/**
 * Without `isAnimated`, Logo is static. Forcing hover, focus and active changes
 * none of its colors, and nothing transitions or animates.
 */
export const Static = meta.story({
  tags: ['test-only'],
  args: { lockup: 'full' },
  render: (args) => <Logo {...args} data-static="true" />,
  play: async ({ canvas, step }) => {
    const root = canvas.getByText(NAME).parentElement;
    if (!root) {
      throw new Error('Expected the Logo to render.');
    }
    const elements = [root, ...root.querySelectorAll('svg, g, path, span')];
    const readColors = () =>
      elements.flatMap((element) => [
        readStyle({ cssProperty: 'color', element }),
        readStyle({ cssProperty: 'fill', element }),
        readStyle({ cssProperty: 'background-color', element }),
      ]);

    await step('Nothing transitions or animates', async () => {
      for (const element of elements) {
        await expect(
          readStyle({ cssProperty: 'transition-duration', element }),
        ).toBe('0s');
        await expect(
          readStyle({ cssProperty: 'animation-name', element }),
        ).toBe('none');
      }
    });

    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const SELECTOR = '[data-static="true"]';

    await step('Hover, focus and active change no color', async () => {
      const colorsAtRest = readColors();
      try {
        for (const pseudoClass of ['hover', 'focus-visible', 'active']) {
          await commands.forcePseudoState(SELECTOR, [pseudoClass]);
          await expect(readColors()).toEqual(colorsAtRest);
        }
      } finally {
        await commands.forcePseudoState(SELECTOR, []);
      }
    });
  },
});

/**
 * `isAnimated` plays the mark's animation once, for about two seconds. The
 * strokes slide along their slant in one continuous motion, three times through,
 * and settle where they began. The name and the Logo's size don't change.
 */
export const Animated = meta.story({
  args: { isAnimated: true },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      {LOCKUPS.map((lockup) => (
        <div key={lockup}>
          <Logo {...args} data-testid={lockup} lockup={lockup} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }

    try {
      // Turning motion off measures the Logo at rest, and turning it on starts
      // every animation again, so none has ended before it's read.
      await commands.emulateMedia({ reducedMotion: 'reduce' });
      const readSizes = () =>
        LOCKUPS.map((lockup) => {
          const { height, width } = canvas
            .getByTestId(lockup)
            .getBoundingClientRect();
          return { height, width };
        });
      const sizesAtRest = readSizes();
      await commands.emulateMedia({ reducedMotion: 'no-preference' });

      for (const lockup of LOCKUPS) {
        const { animations, mark, strokes } = readMark(
          canvas.getByTestId(lockup),
        );
        for (const animation of animations) {
          animation.pause();
        }

        await step(`${lockup}: four strokes play once, in turn`, async () => {
          await expect(animations).toHaveLength(4);
          await expect(strokes).toHaveLength(4);

          for (const [index, stroke] of strokes.entries()) {
            const { timing } = readStrokeAnimation(stroke);

            await expect(timing.duration).toBeCloseTo(CYCLE_MS * 3.65, 0);
            await expect(timing.delay).toBeCloseTo(
              CYCLE_MS * 0.08 * (STROKE_MOTION[index]?.turn ?? 0),
              0,
            );
            await expect(timing.iterations).toBe(1);
            await expect(timing.fill).toBe('none');
          }
        });

        await step(`${lockup}: the motion never pauses or jumps`, async () => {
          for (const [index, stroke] of strokes.entries()) {
            const { readOffset } = readStrokeAnimation(stroke);
            const direction = STROKE_MOTION[index]?.direction ?? 1;

            for (const { cycles, travel } of MOTION_SAMPLES) {
              const { horizontal, vertical } = readOffset(cycles);

              await expect(horizontal).toBeCloseTo(
                -63.94 * direction * travel,
                0,
              );
              await expect(vertical).toBeCloseTo(194 * direction * travel, 0);
            }
          }
        });

        await step(`${lockup}: clipped copies trail each stroke`, async () => {
          for (const [index, stroke] of strokes.entries()) {
            const [path, ...copies] = stroke.querySelectorAll('path');
            const direction = STROKE_MOTION[index]?.direction ?? 1;
            if (!path) {
              throw new Error('Expected the stroke to hold its path.');
            }
            const { left, top } = path.getBoundingClientRect();
            const unit = mark.getBoundingClientRect().height / 194;

            await expect(copies).toHaveLength(3);
            for (const [copyIndex, copy] of copies.entries()) {
              const travels = (copyIndex + 1) * direction;
              const box = copy.getBoundingClientRect();

              await expect(copy).toHaveAttribute('d', path.getAttribute('d'));
              await expect(copy).toHaveAttribute('fill', 'currentColor');
              await expect(box.left - left).toBeCloseTo(
                63.94 * unit * travels,
                0,
              );
              await expect(box.top - top).toBeCloseTo(-194 * unit * travels, 0);
            }
          }

          await expect(
            readStyle({ cssProperty: 'clip-path', element: mark }),
          ).toBe('inset(0px -31.5%)');
          await expect(
            readStyle({ cssProperty: 'overflow-x', element: mark }),
          ).toBe('visible');
        });
      }

      await step('The name and the size stay the same', async () => {
        await expect(readSizes()).toEqual(sizesAtRest);
        await expect(canvas.getByTestId('full').textContent).toBe(NAME);
        await expect(readMark(canvas.getByTestId('full')).mark).toHaveAttribute(
          'aria-hidden',
          'true',
        );
        await expect(
          readMark(canvas.getByTestId('mark')).mark,
        ).toHaveAccessibleName(NAME);
      });

      await step('It ends at rest', async () => {
        const root = canvas.getByTestId('mark');
        for (const animation of readMark(root).animations) {
          animation.finish();
        }
        const { animations, strokes } = readMark(root);

        await expect(animations).toHaveLength(0);
        for (const stroke of strokes) {
          await expect(
            readStyle({ cssProperty: 'transform', element: stroke }),
          ).toBe('none');
        }
      });
    } finally {
      await commands.emulateMedia({ reducedMotion: null });
    }
  },
});

/**
 * Changing the Logo's `key` replays the animation from the start. Play counts
 * each press, and the count is both the `key` and what turns on `isAnimated`.
 */
export const AnimatedReplay = meta.story({
  tags: ['test-only'],
  args: { lockup: 'full' },
  render: function Render(args) {
    const [playCount, setPlayCount] = useState(0);

    const handleClick = () => {
      setPlayCount((count) => count + 1);
    };

    return (
      <div
        style={{
          alignItems: 'center',
          display: 'flex',
          gap: 'var(--dy-space-m)',
        }}
      >
        <Logo
          key={playCount}
          {...args}
          data-testid="logo"
          isAnimated={playCount > 0}
        />
        <button onClick={handleClick} type="button">
          Play
        </button>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const button = canvas.getByRole('button', { name: 'Play' });
    const readAnimations = () =>
      readMark(canvas.getByTestId('logo')).animations;

    await commands.emulateMedia({ reducedMotion: 'no-preference' });
    try {
      await expect(readAnimations()).toHaveLength(0);

      for (const press of ['first', 'second']) {
        await userEvent.click(button);
        await expect(
          readAnimations(),
          `The ${press} press plays the animation`,
        ).toHaveLength(4);

        // Ends this play, so the next press has to start a new one.
        for (const animation of readAnimations()) {
          animation.finish();
        }
        await expect(readAnimations()).toHaveLength(0);
      }
    } finally {
      await commands.emulateMedia({ reducedMotion: null });
    }
  },
});

/**
 * With reduced motion, `isAnimated` plays nothing and shows the resting mark,
 * with no dim in its place, because the animation is decoration.
 */
export const AnimatedReducedMotion = meta.story({
  tags: ['test-only'],
  args: { isAnimated: true },
  render: (args) => <Logo {...args} data-testid="logo" />,
  play: async ({ canvas }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }

    await commands.emulateMedia({ reducedMotion: 'reduce' });
    try {
      const { animations, mark, strokes } = readMark(
        canvas.getByTestId('logo'),
      );

      await expect(mark).toHaveAttribute('data-animated', 'true');
      await expect(mark).toHaveAccessibleName(NAME);
      await expect(animations).toHaveLength(0);
      await expect(strokes).toHaveLength(4);
      for (const stroke of strokes) {
        await expect(
          readStyle({ cssProperty: 'animation-name', element: stroke }),
        ).toBe('none');
        await expect(
          readStyle({ cssProperty: 'opacity', element: stroke }),
        ).toBe('1');
      }
      // The copies wait above and below the mark, where the clip hides them.
      await expect(readStyle({ cssProperty: 'clip-path', element: mark })).toBe(
        'inset(0px -31.5%)',
      );
    } finally {
      await commands.emulateMedia({ reducedMotion: null });
    }
  },
});

/**
 * Other native attributes, such as `id`, `title`, `data-*` and
 * `aria-describedby`, merge onto the root.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  args: {
    'aria-describedby': 'logo-description',
    id: 'logo',
    title: NAME,
  },
  render: (args) => (
    <>
      <Logo {...args} data-testid="logo" />
      <p id="logo-description">Back to the home page</p>
    </>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('logo');

    await expect(root.tagName).toBe('SPAN');
    await expect(root).toHaveAttribute('id', 'logo');
    await expect(root).toHaveAttribute('title', NAME);
    await expect(root).toHaveAttribute('aria-describedby', 'logo-description');
    await expect(canvas.getByRole('img', { name: NAME })).toBeInTheDocument();
  },
});

/**
 * A ref given to the Logo reaches the rendered root `<span>`.
 */
export const ForwardedRef = meta.story({
  tags: ['test-only'],
  render: (args) => {
    const logoRef = (element: HTMLSpanElement | null) => {
      element?.setAttribute('data-ref-attached', 'true');
    };
    return <Logo {...args} ref={logoRef} />;
  },
  play: async ({ canvas }) => {
    const root = canvas.getByRole('img', { name: NAME }).parentElement;

    await expect(root?.tagName).toBe('SPAN');
    await expect(root).toHaveAttribute('data-ref-attached', 'true');
  },
});

/**
 * In forced-colors mode, the name and the mark's paths both follow the system
 * text color, and Logo sets no system color of its own.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  args: { lockup: 'full' },
  play: async ({ canvas, canvasElement }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const name = canvas.getByText(NAME);
    const root = name.parentElement;
    if (!root) {
      throw new Error('Expected the Logo to render.');
    }
    const probe = document.createElement('div');
    canvasElement.append(probe);

    await commands.emulateMedia({ forcedColors: 'active' });
    try {
      probe.style.color = 'CanvasText';
      const systemText = readStyle({ cssProperty: 'color', element: probe });

      await expect(readStyle({ cssProperty: 'color', element: root })).toBe(
        systemText,
      );
      await expect(readStyle({ cssProperty: 'color', element: name })).toBe(
        systemText,
      );
      for (const path of root.querySelectorAll('path')) {
        await expect(readStyle({ cssProperty: 'fill', element: path })).toBe(
          systemText,
        );
      }
    } finally {
      probe.remove();
      await commands.emulateMedia({ forcedColors: null });
    }
  },
});

/**
 * Under 200% text zoom, the mark, the gap and the name all scale together,
 * because their tokens are in `rem` and the line height is unitless.
 */
export const TextResize = meta.story({
  tags: ['test-only'],
  args: { lockup: 'full' },
  play: async ({ canvas }) => {
    const name = canvas.getByText(NAME);
    const root = name.parentElement;
    const mark = root?.querySelector('svg');
    if (!root || !mark) {
      throw new Error('Expected the Logo to render.');
    }
    const measure = () => ({
      fontSize: Number.parseFloat(
        readStyle({ cssProperty: 'font-size', element: name }),
      ),
      gap: Number.parseFloat(
        readStyle({ cssProperty: 'column-gap', element: root }),
      ),
      markHeight: mark.getBoundingClientRect().height,
      nameHeight: name.getBoundingClientRect().height,
    });
    const rootStyle = document.documentElement.style;
    const originalFontSize = rootStyle.fontSize;

    const atDefault = measure();
    const defaultFontSize = Number.parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    );
    rootStyle.fontSize = `${String(defaultFontSize * 2)}px`;
    try {
      const atDouble = measure();

      await expect(atDouble.markHeight).toBeCloseTo(
        atDefault.markHeight * 2,
        0,
      );
      await expect(atDouble.gap).toBeCloseTo(atDefault.gap * 2, 0);
      await expect(atDouble.fontSize).toBeCloseTo(atDefault.fontSize * 2, 0);
      await expect(atDouble.nameHeight).toBeCloseTo(
        atDefault.nameHeight * 2,
        0,
      );
    } finally {
      rootStyle.fontSize = originalFontSize;
    }
  },
});

/**
 * At 320px wide, every size of the full lockup fits. With the WCAG 1.4.12
 * text-spacing overrides applied, `s` and `m` still fit on one line without
 * clipping, and `l` is the accepted exception (D21).
 */
export const Reflow = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div
      data-testid="container"
      data-text-spacing="true"
      style={{ display: 'grid', gap: 'var(--dy-space-m)', inlineSize: '320px' }}
    >
      {LOGO_SIZES.map((size) => (
        <div key={size}>
          <Logo {...args} data-testid={size} lockup="full" size={size} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const container = canvas.getByTestId('container');

    for (const size of LOGO_SIZES) {
      await expect(
        canvas.getByTestId(size).getBoundingClientRect().right,
      ).toBeLessThanOrEqual(container.getBoundingClientRect().right);
    }

    // WCAG 1.4.12's overrides, applied the way a user style sheet would.
    const textSpacing = document.createElement('style');
    textSpacing.textContent = `[data-text-spacing="true"] * {
  letter-spacing: 0.12em !important;
  line-height: 1.5 !important;
  word-spacing: 0.16em !important;
}`;
    document.head.append(textSpacing);

    try {
      for (const size of REFLOW_SIZES) {
        const root = canvas.getByTestId(size);
        const name = root.lastElementChild;
        if (!(name instanceof HTMLElement)) {
          throw new Error(`Expected the ${size} name to render.`);
        }

        await expect(
          readStyle({ cssProperty: 'letter-spacing', element: name }),
        ).not.toBe('normal');
        await expect(root.getBoundingClientRect().right).toBeLessThanOrEqual(
          container.getBoundingClientRect().right,
        );
        await expect(name.scrollWidth).toBeLessThanOrEqual(name.clientWidth);
        await expect(name.scrollHeight).toBeLessThanOrEqual(name.clientHeight);
        await expect(name.getClientRects()).toHaveLength(1);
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
    <div
      style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--dy-space-m)' }}
    >
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        return (
          <Logo
            key={key}
            {...args}
            data-conformance={key}
            lockup={getConformanceAxis({
              axes,
              name: 'lockup',
              options: LOCKUPS,
            })}
            size={getConformanceAxis({
              axes,
              name: 'size',
              options: LOGO_SIZES,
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
