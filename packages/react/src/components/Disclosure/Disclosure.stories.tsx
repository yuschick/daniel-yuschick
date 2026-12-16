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
  withControlledArg,
} from '@package-internal/utils/storybook';
import type { ConformanceLayers } from '@package-internal/utils/storybook';
import facts from '@package-specs/disclosure/disclosure.facts.json';
import { createRef, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Button } from '../Button';
import { Disclosure } from './Disclosure';
import type { DisclosureProps } from './Disclosure.types';
import { useDisclosure } from './useDisclosure';
import type { UseDisclosureReturn } from './useDisclosure';

const TRANSPARENT = 'rgba(0, 0, 0, 0)';
const COLOR_SCHEMES = ['light', 'dark'] as const;
const OPEN_STATES = ['false', 'true'] as const;

/** The type Disclosure extends, for the props table (TS-01, D9, D10). */
const HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.DetailsHTMLAttributes<HTMLDetailsElement>, 'aria-label' | 'aria-labelledby' | 'children' | 'dangerouslySetInnerHTML' | 'name' | 'open' | 'role' | 'tabIndex'>";

const LABEL = 'TL;DR';
const PANEL = <p>Posti moved to one design system, in two years.</p>;

/**
 * The text spacing a reader can set, at WCAG 1.4.12's values. It's scoped to
 * one story's container, because every story shares the Documentation page.
 */
const TEXT_SPACING =
  '[data-text-spacing="true"] * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } [data-text-spacing="true"] p { margin-block-end: 2em !important; }';

/** The first Disclosure in a scope, and the elements it renders. */
const readDisclosure = (scope: ParentNode) => {
  const root = scope.querySelector('details');
  if (!root) {
    throw new Error('Expected a <details>.');
  }
  const summary = readElement({ node: root.querySelector(':scope > summary') });
  return {
    chevron: readElement({ node: summary.firstElementChild }),
    label: readElement({ node: summary.lastElementChild }),
    panel: readElement({ node: root.querySelector(':scope > div') }),
    root,
    summary,
  };
};

const readByTestId = ({
  canvasElement,
  testId,
}: {
  canvasElement: HTMLElement;
  testId: string;
}) =>
  readDisclosure(
    readElement({
      node: within(canvasElement).getByTestId(testId).parentElement,
    }),
  );

/** The chevron's turn. It waits, because the turn can be animated. */
const expectTurn = async ({
  chevron,
  turn,
}: {
  chevron: HTMLElement;
  turn: '0deg' | '90deg';
}) => {
  await waitFor(() =>
    expect(readStyle({ cssProperty: 'rotate', element: chevron })).toBe(turn),
  );
};

/** The one call `onIsOpenChange` gets for one change, once its event arrives. */
const expectCalledOnce = async ({
  callback,
  isOpen,
}: {
  callback: DisclosureProps['onIsOpenChange'];
  isOpen: boolean;
}) => {
  await waitFor(() => expect(callback).toHaveBeenCalledTimes(1));
  await expect(callback).toHaveBeenLastCalledWith(isOpen);
};

/**
 * The parts of a resting variant, from the `<details>`, and of a hovered or
 * focused one, from the `<summary>`, which is what has those states.
 */
const REST_PARTS = {
  chevron: ':scope > summary > span:first-child',
  glyph: ':scope > summary > span:first-child svg',
  label: ':scope > summary > span:last-child',
  summary: ':scope > summary',
  vector: ':scope > summary > span:first-child svg > :first-child',
};
const STATE_PARTS = {
  chevron: ':scope > span:first-child',
  glyph: ':scope > span:first-child svg',
  label: ':scope > span:last-child',
  summary: 'root',
  vector: ':scope > span:first-child svg > :first-child',
};

/** Figma's auto-layout, which the Layout story checks by what it renders (Anatomy). */
const AUTO_LAYOUT = ['alignCounter', 'alignPrimary', 'layoutMode'];
const PADDING = ['paddingBottom', 'paddingLeft', 'paddingRight', 'paddingTop'];

const SUMMARY_LAYER = {
  fields: { itemSpacing: 'column-gap' },
  // The paddings: Figma's zeros. The summary's own padding makes the overhang,
  // and its margin takes it back, checked by the Layout story (D3).
  ignored: [...AUTO_LAYOUT, ...PADDING],
  part: REST_PARTS.summary,
};

const CHEVRON_LAYER = {
  fields: {
    fill: CONFORMANCE_BOX_FIELDS.fill,
    height: 'block-size',
    width: 'inline-size',
  },
  none: { fill: CONFORMANCE_BOX_NONE.fill },
  part: REST_PARTS.chevron,
};

const GLYPH_LAYER = {
  fields: { fill: 'fill' },
  // height and width: the Icon's own geometry (D5).
  ignored: ['height', 'width'],
  none: { fill: 'none' },
  part: REST_PARTS.glyph,
};

const VECTOR_LAYER = {
  fields: { fill: 'fill', stroke: 'stroke' },
  // height and width: path data in the Icon's viewBox (D5).
  ignored: ['height', 'width'],
  none: { fill: 'none' },
  part: REST_PARTS.vector,
};

const LABEL_LAYER = {
  fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
  // itemSpacing and the paddings: zeros in Typography's own layout (D6).
  ignored: [...AUTO_LAYOUT, ...PADDING, 'itemSpacing'],
  none: { fill: CONFORMANCE_BOX_NONE.fill },
  part: REST_PARTS.label,
};

const LABEL_TEXT_LAYER = {
  fields: CONFORMANCE_TEXT_FIELDS,
  // Typography settles these (D6).
  ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
  part: REST_PARTS.label,
};

const CONTENT_LAYER = {
  axes: { open: 'true' },
  fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
  // itemSpacing and the paddings: Figma's zeros. The space above the panel is
  // the root's itemSpacing, checked by the Layout story (Anatomy).
  ignored: [...AUTO_LAYOUT, ...PADDING, 'itemSpacing'],
  none: { fill: CONFORMANCE_BOX_NONE.fill },
  part: ':scope > div',
};

// Every field: Figma's sample content, which the consumer brings (D2).
const SAMPLE_LAYER = {
  axes: { open: 'true' },
  fields: {},
  ignored: [...AUTO_LAYOUT, ...PADDING, 'fill', 'itemSpacing'],
  part: ':scope > div',
};
const SAMPLE_TEXT_LAYER = {
  axes: { open: 'true' },
  fields: {},
  ignored: [
    'fill',
    'fontFamily',
    'fontSize',
    'fontStyle',
    'letterSpacing',
    'lineHeight',
    'textStyle',
  ],
  part: ':scope > div',
};

const FOCUS_RING_LAYER = {
  fields: { stroke: 'outline-color', strokeWidth: 'outline-width' },
  // fill: the ring is the summary's outline, which has no fill.
  // radius: the outline follows the summary's border-radius (Out of scope).
  // x and y: the overhang and the offset, checked by FocusRing (D3).
  ignored: ['fill', 'radius', 'x', 'y'],
  part: STATE_PARTS.summary,
  state: 'focus',
};

/**
 * Figma draws the summary's parts once per position in the frame: `0:Summary`
 * at rest and focused, and `1:Summary` after the hover fill.
 */
const CONFORMANCE_LAYERS: ConformanceLayers = {
  root: {
    fields: {
      fill: CONFORMANCE_BOX_FIELDS.fill,
      paddingBottom: CONFORMANCE_BOX_FIELDS.paddingBottom,
      paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
      paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
      paddingTop: CONFORMANCE_BOX_FIELDS.paddingTop,
    },
    // itemSpacing: the panel's padding and not a gap, checked by the Layout
    // story (Anatomy).
    // width: the drawing's, since the root fills its container (D2).
    ignored: [...AUTO_LAYOUT, 'itemSpacing', 'width'],
    none: { fill: CONFORMANCE_BOX_NONE.fill },
    part: 'root',
  },
  'root/0:Summary (summary)': {
    ...SUMMARY_LAYER,
    fields: { ...SUMMARY_LAYER.fields, fill: CONFORMANCE_BOX_FIELDS.fill },
    none: { fill: CONFORMANCE_BOX_NONE.fill },
  },
  'root/0:Summary (summary)/0:Chevron (aria-hidden)': CHEVRON_LAYER,
  'root/0:Summary (summary)/0:Chevron (aria-hidden)/0:Glyph': GLYPH_LAYER,
  'root/0:Summary (summary)/0:Chevron (aria-hidden)/0:Glyph/0:Vector':
    VECTOR_LAYER,
  'root/0:Summary (summary)/0:Chevron (aria-hidden)/0:chevron-down': {
    ...GLYPH_LAYER,
    axes: { open: 'true' },
  },
  'root/0:Summary (summary)/0:Chevron (aria-hidden)/0:chevron-down/0:Vector': {
    ...VECTOR_LAYER,
    axes: { open: 'true' },
  },
  'root/0:Summary (summary)/1:Label': LABEL_LAYER,
  'root/0:Summary (summary)/1:Label/0:Label': LABEL_TEXT_LAYER,
  'root/1:Content': CONTENT_LAYER,
  'root/1:Content/0:Typography': SAMPLE_LAYER,
  'root/1:Content/0:Typography/0:Label': SAMPLE_TEXT_LAYER,
  'root/0:Hover fill (background, -2xs block, -xs inline)': {
    fields: {
      fill: CONFORMANCE_BOX_FIELDS.fill,
      radius: CONFORMANCE_BOX_FIELDS.radius,
    },
    // x and y: the summary's overhang, checked by the Layout story (D3).
    ignored: ['x', 'y'],
    part: STATE_PARTS.summary,
    state: 'hover',
  },
  'root/1:Summary (summary)': {
    ...SUMMARY_LAYER,
    part: STATE_PARTS.summary,
    // fill: Figma's `none` sits over the hover fill, which is the summary's
    // own background, checked by the layer above (D3).
    ignored: [...SUMMARY_LAYER.ignored, 'fill'],
    state: 'hover',
  },
  'root/1:Summary (summary)/0:Chevron (aria-hidden)': {
    ...CHEVRON_LAYER,
    part: STATE_PARTS.chevron,
    state: 'hover',
  },
  'root/1:Summary (summary)/0:Chevron (aria-hidden)/0:Glyph': {
    ...GLYPH_LAYER,
    part: STATE_PARTS.glyph,
    state: 'hover',
  },
  'root/1:Summary (summary)/0:Chevron (aria-hidden)/0:Glyph/0:Vector': {
    ...VECTOR_LAYER,
    part: STATE_PARTS.vector,
    state: 'hover',
  },
  'root/1:Summary (summary)/0:Chevron (aria-hidden)/0:chevron-down': {
    ...GLYPH_LAYER,
    part: STATE_PARTS.glyph,
    axes: { open: 'true' },
    state: 'hover',
  },
  'root/1:Summary (summary)/0:Chevron (aria-hidden)/0:chevron-down/0:Vector': {
    ...VECTOR_LAYER,
    part: STATE_PARTS.vector,
    axes: { open: 'true' },
    state: 'hover',
  },
  'root/1:Summary (summary)/1:Label': {
    ...LABEL_LAYER,
    part: STATE_PARTS.label,
    state: 'hover',
  },
  'root/1:Summary (summary)/1:Label/0:Label': {
    ...LABEL_TEXT_LAYER,
    part: STATE_PARTS.label,
    state: 'hover',
  },
  'root/2:Content': {
    ...CONTENT_LAYER,
    fields: {},
    // fill: the panel has no state of its own, so `1:Content` checks it.
    ignored: [...CONTENT_LAYER.ignored, 'fill'],
  },
  'root/2:Content/0:Typography': SAMPLE_LAYER,
  'root/2:Content/0:Typography/0:Label': SAMPLE_TEXT_LAYER,
  'root/1:Focus ring': FOCUS_RING_LAYER,
  'root/2:Focus ring': { ...FOCUS_RING_LAYER, axes: { open: 'true' } },
};

const CONFORMANCE_CASES = deriveConformanceCases({
  // Only the variant axes have a default: the slot property is `children`.
  facts: {
    ...facts.payload,
    properties: {
      open: facts.payload.properties.open,
      state: facts.payload.properties.state,
    },
  },
  layers: CONFORMANCE_LAYERS,
});

interface RequiredProps {
  children: React.ReactNode;
  summaryText: string;
}
interface BothStatesProps extends RequiredProps {
  defaultIsOpen: boolean;
  isOpen: boolean;
}
interface StoreProps extends RequiredProps {
  store: UseDisclosureReturn;
}
interface StoreAndIsOpenProps extends StoreProps {
  isOpen: boolean;
}
interface StoreAndDefaultIsOpenProps extends StoreProps {
  defaultIsOpen: boolean;
}
interface StoreAndOnIsOpenChangeProps extends StoreProps {
  onIsOpenChange: (isOpen: boolean) => void;
}
interface UnlabeledProps {
  children: React.ReactNode;
}
interface ElementLabelProps {
  children: React.ReactNode;
  summaryText: React.ReactElement;
}

// These only compile while the types reject two states at once, a store beside
// its own state, a missing or non-string label, and the attributes Disclosure
// owns or removes (TS-01, TS-08, D1, D9, D10). The first two accept what the
// others add to, so a rejection below is about the prop it names.
const ACCEPTS_REQUIRED: RequiredProps extends DisclosureProps ? true : false =
  true;
const ACCEPTS_STORE: StoreProps extends DisclosureProps ? true : false = true;
const REJECTS_BOTH_STATES: BothStatesProps extends DisclosureProps
  ? false
  : true = true;
const REJECTS_STORE_AND_IS_OPEN: StoreAndIsOpenProps extends DisclosureProps
  ? false
  : true = true;
const REJECTS_STORE_AND_DEFAULT: StoreAndDefaultIsOpenProps extends DisclosureProps
  ? false
  : true = true;
const REJECTS_STORE_AND_CALLBACK: StoreAndOnIsOpenChangeProps extends DisclosureProps
  ? false
  : true = true;
const REJECTS_UNLABELED: UnlabeledProps extends DisclosureProps ? false : true =
  true;
const REJECTS_ELEMENT_LABEL: ElementLabelProps extends DisclosureProps
  ? false
  : true = true;
const REJECTS_ATTRIBUTES: Extract<
  keyof DisclosureProps,
  | 'aria-label'
  | 'aria-labelledby'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'name'
  | 'open'
  | 'role'
  | 'style'
  | 'tabIndex'
> extends never
  ? true
  : false = true;

const meta = preview.meta({
  title: 'Components/Disclosure',
  component: Disclosure,
  args: {
    children: PANEL,
    onIsOpenChange: fn(),
    summaryText: LABEL,
  },
  argTypes: {
    children: createArgType({
      description:
        'What the panel holds: any elements. It’s in the document while closed too, so find-in-page can reach it. Required.',
      type: 'React.ReactNode',
    }),
    defaultIsOpen: createArgType({
      control: 'boolean',
      defaultValue: 'false',
      description:
        'Whether the panel starts open, uncontrolled. Can’t be set with `isOpen` or `store`.',
      type: 'boolean',
    }),
    isOpen: createArgType({
      control: 'boolean',
      description:
        'Whether the panel is open, controlled. Can’t be set with `defaultIsOpen` or `store`.',
      type: 'boolean',
    }),
    onIsOpenChange: createArgType({
      description:
        'Called with the next state once for each time the panel opens or closes, whatever did it: a click, a key, find-in-page or your own code. Fires controlled and uncontrolled. With a `store`, pass it to `useDisclosure` instead.',
      type: '(isOpen: boolean) => void',
    }),
    ref: createArgType({
      description: 'A ref to the `<details>`.',
      type: 'React.Ref<HTMLDetailsElement>',
    }),
    store: createArgType({
      description:
        'A store from `useDisclosure`, which takes precedence over local state, so code elsewhere can open and close the panel.',
      type: 'UseDisclosureReturn',
    }),
    summaryAriaLabel: createArgType({
      control: 'text',
      description:
        'The summary’s accessible name, for a label that repeats on the page. It has to contain `summaryText`, or it throws in development, and best starts with it: "TL;DR: Posti". Without it, the visible label is the name.',
      type: 'string',
    }),
    summaryText: createArgType({
      control: 'text',
      description:
        'The visible label, as plain text. An empty one throws in development. Required.',
      type: 'string',
    }),
    ...createAdditionalTableGroups({ htmlAttributes: HTML_ATTRIBUTES }),
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `A heading-like control that shows and hides a panel, for detail that some readers want and most can skip, such as a TL;DR. It's a native \`<details>\` and \`<summary>\`, so the browser gives it its keyboard support, its expanded state and its toggling, which all work before the page's JavaScript loads.

Open state is uncontrolled with \`defaultIsOpen\`, controlled with \`isOpen\`, or held in a store from \`useDisclosure\`.

\`\`\`tsx
import { Button, Disclosure, useDisclosure } from '@dy/react';

<Disclosure summaryText="TL;DR" summaryAriaLabel="TL;DR: Posti">
  <ul>…</ul>
</Disclosure>;

// Opened from elsewhere on the page
const disclosure = useDisclosure();

<Button onClick={disclosure.open}>Show the summary</Button>
<Disclosure store={disclosure} summaryText="TL;DR">
  <ul>…</ul>
</Disclosure>;
\`\`\`

**When to use it.** Never hide something the reader has to see. For a menu, or a panel over the page, use Popover. Disclosures in a row are independent: opening one leaves the others alone.

**Naming it.** \`summaryText\` is the name. When it repeats on a page, \`summaryAriaLabel\` gives each one a name of its own. It has to contain the visible text, and it's best to start with it, as in "TL;DR: Posti", so that someone using voice control can say what they see.

**Headings.** The summary is a control, and screen readers differ on whether they report a heading inside one, so it holds plain text only. A section that needs a heading gets a \`Heading\` above the Disclosure.

**Room around it.** The hover fill and the focus ring reach past the text, by up to 15px on the inline sides and 11px above and below it, while the text stays in line with the content around it. A container that clips needs that much padding. Leave at least \`--dy-space-m\`, 16px, between a Disclosure and any link, button, field or other Disclosure before or after it. It draws no border or divider, so the container adds one if it needs it.

**Knowing when it opens.** Use \`onIsOpenChange\`. The native \`onToggle\` and \`onClick\` also hear events from inside the panel, such as a nested Disclosure's. In the panel, content that can't wrap is yours to handle, with a ScrollRegion for example.`,
      },
    },
  },
});

/**
 * The Disclosure in its bare minimum use, closed: a label with a chevron that
 * points to the right. A click on it shows the panel and turns the chevron
 * down, and a second click hides it.
 */
export const Default = meta.story({
  // Setting `isOpen` makes it controlled, and a click still updates it.
  decorators: [
    withControlledArg({
      callbackName: 'onIsOpenChange',
      defaultName: 'defaultIsOpen',
      propName: 'isOpen',
    }),
  ],
  play: async ({ args, canvas, canvasElement }) => {
    const { chevron, root, summary } = readDisclosure(canvasElement);
    const content = canvas.getByText(/Posti moved/);

    await expect(root.open).toBe(false);
    await expect(content).not.toBeVisible();
    await expectTurn({ chevron, turn: '0deg' });

    await userEvent.click(summary);
    await expect(root.open).toBe(true);
    await expect(content).toBeVisible();
    await expectTurn({ chevron, turn: '90deg' });
    await waitFor(() =>
      expect(args.onIsOpenChange).toHaveBeenLastCalledWith(true),
    );

    await userEvent.click(summary);
    await expect(root.open).toBe(false);
    await expect(content).not.toBeVisible();
    await expectTurn({ chevron, turn: '0deg' });
    await waitFor(() =>
      expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false),
    );
    await expect(args.onIsOpenChange).toHaveBeenCalledTimes(2);
  },
});

/**
 * The elements and their native semantics. The `<summary>` is the first child
 * and the only control, and nothing sets a role, an ARIA state or a tab stop.
 * The chevron is hidden from assistive technology, and the panel is in the
 * document while closed.
 */
export const Semantics = meta.story({
  tags: ['test-only'],
  play: async ({ canvasElement }) => {
    const { chevron, label, panel, root, summary } =
      readDisclosure(canvasElement);

    await expect(root.firstElementChild).toBe(summary);
    await expect(root.children).toHaveLength(2);
    await expect(root.querySelectorAll('button')).toHaveLength(0);
    for (const element of [root, summary, panel]) {
      for (const attribute of [
        'aria-controls',
        'aria-expanded',
        'aria-label',
        'role',
        'tabindex',
      ]) {
        await expect(element).not.toHaveAttribute(attribute);
      }
    }
    await expect(label.tagName).toBe('SPAN');
    await expect(label).toHaveTextContent(LABEL);
    await expect(chevron.firstElementChild).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    await expect(panel).toHaveTextContent('Posti moved');
  },
});

/**
 * The keyboard: Tab reaches the summary, Enter shows the panel and Space hides
 * it, with focus staying on the summary. The browser does all of it.
 */
export const Keyboard = meta.story({
  tags: ['test-only'],
  play: async ({ args, canvasElement, step }) => {
    const { root, summary } = readDisclosure(canvasElement);

    await step('Tab reaches the summary by its name', async () => {
      await userEvent.tab();
      await expect(summary).toHaveFocus();
      await expect(summary).toHaveAccessibleName(LABEL);
    });

    // The browser toggles only for trusted input, which only a test run has.
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    await step('Enter shows the panel', async () => {
      await commands.pressKey('Enter');
      await waitFor(() => expect(root.open).toBe(true));
      await waitFor(() =>
        expect(args.onIsOpenChange).toHaveBeenLastCalledWith(true),
      );
      await expect(summary).toHaveFocus();
    });

    await step('Space hides it', async () => {
      await commands.pressKey('Space');
      await waitFor(() => expect(root.open).toBe(false));
      await waitFor(() =>
        expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false),
      );
      await expect(summary).toHaveFocus();
    });
    await expect(args.onIsOpenChange).toHaveBeenCalledTimes(2);
  },
});

/**
 * Open from the start with `defaultIsOpen`, in the server's HTML too, so it's
 * open before any JavaScript runs. Starting open isn't a change, so
 * `onIsOpenChange` doesn't fire until a click closes it.
 */
export const StartsOpen = meta.story({
  args: { defaultIsOpen: true },
  play: async ({ args, canvasElement }) => {
    const server = document.createElement('div');
    server.innerHTML = renderToString(
      <Disclosure defaultIsOpen summaryText={LABEL}>
        {PANEL}
      </Disclosure>,
    );
    await expect(readDisclosure(server).root.open).toBe(true);

    const { root, summary } = readDisclosure(canvasElement);
    await expect(root.open).toBe(true);
    await expect(args.onIsOpenChange).not.toHaveBeenCalled();

    await userEvent.click(summary);
    await expectCalledOnce({ callback: args.onIsOpenChange, isOpen: false });
    await expect(root.open).toBe(false);
  },
});

/**
 * Controlled: the panel follows the parent's `isOpen`. A button elsewhere
 * opens it, and a click on the summary asks the parent to close it through
 * `onIsOpenChange`.
 */
export const Controlled = meta.story({
  render: function Controlled(args) {
    const [isOpen, setIsOpen] = useState(false);
    return (
      <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
          }}
        >
          Open it
        </button>
        <Disclosure
          isOpen={isOpen}
          onIsOpenChange={(nextIsOpen) => {
            args.onIsOpenChange(nextIsOpen);
            setIsOpen(nextIsOpen);
          }}
          summaryText={LABEL}
        >
          {PANEL}
        </Disclosure>
      </div>
    );
  },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(ACCEPTS_REQUIRED).toBe(true);
    await expect(REJECTS_BOTH_STATES).toBe(true);
    const { root, summary } = readDisclosure(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Open it' }));
    await waitFor(() => expect(root.open).toBe(true));
    // The parent made that change itself, so it isn't told about it.
    await expect(args.onIsOpenChange).not.toHaveBeenCalled();

    await userEvent.click(summary);
    await expectCalledOnce({ callback: args.onIsOpenChange, isOpen: false });
    await expect(root.open).toBe(false);
  },
});

/**
 * Controlled by a parent that keeps it closed. A click calls `onIsOpenChange`
 * once, and the panel goes back to closed, each time.
 */
export const ControlledStaysClosed = meta.story({
  tags: ['test-only'],
  args: { isOpen: false },
  play: async ({ args, canvasElement }) => {
    const { chevron, root, summary } = readDisclosure(canvasElement);

    for (const callCount of [1, 2]) {
      await userEvent.click(summary);
      await waitFor(() =>
        expect(args.onIsOpenChange).toHaveBeenCalledTimes(callCount),
      );
      await expect(args.onIsOpenChange).toHaveBeenLastCalledWith(true);
      await waitFor(() => expect(root.open).toBe(false));
      await expectTurn({ chevron, turn: '0deg' });
      await expect(args.onIsOpenChange).toHaveBeenCalledTimes(callCount);
    }
  },
});

/**
 * A store from `useDisclosure`, opened and closed by Buttons outside the
 * Disclosure. A click on the summary changes the same store, as the text
 * beside the Buttons shows.
 */
export const Store = meta.story({
  render: function Store(args) {
    const disclosure = useDisclosure({ onIsOpenChange: args.onIsOpenChange });
    return (
      <div
        style={{
          display: 'grid',
          gap: 'var(--dy-space-m)',
          justifyItems: 'start',
        }}
      >
        <Button onClick={disclosure.open}>Show the summary</Button>
        <Button onClick={disclosure.close}>Hide the summary</Button>
        <p>The store is {disclosure.isOpen ? 'open' : 'closed'}</p>
        <Disclosure store={disclosure} summaryText={LABEL}>
          {PANEL}
        </Disclosure>
      </div>
    );
  },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(ACCEPTS_STORE).toBe(true);
    await expect(REJECTS_STORE_AND_IS_OPEN).toBe(true);
    await expect(REJECTS_STORE_AND_DEFAULT).toBe(true);
    await expect(REJECTS_STORE_AND_CALLBACK).toBe(true);
    const { root, summary } = readDisclosure(canvasElement);

    await userEvent.click(
      canvas.getByRole('button', { name: 'Show the summary' }),
    );
    await waitFor(() => expect(root.open).toBe(true));
    await userEvent.click(
      canvas.getByRole('button', { name: 'Hide the summary' }),
    );
    await waitFor(() => expect(root.open).toBe(false));

    await userEvent.click(summary);
    await expect(
      await canvas.findByText('The store is open'),
    ).toBeInTheDocument();
    await expect(root.open).toBe(true);
    await expect(args.onIsOpenChange).toHaveBeenCalledTimes(3);
  },
});

const openRef = createRef<HTMLDetailsElement>();

/**
 * Code that sets the element's own `open` through `ref`. The state hears about
 * it as it does about a click, so `onIsOpenChange` fires once for each change.
 */
export const OpenThroughRef = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <Disclosure
      onIsOpenChange={args.onIsOpenChange}
      ref={openRef}
      summaryText={LABEL}
    >
      {PANEL}
    </Disclosure>
  ),
  play: async ({ args, canvasElement }) => {
    const { chevron, root } = readDisclosure(canvasElement);
    await expect(openRef.current).toBe(root);

    root.open = true;
    await expectCalledOnce({ callback: args.onIsOpenChange, isOpen: true });
    await expect(root.open).toBe(true);
    await expectTurn({ chevron, turn: '90deg' });

    root.open = false;
    await waitFor(() =>
      expect(args.onIsOpenChange).toHaveBeenLastCalledWith(false),
    );
    await expect(root.open).toBe(false);
    await expect(args.onIsOpenChange).toHaveBeenCalledTimes(2);
  },
});

interface HydratedDisclosureProps {
  onIsOpenChange: (isOpen: boolean) => void;
  startsOpen: boolean;
}

/** A Disclosure and its state as text, which shows when React has rendered a change. */
const HydratedDisclosure = ({
  onIsOpenChange,
  startsOpen,
}: HydratedDisclosureProps) => {
  const disclosure = useDisclosure({
    defaultIsOpen: startsOpen,
    onIsOpenChange,
  });
  return (
    <>
      <p>The store is {disclosure.isOpen ? 'open' : 'closed'}</p>
      <Disclosure store={disclosure} summaryText={LABEL}>
        {PANEL}
      </Disclosure>
    </>
  );
};

/**
 * Two Disclosures from the server's HTML, one closed and one open, each
 * clicked before the page hydrates. Both keep what the reader did, and
 * `onIsOpenChange` reports it once.
 */
export const ToggledBeforeHydration = meta.story({
  tags: ['test-only'],
  render: () => (
    <div data-host="" style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      <div />
      <div />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const hosts = canvasElement.querySelectorAll('[data-host] > div');

    for (const [index, startsOpen] of [false, true].entries()) {
      await step(`It starts ${startsOpen ? 'open' : 'closed'}`, async () => {
        const host = readElement({ node: hosts[index] });
        const onIsOpenChange = fn();
        const tree = (
          <HydratedDisclosure
            onIsOpenChange={onIsOpenChange}
            startsOpen={startsOpen}
          />
        );
        host.innerHTML = renderToString(tree);
        const { root, summary } = readDisclosure(host);
        summary.click();
        await expect(root.open).toBe(!startsOpen);

        const reactRoot = hydrateRoot(host, tree);
        try {
          await expectCalledOnce({
            callback: onIsOpenChange,
            isOpen: !startsOpen,
          });
          await within(host).findByText(
            `The store is ${startsOpen ? 'closed' : 'open'}`,
          );
          await expect(root.open).toBe(!startsOpen);

          // The state took it, so the next click goes the other way.
          summary.click();
          await waitFor(() =>
            expect(onIsOpenChange).toHaveBeenLastCalledWith(startsOpen),
          );
          await expect(root.open).toBe(startsOpen);
          await expect(onIsOpenChange).toHaveBeenCalledTimes(2);
        } finally {
          reactRoot.unmount();
        }
      });
    }
  },
});

/**
 * The summary's bottom edge, which the next element sits over: the paragraph
 * after a closed Disclosure, and the panel of an open one. A click 2px above
 * the edge still reaches the summary and toggles the panel.
 */
export const BottomEdge = meta.story({
  tags: ['test-only'],
  render: () => (
    <>
      <Disclosure summaryText={LABEL}>{PANEL}</Disclosure>
      <p>The text right after it</p>
    </>
  ),
  play: async ({ canvasElement, step }) => {
    const { root, summary } = readDisclosure(canvasElement);

    for (const isOpen of [false, true]) {
      await step(`While ${isOpen ? 'open' : 'closed'}`, async () => {
        await expect(root.open).toBe(isOpen);
        const { bottom, left, width } = summary.getBoundingClientRect();
        const target = readElement({
          node: document.elementFromPoint(left + width / 2, bottom - 2),
        });
        await expect(target).toBe(summary);

        await userEvent.click(target);
        await waitFor(() => expect(root.open).toBe(!isOpen));
      });
    }
  },
});

/**
 * Two Disclosures with the same visible label. `summaryAriaLabel` gives each
 * summary a name of its own, which starts with the label.
 */
export const SummaryAriaLabel = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      <Disclosure
        data-testid="posti"
        summaryAriaLabel="TL;DR: Posti"
        summaryText={LABEL}
      >
        {PANEL}
      </Disclosure>
      <Disclosure
        data-testid="op"
        summaryAriaLabel="TL;DR: OP Financial Group"
        summaryText={LABEL}
      >
        <p>OP merged three libraries into one.</p>
      </Disclosure>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(REJECTS_UNLABELED).toBe(true);
    await expect(REJECTS_ELEMENT_LABEL).toBe(true);

    for (const [testId, name] of Object.entries({
      op: 'TL;DR: OP Financial Group',
      posti: 'TL;DR: Posti',
    })) {
      const root = canvas.getByTestId(testId);
      const summary = readElement({ node: root.querySelector('summary') });
      await expect(summary).toHaveAccessibleName(name);
      await expect(summary).toHaveTextContent(LABEL);
      await expect(root).not.toHaveAttribute('aria-label');
    }
  },
});

/**
 * Two Disclosures in a row are independent: opening the second leaves the
 * first one open.
 */
export const Independent = meta.story({
  tags: ['test-only'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      <Disclosure data-testid="first" summaryText="Key points">
        {PANEL}
      </Disclosure>
      <Disclosure data-testid="second" summaryText="Credits">
        <p>Designed and built by the design system team.</p>
      </Disclosure>
    </div>
  ),
  play: async ({ canvas }) => {
    const roots = ['first', 'second'].map((testId) =>
      canvas.getByTestId(testId),
    );

    for (const root of roots) {
      await userEvent.click(
        readElement({ node: root.querySelector('summary') }),
      );
    }
    for (const root of roots) {
      await waitFor(() => expect(root).toHaveProperty('open', true));
      await expect(root).not.toHaveAttribute('name');
    }
  },
});

const onInnerChange = fn();

/**
 * One Disclosure in another's panel. Each one's chevron and `onIsOpenChange`
 * follow only its own state: opening the outer one doesn't turn the inner
 * chevron, and opening the inner one doesn't reach the outer callback.
 */
export const Nested = meta.story({
  render: (args) => (
    <Disclosure onIsOpenChange={args.onIsOpenChange} summaryText="Key points">
      <Disclosure onIsOpenChange={onInnerChange} summaryText="The details">
        {PANEL}
      </Disclosure>
    </Disclosure>
  ),
  play: async ({ args, canvasElement }) => {
    onInnerChange.mockClear();
    const outer = readDisclosure(canvasElement);
    const inner = readDisclosure(outer.panel);

    await userEvent.click(outer.summary);
    await expectCalledOnce({ callback: args.onIsOpenChange, isOpen: true });
    await expectTurn({ chevron: outer.chevron, turn: '90deg' });
    await expectTurn({ chevron: inner.chevron, turn: '0deg' });
    await expect(onInnerChange).not.toHaveBeenCalled();

    await userEvent.click(inner.summary);
    await expectCalledOnce({ callback: onInnerChange, isOpen: true });
    await expectTurn({ chevron: inner.chevron, turn: '90deg' });
    await expect(outer.root.open).toBe(true);
    await expect(args.onIsOpenChange).toHaveBeenCalledTimes(1);
  },
});

/**
 * Where it sits. The chevron starts at the container's edge and the closed
 * Disclosure takes up only its label's line, though the summary reaches past
 * both. Open, the space above the panel is the panel's. Everything else is
 * zero, and the Disclosure fills its container.
 */
export const Layout = meta.story({
  tags: ['test-only'],
  render: () => (
    <>
      {[false, true].map((isOpen) => (
        <div
          key={String(isOpen)}
          style={{
            display: 'flow-root',
            marginBlockEnd: 'var(--dy-space-m)',
          }}
        >
          <Disclosure
            data-testid={isOpen ? 'open' : 'closed'}
            defaultIsOpen={isOpen}
            summaryText={LABEL}
          >
            {PANEL}
          </Disclosure>
        </div>
      ))}
    </>
  ),
  play: async ({ canvasElement, step }) => {
    const measure = (token: string) =>
      measureToken({ container: canvasElement, token });
    const border = measure('--dy-border-width-default');
    const blockOverhang = measure('--dy-space-2xs') + border;
    const inlineOverhang = measure('--dy-space-xs') + border;

    for (const testId of ['closed', 'open']) {
      await step(`The ${testId} one`, async () => {
        const { chevron, label, panel, root, summary } = readByTestId({
          canvasElement,
          testId,
        });
        const container = readElement({ node: root.parentElement });
        const containerRect = container.getBoundingClientRect();
        const chevronRect = chevron.getBoundingClientRect();
        const labelRect = label.getBoundingClientRect();
        const summaryRect = summary.getBoundingClientRect();

        await expect(readStyle({ cssProperty: 'display', element: root })).toBe(
          'block',
        );
        await expect(root.getBoundingClientRect().width).toBe(
          containerRect.width,
        );
        await expect(chevronRect.left).toBe(containerRect.left);
        await expect(labelRect.top).toBe(containerRect.top);
        await expect(labelRect.left - chevronRect.right).toBe(
          measure('--dy-space-xs'),
        );
        await expect(labelRect.left - summaryRect.left).toBe(
          inlineOverhang + chevronRect.width + measure('--dy-space-xs'),
        );
        await expect(containerRect.left - summaryRect.left).toBe(
          inlineOverhang,
        );
        await expect(summaryRect.right - containerRect.right).toBe(
          inlineOverhang,
        );
        await expect(containerRect.top - summaryRect.top).toBe(blockOverhang);
        await expect(summaryRect.bottom - labelRect.bottom).toBe(blockOverhang);
        // One line of text, its padding and the border: over the 24px minimum.
        await expect(summaryRect.height).toBe(34);

        const panelSpace =
          testId === 'open'
            ? measure('--dy-space-m') +
              readElement({ node: panel.firstElementChild }).offsetHeight
            : 0;
        await expect(containerRect.height).toBe(labelRect.height + panelSpace);
      });
    }
  },
});

/**
 * The pointer over the summary fills its background, and the text stays where
 * it is at rest. The pointer over the panel changes nothing.
 */
export const Hover = meta.story({
  tags: ['test-only'],
  args: { defaultIsOpen: true },
  play: async ({ canvasElement }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const { label, summary } = readDisclosure(canvasElement);
    const readFill = () =>
      readStyle({ cssProperty: 'background-color', element: summary });
    const restingRect = label.getBoundingClientRect();
    await expect(readFill()).toBe(TRANSPARENT);
    await expect(
      readStyle({ cssProperty: 'transition-duration', element: summary }),
    ).toBe('0s');
    await expect(readStyle({ cssProperty: 'cursor', element: summary })).toBe(
      'default',
    );

    await commands.forcePseudoState('details > summary', ['hover']);
    await expect(readFill()).not.toBe(TRANSPARENT);
    await expect(label.getBoundingClientRect()).toEqual(restingRect);
    await commands.forcePseudoState('details > summary', []);

    await commands.forcePseudoState('details > div', ['hover']);
    await expect(readFill()).toBe(TRANSPARENT);
    await commands.forcePseudoState('details > div', []);
  },
});

/**
 * Keyboard focus draws an outline outside the hover fill, with a space between
 * them, and moves nothing. There's no ring at rest.
 */
export const FocusRing = meta.story({
  tags: ['test-only'],
  play: async ({ canvasElement }) => {
    const { label, summary } = readDisclosure(canvasElement);
    const read = (cssProperty: string) =>
      readStyle({ cssProperty, element: summary });
    const measure = (token: string) =>
      `${String(measureToken({ container: canvasElement, token }))}px`;
    const restingRect = label.getBoundingClientRect();
    await expect(read('outline-style')).toBe('none');

    await userEvent.tab();
    await expect(summary).toHaveFocus();

    await expect(read('outline-style')).toBe('solid');
    await expect(read('outline-width')).toBe(
      measure('--dy-border-width-focus'),
    );
    await expect(read('outline-offset')).toBe(measure('--dy-space-2xs'));
    await expect(read('box-shadow')).toBe('none');
    await expect(label.getBoundingClientRect()).toEqual(restingRect);
  },
});

/**
 * Open, hovered and focused at once. Each one shows, because they change
 * different things: the chevron, the fill and the ring.
 */
export const StatesCombine = meta.story({
  tags: ['test-only'],
  args: { defaultIsOpen: true },
  play: async ({ canvasElement }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const { chevron, summary } = readDisclosure(canvasElement);

    await commands.forcePseudoState('details > summary', [
      'focus-visible',
      'hover',
    ]);
    await expectTurn({ chevron, turn: '90deg' });
    await expect(
      readStyle({ cssProperty: 'background-color', element: summary }),
    ).not.toBe(TRANSPARENT);
    await expect(
      readStyle({ cssProperty: 'outline-style', element: summary }),
    ).toBe('solid');
    await commands.forcePseudoState('details > summary', []);
  },
});

/**
 * In forced-colors mode the summary's transparent border becomes a visible box
 * around it, and the chevron and the focus ring stay.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  play: async ({ canvasElement }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const { chevron, summary } = readDisclosure(canvasElement);
    const read = (cssProperty: string) =>
      readStyle({ cssProperty, element: summary });
    await expect(read('border-block-start-color')).toBe(TRANSPARENT);

    await commands.emulateMedia({ forcedColors: 'active' });
    try {
      await expect(read('border-block-start-color')).not.toBe(TRANSPARENT);
      await expect(read('border-block-start-style')).toBe('solid');
      const glyph = chevron.querySelector('svg');
      if (!glyph) {
        throw new Error('Expected the chevron’s glyph.');
      }
      await expect(readStyle({ cssProperty: 'stroke', element: glyph })).toBe(
        read('color'),
      );

      await userEvent.tab();
      await expect(summary).toHaveFocus();
      await expect(read('outline-style')).toBe('solid');
    } finally {
      await commands.emulateMedia({ forcedColors: null });
    }
  },
});

/**
 * The chevron's turn is animated only for people who haven't asked for reduced
 * motion. With it, the chevron turns at once.
 */
export const ReducedMotion = meta.story({
  tags: ['test-only'],
  play: async ({ canvasElement, step }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const { chevron, summary } = readDisclosure(canvasElement);
    const read = (cssProperty: string) =>
      readStyle({ cssProperty, element: chevron });

    try {
      await step('The turn is animated with no preference', async () => {
        await commands.emulateMedia({ reducedMotion: 'no-preference' });
        await expect(read('transition-property')).toBe('rotate');
        await expect(read('transition-duration')).not.toBe('0s');
      });

      await step('It turns at once with reduced motion', async () => {
        await commands.emulateMedia({ reducedMotion: 'reduce' });
        await expect(read('transition-duration')).toBe('0s');
        await userEvent.click(summary);
        await expect(read('rotate')).toBe('90deg');
      });
    } finally {
      await commands.emulateMedia({ reducedMotion: null });
    }
  },
});

/**
 * A label longer than its line and a word longer than its column, in a
 * container 320px wide with a reader's own text spacing. Both wrap beside the
 * chevron, which stays centered on them, and nothing is cut off. The same
 * holds with the page's text at twice its size.
 */
export const LongLabels = meta.story({
  tags: ['test-only'],
  render: () => (
    <div
      data-container=""
      data-text-spacing="true"
      style={{
        display: 'grid',
        gap: 'var(--dy-space-m)',
        inlineSize: 320,
        padding: 'var(--dy-space-m)',
      }}
    >
      <style>{TEXT_SPACING}</style>
      <Disclosure
        data-testid="long-label"
        summaryText="What changed for the teams that moved to the design system first"
      >
        {PANEL}
      </Disclosure>
      <Disclosure
        data-testid="long-word"
        defaultIsOpen
        summaryText="Pneumonoultramicroscopicsilicovolcanoconiosis"
      >
        {PANEL}
      </Disclosure>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const container = readElement({
      node: canvasElement.querySelector('[data-container]'),
    });
    const expectWrapped = async () => {
      await expect(container.scrollWidth).toBe(container.clientWidth);
      for (const testId of ['long-label', 'long-word']) {
        const { chevron, label, summary } = readByTestId({
          canvasElement,
          testId,
        });
        const chevronRect = chevron.getBoundingClientRect();
        const labelRect = label.getBoundingClientRect();
        const lineHeight = Number.parseFloat(
          readStyle({ cssProperty: 'line-height', element: label }),
        );

        await expect(labelRect.height).toBeGreaterThan(lineHeight);
        await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth);
        await expect(summary.scrollHeight).toBeLessThanOrEqual(
          summary.clientHeight,
        );
        await expect(chevronRect.right).toBeLessThan(labelRect.left);
        await expect(
          Math.abs(
            chevronRect.top +
              chevronRect.height / 2 -
              (labelRect.top + labelRect.height / 2),
          ),
        ).toBeLessThanOrEqual(0.5);
      }
    };

    await step('At the default text size', async () => {
      // The spacing reaches the label, so the checks test something.
      await expect(
        readStyle({
          cssProperty: 'letter-spacing',
          element: readByTestId({ canvasElement, testId: 'long-label' }).label,
        }),
      ).not.toBe('normal');
      await expectWrapped();
    });

    await step('At twice the text size', async () => {
      const { label } = readByTestId({ canvasElement, testId: 'long-label' });
      const heightBefore = label.offsetHeight;
      document.documentElement.style.fontSize = '200%';
      try {
        await expect(label.offsetHeight).toBeGreaterThan(heightBefore);
        await expectWrapped();
      } finally {
        document.documentElement.style.fontSize = '';
      }
    });
  },
});

/**
 * Closed and open, in light and dark mode. Every color is a token, so the text
 * changes with the mode, and axe checks its contrast in both.
 */
export const ColorSchemes = meta.story({
  tags: ['test-only'],
  render: () => (
    <>
      {COLOR_SCHEMES.map((colorScheme) => (
        <div
          key={colorScheme}
          style={{
            backgroundColor: 'var(--dy-color-surface-page)',
            color: 'var(--dy-color-text-default)',
            colorScheme,
            display: 'grid',
            gap: 'var(--dy-space-m)',
            padding: 'var(--dy-space-m)',
          }}
        >
          <Disclosure
            data-testid={`${colorScheme}-closed`}
            summaryText="Key points"
          >
            {PANEL}
          </Disclosure>
          <Disclosure
            data-testid={`${colorScheme}-open`}
            defaultIsOpen
            summaryText="Credits"
          >
            {PANEL}
          </Disclosure>
        </div>
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    const [light, dark] = COLOR_SCHEMES.map((colorScheme) =>
      ['closed', 'open'].map((state) =>
        readStyle({
          cssProperty: 'color',
          element: readElement({
            node: canvas
              .getByTestId(`${colorScheme}-${state}`)
              .querySelector('summary'),
          }),
        }),
      ),
    );
    await expect(light).not.toEqual(dark);
  },
});

const attributesRef = createRef<HTMLDetailsElement>();

/**
 * `ref` and the native attributes reach the `<details>`. A consumer's
 * `onToggle` runs as well as the component's own, after it.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  args: { id: 'posti', onToggle: fn() },
  argTypes: {
    id: createArgType({
      category: 'HTML Attributes',
      description: 'A native attribute, here to show that they pass through.',
      type: 'string',
    }),
    onToggle: createArgType({
      category: 'HTML Attributes',
      description:
        'The native `toggle` event. It also hears one from inside the panel, so `onIsOpenChange` is usually what you want.',
      type: 'React.ToggleEventHandler<HTMLDetailsElement>',
    }),
  },
  render: ({ id, onIsOpenChange, onToggle }) => (
    <Disclosure
      data-analytics="tldr"
      id={id}
      onIsOpenChange={onIsOpenChange}
      onToggle={onToggle}
      ref={attributesRef}
      summaryText={LABEL}
    >
      {PANEL}
    </Disclosure>
  ),
  play: async ({ args, canvasElement }) => {
    await expect(REJECTS_ATTRIBUTES).toBe(true);
    const { root, summary } = readDisclosure(canvasElement);

    await expect(attributesRef.current).toBe(root);
    await expect(root).toHaveAttribute('id', 'posti');
    await expect(root).toHaveAttribute('data-analytics', 'tldr');

    await userEvent.click(summary);
    await waitFor(() => expect(args.onToggle).toHaveBeenCalledTimes(1));
    await expectCalledOnce({ callback: args.onIsOpenChange, isOpen: true });
  },
});

/**
 * Every variant Figma draws, closed and open, at rest, hovered and focused,
 * compared with the rendered styles. It proves which tokens render where;
 * layout and behavior rest on the other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: 'var(--dy-space-l)',
        padding: 'var(--dy-space-m)',
      }}
    >
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        const isOpen =
          getConformanceAxis({ axes, name: 'open', options: OPEN_STATES }) ===
          'true';
        return (
          <Disclosure
            data-conformance={axes.state === 'default' ? key : undefined}
            data-testid={key}
            defaultIsOpen={isOpen}
            key={key}
            summaryText={key}
          >
            {PANEL}
          </Disclosure>
        );
      })}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const variants = getConformanceVariants(CONFORMANCE_CASES);
    await expect(variants).toHaveLength(facts.payload.variantCount);

    // `checkConformance` forces a state on the element that carries the key,
    // and takes the state off again after it.
    for (const axes of variants) {
      if (axes.state !== 'default') {
        const key = getConformanceKey(axes);
        const root = canvas.getByTestId(key);
        readElement({ node: root.querySelector('summary') }).setAttribute(
          'data-conformance',
          key,
        );
      }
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
