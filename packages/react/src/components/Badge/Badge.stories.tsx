import {
  CONFORMANCE_BOX_FIELDS,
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
  readStyle,
} from '@package-internal/utils/storybook';
import facts from '@package-specs/badge/badge.facts.json';
import { expect, userEvent } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Typography } from '../Typography';
import { Badge } from './Badge';
import type { BadgeProps } from './Badge.types';

const BADGE_INTENTS = [
  'neutral',
  'notice',
  'attention',
  'positive',
  'negative',
] as const satisfies readonly NonNullable<BadgeProps['intent']>[];

// A label that says each status in words, because color never does it alone.
const INTENT_LABELS = {
  attention: 'Few seats left',
  negative: 'Cancelled',
  neutral: 'Design systems',
  notice: 'Online',
  positive: 'Confirmed',
} satisfies Record<NonNullable<BadgeProps['intent']>, string>;

const COLOR_SCHEMES = ['light', 'dark'] as const;
const PARENT_DISPLAYS = ['block', 'flex'] as const;

const TEXT = 'Design systems';
const LONG_TEXT =
  'Design systems that teams trust, built for every reader and every screen';
const LONG_WORD =
  'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz';

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: facts.payload,
  layers: {
    root: {
      fields: CONFORMANCE_BOX_FIELDS,
      // alignCounter, alignPrimary, itemSpacing and layoutMode: Figma's
      // horizontal auto layout has one child and no gap, so it's the element's
      // own box (Anatomy, D1).
      ignored: ['alignCounter', 'alignPrimary', 'itemSpacing', 'layoutMode'],
      part: 'root',
    },
    'root/0:Label': {
      fields: {},
      // The nested Typography instance collapses into the one element, which has
      // the pill's fill and padding, not the instance's empty ones (D1, D2).
      ignored: [
        'alignCounter',
        'alignPrimary',
        'fill',
        'itemSpacing',
        'layoutMode',
        'paddingBottom',
        'paddingLeft',
        'paddingRight',
        'paddingTop',
      ],
      part: 'root',
    },
    'root/0:Label/0:Label': {
      fields: CONFORMANCE_TEXT_FIELDS,
      // letterSpacing: Figma's unbound 0 takes its token from D4, checked by the
      // InsideUppercase story.
      // lineHeight: Figma's unbound value takes its token from D3, checked by
      // the Default story.
      // textStyle: no CSS equivalent; its bound tokens are checked here (D3).
      ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
      // The text layer collapses into the rendered element itself (D1).
      part: 'root',
    },
  },
});

// These only compile while `BadgeProps` rejects what would restyle a Badge, make
// it interactive or name it (D9), and any content besides a string (D8).
const REJECTS_ATTRIBUTES: Extract<
  keyof BadgeProps,
  | 'aria-label'
  | 'aria-labelledby'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'onClick'
  | 'role'
  | 'style'
  | 'tabIndex'
> extends never
  ? true
  : false = true;
const REJECTS_NODES: React.ReactElement extends BadgeProps['children']
  ? false
  : true = true;

const meta = preview.meta({
  title: 'Components/Badge',
  component: Badge,
  args: {
    children: TEXT,
  },
  argTypes: {
    children: createArgType({
      control: 'text',
      description:
        'The label, as plain text: one or two words in sentence case. Required.',
      type: 'string',
    }),
    intent: createArgType({
      defaultValue: 'neutral',
      description:
        'The meaning of the label. Keep `neutral` unless it really is a status, and let the words say the status too, because color never carries it alone. `neutral` loses its pill on a raised surface, which has the same fill.',
      options: BADGE_INTENTS,
      type: 'Intent',
    }),
    ref: createArgType({
      description: 'A ref to the rendered `<span>`.',
      type: 'React.Ref<HTMLSpanElement>',
    }),
    ...createAdditionalTableGroups({
      htmlAttributes:
        "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLSpanElement>, keyof React.DOMAttributes<HTMLSpanElement> | 'aria-label' | 'aria-labelledby' | 'role' | 'tabIndex'>",
    }),
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `A short static label on a filled pill, such as an article's topic or an item's status.

Use one or two words in sentence case. Keep the \`neutral\` intent unless the label really is a status. Color never carries a status alone, so the words have to say it: "Cancelled", not a red "Event". When a label needs context, put it in the sentence or heading beside it.

Badge isn't a control. For anything that navigates use Anchor, and for anything that acts use Button. Don't put anything only in \`title\`, which a keyboard can't reach.

Render a group of badges as a list. Badge has no margin, so the space between them comes from the list's \`gap\`.

Badge isn't a live region. When a status changes while the page is open, announce it with \`useAnnouncer\` rather than adding \`aria-live\` to the Badge.

\`neutral\` has the same fill as a raised surface, so on one the pill can't be seen and only its text shows.

\`\`\`tsx
import { Badge } from '@dy/react';

<Badge>Design systems</Badge>
<Badge intent="negative">Cancelled</Badge>
\`\`\``,
      },
    },
  },
});

/**
 * Badge in its bare minimum use and default state: one `<span>` holding its
 * text, with the `neutral` intent and no role, name or `tabindex`. It's as tall
 * as its own line of text, at a line height of 1.5, plus its padding and border.
 */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const root = canvas.getByText(TEXT);

    await expect(REJECTS_ATTRIBUTES).toBe(true);
    await expect(REJECTS_NODES).toBe(true);
    await expect(root.tagName).toBe('SPAN');
    await expect(root.children).toHaveLength(0);
    for (const attribute of ['role', 'aria-label', 'tabindex']) {
      await expect(root).not.toHaveAttribute(attribute);
    }
    await expect(readStyle({ cssProperty: 'display', element: root })).toBe(
      'inline-block',
    );
    await expect(
      Number.parseFloat(
        readStyle({ cssProperty: 'line-height', element: root }),
      ) /
        Number.parseFloat(
          readStyle({ cssProperty: 'font-size', element: root }),
        ),
    ).toBeCloseTo(1.5, 2);
    await expect(root.getBoundingClientRect().height).toBeCloseTo(
      measureBlockSize({ content: root, element: root }),
      1,
    );
  },
});

/**
 * Every intent, in light and dark mode, with words that say the status. Each has
 * its own fill and its own text color in both modes, and axe checks the text's
 * contrast on it.
 */
export const Intents = meta.story({
  render: () => (
    <div style={{ display: 'grid' }}>
      {COLOR_SCHEMES.map((colorScheme) => (
        <div
          key={colorScheme}
          style={{
            backgroundColor: 'var(--dy-color-surface-page)',
            colorScheme,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--dy-space-s)',
            padding: 'var(--dy-space-m)',
          }}
        >
          {BADGE_INTENTS.map((intent) => (
            <Badge
              key={intent}
              data-testid={`${colorScheme}-${intent}`}
              intent={intent}
            >
              {INTENT_LABELS[intent]}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const cssProperty of ['background-color', 'color']) {
      const values = COLOR_SCHEMES.flatMap((colorScheme) =>
        BADGE_INTENTS.map((intent) =>
          readStyle({
            cssProperty,
            element: canvas.getByTestId(`${colorScheme}-${intent}`),
          }),
        ),
      );

      await expect(new Set(values).size).toBe(
        COLOR_SCHEMES.length * BADGE_INTENTS.length,
      );
    }
  },
});

/**
 * A group of badges is a list, so assistive technology says how many there are.
 * The space between them is the list's own.
 */
export const List = meta.story({
  render: () => (
    <ul
      aria-label="Topics"
      role="list"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--dy-space-xs)' }}
    >
      {['Accessibility', 'CSS', 'Design systems'].map((topic) => (
        <li key={topic}>
          <Badge>{topic}</Badge>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('list', { name: 'Topics' })).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
    await expect(
      readStyle({ cssProperty: 'margin', element: canvas.getByText('CSS') }),
    ).toBe('0px');
  },
});

/**
 * In a sentence, a Badge aligns on the baseline, so its words line up with the
 * words around it. The pill makes its own line a little taller (D11).
 */
export const InSentence = meta.story({
  render: () => (
    <Typography>
      The October workshop is{' '}
      <Badge data-testid="root" intent="negative">
        Cancelled
      </Badge>{' '}
      and tickets are refunded.
    </Typography>
  ),
  play: async ({ canvas }) => {
    await expect(
      readStyle({
        cssProperty: 'vertical-align',
        element: canvas.getByTestId('root'),
      }),
    ).toBe('baseline');
  },
});

/**
 * Inside large uppercase text, a Badge keeps its own type: its size, letter
 * spacing, casing and height are the same as a Badge's on its own (D4).
 */
export const InsideUppercase = meta.story({
  tags: ['test-only'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      <Typography casing="uppercase" size="l">
        Topic <Badge data-testid="nested">{TEXT}</Badge>
      </Typography>
      <div>
        <Badge data-testid="alone">{TEXT}</Badge>
      </div>
      <p
        data-testid="probe"
        style={{
          fontSize: 'var(--dy-font-size-body-s)',
          letterSpacing: 'calc(var(--dy-font-letter-spacing-none) * 1em)',
        }}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const nested = canvas.getByTestId('nested');
    const alone = canvas.getByTestId('alone');

    for (const cssProperty of [
      'font-size',
      'letter-spacing',
      'line-height',
      'text-transform',
    ]) {
      await expect(readStyle({ cssProperty, element: nested })).toBe(
        readStyle({ cssProperty, element: alone }),
      );
    }
    await expect(
      readStyle({ cssProperty: 'text-transform', element: nested }),
    ).toBe('none');
    await expect(
      readStyle({ cssProperty: 'letter-spacing', element: nested }),
    ).toBe(
      readStyle({
        cssProperty: 'letter-spacing',
        element: canvas.getByTestId('probe'),
      }),
    );
    await expect(nested.getBoundingClientRect().height).toBeCloseTo(
      alone.getBoundingClientRect().height,
      1,
    );
  },
});

/**
 * A Badge isn't focusable. Tab moves from the button before it to the button
 * after it.
 */
export const NotFocusable = meta.story({
  tags: ['test-only'],
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-s)' }}>
      <button type="button">Before</button>
      <Badge>{TEXT}</Badge>
      <button type="button">After</button>
    </div>
  ),
  play: async ({ canvas }) => {
    canvas.getByRole('button', { name: 'Before' }).focus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
  },
});

/**
 * Other native attributes, such as `id`, `lang`, `title` and
 * `aria-describedby`, reach the `<span>`. A label in another language takes
 * `lang` here.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  render: () => (
    <>
      <Badge
        aria-describedby="badge-description"
        data-testid="root"
        id="topic"
        lang="fi"
        title="Topic"
      >
        Saavutettavuus
      </Badge>
      <p id="badge-description">Accessibility, in Finnish</p>
    </>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('root');

    await expect(root).toHaveAttribute('id', 'topic');
    await expect(root).toHaveAttribute('lang', 'fi');
    await expect(root).toHaveAttribute('title', 'Topic');
    await expect(root).toHaveAttribute('aria-describedby', 'badge-description');
  },
});

/**
 * A ref given to Badge reaches the `<span>`.
 */
export const ForwardedRef = meta.story({
  tags: ['test-only'],
  render: () => {
    const badgeRef = (element: HTMLSpanElement | null) => {
      element?.setAttribute('data-ref-attached', 'true');
    };
    return <Badge ref={badgeRef}>{TEXT}</Badge>;
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(TEXT)).toHaveAttribute(
      'data-ref-attached',
      'true',
    );
  },
});

/**
 * The pill has a border that's transparent until forced colors replace its fill.
 * Then the border becomes a visible system color, so the pill keeps an edge.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  play: async ({ canvas }) => {
    const root = canvas.getByText(TEXT);
    const readBorderColor = () =>
      readStyle({ cssProperty: 'border-block-start-color', element: root });

    await expect(
      readStyle({ cssProperty: 'border-block-start-style', element: root }),
    ).toBe('solid');

    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    await expect(readBorderColor()).toBe(TRANSPARENT);
    await commands.emulateMedia({ forcedColors: 'active' });
    try {
      await expect(readBorderColor()).not.toBe(TRANSPARENT);
    } finally {
      await commands.emulateMedia({ forcedColors: null });
    }
  },
});

/**
 * When the root font size doubles, the text grows and the pill grows with it.
 */
export const TextResize = meta.story({
  tags: ['test-only'],
  play: async ({ canvas }) => {
    const root = canvas.getByText(TEXT);
    const measure = () => ({
      blockSize: root.getBoundingClientRect().height,
      fontSize: Number.parseFloat(
        readStyle({ cssProperty: 'font-size', element: root }),
      ),
      inlineSize: root.getBoundingClientRect().width,
    });
    const rootStyle = document.documentElement.style;
    const originalFontSize = rootStyle.fontSize;
    const before = measure();
    const defaultFontSize = Number.parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    );

    rootStyle.fontSize = `${String(defaultFontSize * 2)}px`;
    try {
      const after = measure();

      await expect(after.fontSize).toBeGreaterThan(before.fontSize);
      await expect(after.blockSize).toBeGreaterThan(before.blockSize);
      await expect(after.inlineSize).toBeGreaterThan(before.inlineSize);
      // Still as tall as its larger line of text, its padding and its border.
      await expect(after.blockSize).toBeCloseTo(
        measureBlockSize({ content: root, element: root }),
        1,
      );
    } finally {
      rootStyle.fontSize = originalFontSize;
    }
  },
});

/**
 * In a 320px container, with the WCAG 1.4.12 text-spacing overrides applied, a
 * label of several words and one long word both wrap inside the pill, in a block
 * and in a flex parent. Nothing overflows or is clipped (D6). A label this long
 * is a mistake in real use: keep to one or two words.
 */
export const Reflow = meta.story({
  tags: ['test-only'],
  render: () => (
    <div
      data-testid="container"
      data-text-spacing="true"
      style={{
        display: 'grid',
        gap: 'var(--dy-space-m)',
        gridTemplateColumns: 'minmax(0, 1fr)',
        inlineSize: '320px',
      }}
    >
      {PARENT_DISPLAYS.flatMap((display) =>
        [LONG_TEXT, LONG_WORD].map((label) => (
          <div key={`${display}-${label}`} style={{ display }}>
            <Badge>{label}</Badge>
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    const container = canvas.getByTestId('container');
    // WCAG 1.4.12's overrides, applied the way a user style sheet would. Its
    // fourth, paragraph spacing, has no paragraph to apply to here.
    const textSpacing = document.createElement('style');
    textSpacing.textContent = `[data-text-spacing="true"] * {
  letter-spacing: 0.12em !important;
  line-height: 1.5 !important;
  word-spacing: 0.16em !important;
}`;
    document.head.append(textSpacing);

    try {
      for (const label of [LONG_TEXT, LONG_WORD]) {
        const badges = canvas.getAllByText(label);

        await expect(badges).toHaveLength(PARENT_DISPLAYS.length);
        for (const root of badges) {
          const { height, right } = root.getBoundingClientRect();

          await expect(right).toBeLessThanOrEqual(
            container.getBoundingClientRect().right,
          );
          await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
          await expect(
            readStyle({ cssProperty: 'overflow', element: root }),
          ).toBe('visible');
          // It wrapped: the pill is taller than one line of its text.
          await expect(height).toBeGreaterThan(
            measureBlockSize({ content: root, element: root }),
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
 * proves which tokens render where. Layout, nesting and behavior rest on the
 * other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--dy-space-xs)' }}>
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        return (
          <Badge
            key={key}
            data-conformance={key}
            intent={getConformanceAxis({
              axes,
              name: 'intent',
              options: BADGE_INTENTS,
            })}
          >
            Accessibility
          </Badge>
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
