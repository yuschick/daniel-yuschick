import {
  CONFORMANCE_BOX_FIELDS,
  CONFORMANCE_BOX_NONE,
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
import facts from '@package-specs/skip-link/skip-link.facts.json';
import { createRef } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import type { AnchorAsProps } from '../Anchor';
import { SkipLink } from './SkipLink';
import type { SkipLinkProps } from './SkipLink.types';

/** The type SkipLink extends, for the props table (TS-01, D8). */
const HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'aria-disabled' | 'aria-hidden' | 'aria-label' | 'aria-labelledby' | 'children' | 'dangerouslySetInnerHTML' | 'download' | 'hidden' | 'href' | 'role' | 'tabIndex' | 'target'>";

const LABEL = 'Skip to content';
const LONG_LABEL =
  'Skip past the navigation, the search form and the list of every conference to the main content of this page';

/** The text spacing a reader can set, at WCAG 1.4.12's values. */
const TEXT_SPACING =
  '[data-text-spacing="true"] * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } [data-text-spacing="true"] p { margin-block-end: 2em !important; }';

const CONFORMANCE_LAYERS: ConformanceLayers = {
  root: {
    fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
    // alignCounter, alignPrimary and layoutMode: a flex row of one Anchor,
    // checked by the Layout story (Anatomy).
    // itemSpacing and the padding fields: zeros with no token, checked by the
    // Layout story (Behavior, Reset baseline).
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
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    part: ':scope > div',
  },
  'root/0:Anchor (a href="#main")': {
    fields: {
      fill: CONFORMANCE_BOX_FIELDS.fill,
      itemSpacing: 'column-gap',
      minHeight: 'min-block-size',
      paddingBottom: CONFORMANCE_BOX_FIELDS.paddingBottom,
      paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
      paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
      paddingTop: CONFORMANCE_BOX_FIELDS.paddingTop,
      radius: CONFORMANCE_BOX_FIELDS.radius,
    },
    // alignCounter, alignPrimary and layoutMode: Anchor's own layout, which
    // its Layout story checks (D1).
    ignored: ['alignCounter', 'alignPrimary', 'layoutMode'],
    part: ':scope > div > a',
  },
  'root/0:Anchor (a href="#main")/1:Anchor': {
    fields: CONFORMANCE_TEXT_FIELDS,
    // letterSpacing: stays unset by Anchor, because Figma's value is 0 (D1).
    // lineHeight and textStyle: settled by Anchor's spec (D1, anchor/D29).
    ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
    part: ':scope > div > a > span',
  },
  'root/0:Anchor (a href="#main")/3:Focus ring': {
    fields: { stroke: 'outline-color', strokeWidth: 'outline-width' },
    // fill: the ring is Anchor's own outline, which has no fill (D1).
    // radius: the outline follows the Anchor's border-radius, so code doesn't
    // use --dy-border-radius-rounded-focus (Out of scope).
    // x and y: Anchor's outline-offset of --dy-space-2xs (D1).
    ignored: ['fill', 'radius', 'x', 'y'],
    part: ':scope > div > a',
  },
};

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: facts.payload,
  layers: CONFORMANCE_LAYERS,
});

// These only compile while the types reject Anchor's visual and icon props, a
// label that isn't plain text, and the attributes D8 removes (D1, D2, D7, D8).
const REJECTS_ANCHOR_PROPS: Extract<
  keyof SkipLinkProps,
  'iconLeading' | 'iconTrailing' | 'intent' | 'size' | 'variant'
> extends never
  ? true
  : false = true;
const REJECTS_ATTRIBUTES: Extract<
  keyof SkipLinkProps,
  | 'aria-disabled'
  | 'aria-hidden'
  | 'aria-label'
  | 'aria-labelledby'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'download'
  | 'hidden'
  | 'role'
  | 'style'
  | 'tabIndex'
  | 'target'
> extends never
  ? true
  : false = true;

interface ElementLabelProps {
  children: React.JSX.Element;
}
const REJECTS_ELEMENT_LABEL: ElementLabelProps extends SkipLinkProps
  ? false
  : true = true;

/**
 * Stands in for a router's link: a module-level component that spreads every
 * prop it's given on an `<a>`, with a marker that shows it rendered the link.
 */
function StandInLink({ children, ...htmlAttributes }: AnchorAsProps) {
  return (
    <a data-stand-in="true" {...htmlAttributes}>
      {children}
    </a>
  );
}

/** The root `<div>`, which has no role to find it by. */
const readRoot = (link: HTMLElement) => {
  const root = link.parentElement;
  if (!root) {
    throw new Error('Expected the link to have a root.');
  }
  return root;
};

/** Clipped to a 1px box, never `display: none` or `visibility: hidden` (D3). */
const expectHidden = async (link: HTMLElement) => {
  const root = readRoot(link);
  const read = (cssProperty: string) =>
    readStyle({ cssProperty, element: root });
  const border = measureToken({
    container: root.ownerDocument.body,
    token: '--dy-border-width-default',
  });

  await waitFor(() => expect(read('clip-path')).toBe('inset(50%)'));
  await expect(read('overflow')).toBe('clip');
  await expect(read('white-space')).toBe('nowrap');
  await expect(read('display')).toBe('flex');
  await expect(read('visibility')).toBe('visible');
  await expect(root.offsetWidth).toBe(border);
  await expect(root.offsetHeight).toBe(border);
};

/** Unclipped, at the viewport's block start and inline start (D3, D4). */
const expectShown = async (link: HTMLElement) => {
  const root = readRoot(link);
  const read = (cssProperty: string) =>
    readStyle({ cssProperty, element: root });
  const inset = measureToken({
    container: root.ownerDocument.body,
    token: '--dy-space-xs',
  });

  await waitFor(() => expect(read('clip-path')).toBe('none'));
  await expect(read('overflow')).toBe('visible');
  await expect(read('white-space')).toBe('normal');
  const rootRect = root.getBoundingClientRect();
  const linkRect = link.getBoundingClientRect();
  await expect(rootRect.top).toBe(inset);
  await expect(rootRect.width).toBeCloseTo(linkRect.width, 1);
  await expect(rootRect.height).toBeCloseTo(linkRect.height, 1);
};

const meta = preview.meta({
  title: 'Components/SkipLink',
  component: SkipLink,
  argTypes: {
    as: createArgType({
      defaultValue: 'a',
      description:
        'What the link renders as: Anchor’s own `<a>`, or a component such as the app’s router link. The component must render an `<a href>` that spreads every prop it receives, and be declared once at module level, never inline.',
      type: "'a' | React.ComponentType<AnchorAsProps>",
    }),
    children: createArgType({
      control: 'text',
      defaultValue: LABEL,
      description:
        'The label, in plain text, which is also the accessible name.',
      type: 'string',
    }),
    href: createArgType({
      control: 'text',
      defaultValue: '#main',
      description:
        "The fragment of the page's main content. The target needs the matching `id`.",
      type: 'string',
    }),
    ref: createArgType({
      description: 'A ref to the rendered `<a>`.',
      type: 'React.Ref<HTMLAnchorElement>',
    }),
    ...createAdditionalTableGroups({ htmlAttributes: HTML_ATTRIBUTES }),
  },
  // Storybook's frame has `<base target="_parent">`, so following the link would
  // load the story over Storybook itself. A page has no such element.
  beforeEach: () => {
    const base = document.querySelector('base');
    const target = base?.target ?? '';
    base?.setAttribute('target', '_self');
    return () => {
      base?.setAttribute('target', target);
    };
  },
  // Every story needs somewhere for the link to go.
  decorators: [
    (Story) => (
      <>
        <Story />
        <main id="main" tabIndex={-1}>
          <p>The main content. Press Tab to see the skip link.</p>
          <button type="button">In the main content</button>
        </main>
      </>
    ),
  ],
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `A link past the repeated header to the page's main content. It's visually hidden until it has focus, then shows in the corner of the viewport, above a sticky header. Press Tab in an example to see it.

\`\`\`tsx
import { SkipLink } from '@dy/react';

<body>
  <SkipLink />
  <SiteHeader />
  <main id="main" tabIndex={-1}>
    …
  </main>
</body>;
\`\`\`

**Where it goes.** A page has one, before everything else in the body, the header included, so it's the first thing Tab reaches. No element around it may have a \`transform\`, a \`filter\` or anything else that would stop it being fixed to the viewport.

**Its target.** The main content needs the \`id\` that \`href\` names. Give it \`tabIndex={-1}\` too: without it, the browser moves only the point Tab continues from and \`main\` itself doesn't take focus, and a router that handles the link may not move even that. SkipLink doesn't check that its target exists. Axe's \`skip-link\` rule, run on the real page, finds a missing one.

**What's under it.** The link is fixed at \`z-index: 2\`, so a sticky header needs a \`z-index\` of \`1\` or lower. The link has no surface of its own, and its focus ring is drawn over whatever is under it. Only these surfaces have enough contrast with the ring: \`--dy-color-surface-page\`, \`--dy-color-surface-raised\`, \`--dy-color-surface-sunken\`, \`--dy-color-surface-overlay\` and \`--dy-color-surface-brand\`. On a page with no sticky header, keep images out from under that corner.

**Router links.** To render a router's link, pass a component to \`as\`, as on Anchor. Where focus goes when it's followed is then up to that component.`,
      },
      // Each story renders in its own frame, so the fixed links and the
      // repeated ids don't collide on the Documentation page.
      story: { iframeHeight: '160px', inline: false },
    },
  },
});

/**
 * The link with no props, followed by the page's main content. It's hidden
 * until Tab reaches it, shows in the corner of the viewport, and hides again
 * when Tab moves on.
 */
export const Default = meta.story({
  play: async ({ canvas, step }) => {
    const link = canvas.getByRole('link', { name: LABEL });

    await step('Hidden, and still in the accessibility tree', async () => {
      await expect(link.tagName).toBe('A');
      await expect(link).toHaveAttribute('href', '#main');
      await expect(link).not.toHaveAttribute('tabindex');
      await expectHidden(link);
    });

    await step('Shown when Tab reaches it, the first stop', async () => {
      await userEvent.tab();
      await expect(link).toHaveFocus();
      await expectShown(link);
      await expect(link.getBoundingClientRect().left).toBe(
        measureToken({ container: document.body, token: '--dy-space-xs' }),
      );
    });

    await step('Hidden again on blur', async () => {
      await userEvent.tab();
      await expect(
        canvas.getByRole('button', { name: 'In the main content' }),
      ).toHaveFocus();
      await expectHidden(link);
    });
  },
});

/**
 * Keyboard use: Tab reaches the link and Enter follows it. Focus moves to
 * `main`, the link hides, and the next Tab goes to the first control in the
 * main content.
 */
export const Keyboard = meta.story({
  tags: ['test-only'],
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: LABEL });
    await userEvent.tab();
    await expect(link).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(canvas.getByRole('main')).toHaveFocus());
    await expectHidden(link);

    await userEvent.tab();
    await expect(
      canvas.getByRole('button', { name: 'In the main content' }),
    ).toHaveFocus();
  },
});

/**
 * The link above a sticky header with a `z-index` of `1`, on a page that
 * scrolls. It's drawn on top of the header, and stays in the corner at any
 * scroll position.
 */
export const AboveStickyHeader = meta.story({
  tags: ['test-only'],
  render: () => (
    <>
      <SkipLink />
      <header
        style={{
          backgroundColor: 'var(--dy-color-surface-page)',
          insetBlockStart: 0,
          padding: 'var(--dy-space-l)',
          position: 'sticky',
          zIndex: 1,
        }}
      >
        Daniel Yuschick
      </header>
      <div style={{ blockSize: '200vh' }} />
    </>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: LABEL });
    const header = canvas.getByRole('banner');
    const expectOnTop = async () => {
      await expectShown(link);
      const linkRect = link.getBoundingClientRect();
      const headerRect = header.getBoundingClientRect();
      const centerBlock = linkRect.top + linkRect.height / 2;
      const centerInline = linkRect.left + linkRect.width / 2;

      // The header is really under the link, so the next check tests something.
      await expect(headerRect.top).toBeLessThan(centerBlock);
      await expect(headerRect.bottom).toBeGreaterThan(centerBlock);
      await expect(
        link.contains(document.elementFromPoint(centerInline, centerBlock)),
      ).toBe(true);
    };

    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expectOnTop();

    window.scrollTo(0, 200);
    await waitFor(() => expect(header.getBoundingClientRect().top).toBe(0));
    await expectOnTop();
    window.scrollTo(0, 0);
  },
});

/**
 * The root is a flex row of one Anchor, with no spacing of its own. It's out of
 * flow in both states, so it adds no gap to the column it's in, and showing it
 * moves nothing.
 */
export const Layout = meta.story({
  tags: ['test-only'],
  render: () => (
    <div
      data-column=""
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--dy-space-l)',
      }}
    >
      <SkipLink />
      <p>The first thing on the page.</p>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const link = canvas.getByRole('link', { name: LABEL });
    const root = readRoot(link);
    const text = canvas.getByText('The first thing on the page.');
    const column = canvasElement.querySelector('[data-column]');
    const read = (cssProperty: string) =>
      readStyle({ cssProperty, element: root });
    const expectUnmoved = async () => {
      await expect(text.getBoundingClientRect().top).toBe(
        column?.getBoundingClientRect().top,
      );
    };

    await expect(root.tagName).toBe('DIV');
    await expect(root).not.toHaveAttribute('role');
    await expect(root.children).toHaveLength(1);
    await expect(read('display')).toBe('flex');
    await expect(read('position')).toBe('fixed');
    for (const edge of [
      'block-end',
      'block-start',
      'inline-end',
      'inline-start',
    ]) {
      await expect(read(`padding-${edge}`)).toBe('0px');
      await expect(read(`margin-${edge}`)).toBe('0px');
    }
    await expectHidden(link);
    await expectUnmoved();

    await userEvent.tab();
    await expectShown(link);
    await expect(read('position')).toBe('fixed');
    await expectUnmoved();
  },
});

/**
 * Its own destination and label, for a page whose main content has another
 * `id`. The label is the accessible name, and Enter goes to that target.
 */
export const CustomTarget = meta.story({
  args: { children: 'Skip to results', href: '#results' },
  render: (args) => (
    <>
      <SkipLink {...args} />
      <section aria-label="Results" id="results" tabIndex={-1}>
        Twelve results.
      </section>
    </>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Skip to results' });
    await expect(link).toHaveAttribute('href', '#results');

    await userEvent.tab();
    await expectShown(link);
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(canvas.getByRole('region', { name: 'Results' })).toHaveFocus(),
    );
    await expectHidden(link);
  },
});

/**
 * With `as` set to a component, that component is the link. It gets the same
 * look, label and `href` as the native `<a>`, and hides and shows the same way.
 */
export const AsComponent = meta.story({
  args: { as: StandInLink },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: LABEL });

    await expect(link).toHaveAttribute('data-stand-in', 'true');
    await expect(link).toHaveAttribute('href', '#main');
    await expect(link).not.toHaveAttribute('as');
    await expect(link.className).toContain('anchor');
    await expectHidden(link);

    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expectShown(link);
  },
});

/**
 * A long label in a viewport 320px wide, with a reader's own text spacing on
 * top. It wraps, and its focus ring stays inside the viewport on every side.
 */
export const LongLabel = meta.story({
  tags: ['test-only'],
  args: { children: LONG_LABEL },
  globals: { viewport: { isRotated: false, value: 'mobile1' } },
  decorators: [
    (Story) => (
      <div data-text-spacing="true">
        <style>{TEXT_SPACING}</style>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const link = canvas.getByRole('link', { name: LONG_LABEL });
    const measure = (token: string) =>
      measureToken({ container: canvasElement, token });
    await expectHidden(link);

    await userEvent.tab();
    await expectShown(link);

    const viewportSize = document.documentElement.clientWidth;
    const linkRect = link.getBoundingClientRect();
    const ringSize =
      measure('--dy-space-2xs') + measure('--dy-border-width-focus');

    // The spacing reaches the label, and it's on more than one line.
    await expect(
      readStyle({
        cssProperty: 'letter-spacing',
        element: canvas.getByText(LONG_LABEL),
      }),
    ).not.toBe('normal');
    await expect(linkRect.height).toBeGreaterThan(
      2 * measure('--dy-size-component-s'),
    );
    await expect(linkRect.left - ringSize).toBeGreaterThanOrEqual(0);
    await expect(linkRect.top - ringSize).toBeGreaterThanOrEqual(0);
    await expect(linkRect.right + ringSize).toBeLessThanOrEqual(viewportSize);
    await expect(linkRect.right).toBeLessThanOrEqual(
      viewportSize - measure('--dy-space-xs'),
    );
    await expect(link.scrollWidth).toBeLessThanOrEqual(link.clientWidth);

    // The vitest run really is 320px wide. The Storybook UI may not be.
    if (getBrowserCommands()) {
      await expect(window.innerWidth).toBe(320);
    }
  },
});

/**
 * In a right-to-left page the link shows at the inline start, which is the
 * right edge of the viewport.
 */
export const RightToLeft = meta.story({
  tags: ['test-only'],
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const link = canvas.getByRole('link', { name: LABEL });

    await userEvent.tab();
    await expectShown(link);
    await expect(
      document.documentElement.clientWidth - link.getBoundingClientRect().right,
    ).toBeCloseTo(
      measureToken({ container: canvasElement, token: '--dy-space-xs' }),
      1,
    );
  },
});

/**
 * The link stays shown while it's pressed, even without focus. Safari takes
 * focus off a link when the mouse goes down on it, and the link has to be there
 * for the click to land.
 */
export const PressedWithoutFocus = meta.story({
  tags: ['test-only'],
  decorators: [
    (Story) => (
      <div data-pressed="">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: LABEL });
    await expectHidden(link);

    // Only a test run can force a pseudo-class.
    const commands = getBrowserCommands();
    if (commands) {
      const root = '[data-pressed] > div';
      await commands.forcePseudoState(root, ['active']);
      await expect(link).not.toHaveFocus();
      await expectShown(link);

      // Chromium doesn't restyle when the force is lifted, so nothing is
      // checked after it. Default checks that the link hides again.
      await commands.forcePseudoState(root, []);
    }
  },
});

const linkRef = createRef<HTMLAnchorElement>();

/**
 * `ref` and the native attributes reach the `<a>`, and the root `<div>` takes
 * nothing but its class.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  args: { onClick: fn() },
  argTypes: {
    onClick: createArgType({
      category: 'HTML Attributes',
      description: 'A native attribute, here to show that they pass through.',
      type: 'React.MouseEventHandler<HTMLAnchorElement>',
    }),
  },
  render: ({ onClick }) => (
    <SkipLink
      data-analytics="skip"
      id="skip"
      lang="en"
      onClick={onClick}
      ref={linkRef}
    />
  ),
  play: async ({ args, canvas }) => {
    const link = canvas.getByRole('link', { name: LABEL });

    await expect(linkRef.current).toBe(link);
    await expect(link).toHaveAttribute('data-analytics', 'skip');
    await expect(link).toHaveAttribute('id', 'skip');
    await expect(link).toHaveAttribute('lang', 'en');
    await expect(readRoot(link).getAttributeNames()).toEqual(['class']);

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

/**
 * The link as Figma draws it, focused and shown, compared with the rendered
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
          // The link is out of flow, so this keeps the page clear of it.
          <div
            data-conformance={key}
            key={key}
            style={{ minBlockSize: 'var(--dy-space-2xl)' }}
          >
            <SkipLink />
          </div>
        );
      })}
    </>
  ),
  play: async ({ canvasElement }) => {
    await expect(REJECTS_ANCHOR_PROPS).toBe(true);
    await expect(REJECTS_ATTRIBUTES).toBe(true);
    await expect(REJECTS_ELEMENT_LABEL).toBe(true);

    const link = within(canvasElement).getByRole('link', { name: LABEL });
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expectShown(link);

    const failures = await checkConformance({
      canvasElement,
      cases: CONFORMANCE_CASES,
    });
    if (failures) {
      await expect(failures).toEqual([]);
    }
  },
});
