import {
  checkConformance,
  createAdditionalTableGroups,
  createArgType,
  deriveConformanceCases,
  readStyle,
} from '@package-internal/utils/storybook';
import type { ConformanceFacts } from '@package-internal/utils/storybook';
import facts from '@package-specs/announcer/announcer.facts.json';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Button } from '../Button';
import { Drawer } from '../Drawer';
import { Announcer } from './Announcer';
import type { AnnounceOptions, AnnouncerPoliteness } from './Announcer.types';
import { useAnnouncer } from './useAnnouncer';

const CONFORMANCE_FACTS = facts.payload satisfies ConformanceFacts;

const CONFORMANCE_CASES = deriveConformanceCases({
  facts: CONFORMANCE_FACTS,
  // Every field of every layer is ignored: Figma's drawing only documents
  // what's in the DOM, and none of it reaches the code (D1).
  layers: Object.fromEntries(
    CONFORMANCE_FACTS.summarized.map((layer) => [
      layer.path,
      {
        fields: {},
        ignored: layer.facts.map(({ field }) => field),
        part: 'root',
      },
    ]),
  ),
});

interface AnnounceButtonProps {
  label: string;
  options: AnnounceOptions;
}

/** A consumer: a button that announces through the nearest Announcer. */
function AnnounceButton({ label, options }: AnnounceButtonProps) {
  const { announce } = useAnnouncer();
  return (
    <Button
      onClick={() => {
        announce(options);
      }}
    >
      {label}
    </Button>
  );
}

interface GetRegionOptions {
  container: HTMLElement;
  politeness: AnnouncerPoliteness;
}

/** The first region with this politeness inside the container. */
function getRegion({ container, politeness }: GetRegionOptions): HTMLElement {
  const region = container.querySelector<HTMLElement>(
    `[aria-live="${politeness}"]`,
  );
  if (!region) {
    throw new Error(`There's no ${politeness} region.`);
  }
  return region;
}

const meta = preview.meta({
  title: 'Components/Announcer',
  component: Announcer,
  args: {
    children: <p>The app’s content</p>,
  },
  argTypes: {
    children: createArgType({
      description:
        'The app, or the content of a modal that announces. The two regions render before it. Required.',
      type: 'React.ReactNode',
    }),
    // Adds no row: Announcer has no root element, so it takes no native
    // attributes and no ref (D2).
    ...createAdditionalTableGroups({}),
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `Two visually hidden live regions, one polite and one assertive, and the \`useAnnouncer\` hook that writes to them. Use it to tell screen reader users about a change they can't see, such as "Copied" or a failed submit, without moving focus. It shows nothing on screen, so a sighted user needs their own feedback.

Wrap the app in it once, at the root, so the regions are in the page before anything is announced. It's a Client Component, and its children can still be Server Components.

\`\`\`tsx
import { Announcer } from '@dy/react';

<body>
  <Announcer>{children}</Announcer>
</body>;
\`\`\`

## useAnnouncer

\`useAnnouncer()\` returns \`{ announce }\`, which is the same function on every render. Call it from an event handler or an effect, never during render. It throws outside \`Announcer\`.

\`\`\`tsx
import { useAnnouncer } from '@dy/react';

const { announce } = useAnnouncer();

announce({ message: 'Copied' });
announce({ message: "Your message didn't send.", politeness: 'assertive' });
\`\`\`

- \`message\` (\`string\`, required): what's read, as plain text.
- \`politeness\` (\`'polite' | 'assertive'\`, default \`'polite'\`): the region to write to.
- \`clearAfterMs\` (\`number\`, default \`5000\`): how long the message stays, in milliseconds, so nobody finds an old one later. \`0\` keeps it until the next message.

Each region holds one message. A new one replaces it, and nothing is queued.

## Writing a message

- Use \`polite\` for results and status, and \`assertive\` only for a failure that needs attention now.
- Keep it to one sentence.
- Don't announce what focus already reads. When focus moves to a message, announce nothing, or only the part focus won't read.

## Inside a modal

A modal dialog, such as a \`temporary\` Drawer, makes the rest of the page inert, the root's regions included. When a modal's content announces, give that content an \`Announcer\` of its own. This is the only reason to render a second one.

\`\`\`tsx
<Drawer mode="temporary" title="Share">
  <Announcer>
    <ShareLinks />
  </Announcer>
</Drawer>
\`\`\`

\`useAnnouncer\` uses the nearest \`Announcer\`, so call it in a component inside the modal's, such as \`ShareLinks\`, not in the one that renders the Drawer. Announce only in response to something that happens inside the modal, never as it opens, because focus moving into it already reads its name. Announce that it closed through the root's.`,
      },
    },
  },
});

/**
 * Announcer around an app's content, before anything is announced. Both
 * regions are there, empty and atomic, before the content.
 */
export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const polite = getRegion({
      container: canvasElement,
      politeness: 'polite',
    });
    const assertive = getRegion({
      container: canvasElement,
      politeness: 'assertive',
    });

    for (const region of [polite, assertive]) {
      await expect(region.tagName).toBe('DIV');
      await expect(region).toBeEmptyDOMElement();
      await expect(region).toHaveAttribute('aria-atomic', 'true');
      await expect(region).not.toHaveAttribute('role');
    }
    await expect(polite.nextElementSibling).toBe(assertive);
    await expect(assertive.nextElementSibling).toBe(
      canvas.getByText('The app’s content'),
    );
  },
});

/**
 * The regions are clipped, not removed, so they stay in the accessibility
 * tree. In a column with a gap they take no space: the content starts at the
 * top, and a long message doesn't make the column scroll.
 */
export const VisuallyHidden = meta.story({
  tags: ['test-only'],
  args: {
    children: (
      <AnnounceButton
        label="Announce"
        options={{
          clearAfterMs: 0,
          message:
            'This message is much longer than one pixel, and it still takes no space on the page at all.',
        }}
      />
    ),
  },
  render: (args) => (
    <div
      data-testid="column"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--dy-space-m)',
      }}
    >
      <Announcer {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const column = canvas.getByTestId('column');
    const button = canvas.getByRole('button', { name: 'Announce' });
    const polite = getRegion({
      container: canvasElement,
      politeness: 'polite',
    });
    const assertive = getRegion({
      container: canvasElement,
      politeness: 'assertive',
    });

    await userEvent.click(button);
    await waitFor(() => expect(polite).not.toBeEmptyDOMElement());

    for (const region of [polite, assertive]) {
      const readRegionStyle = (cssProperty: string) =>
        readStyle({ cssProperty, element: region });
      await expect(readRegionStyle('position')).toBe('absolute');
      await expect(readRegionStyle('clip-path')).toBe('inset(50%)');
      await expect(readRegionStyle('overflow-x')).toBe('clip');
      await expect(readRegionStyle('overflow-y')).toBe('clip');
      await expect(readRegionStyle('white-space')).toBe('nowrap');
      await expect(readRegionStyle('display')).toBe('block');
      await expect(readRegionStyle('visibility')).toBe('visible');
      await expect(region.offsetWidth).toBe(1);
      await expect(region.offsetHeight).toBe(1);
    }
    await expect(button.getBoundingClientRect().top).toBe(
      column.getBoundingClientRect().top,
    );
    await expect(column.scrollWidth).toBe(column.clientWidth);
  },
});

/**
 * A message goes to the polite region by default, and focus stays on the
 * button that announced it. The assertive region stays empty.
 */
export const Polite = meta.story({
  args: {
    children: <AnnounceButton label="Copy" options={{ message: 'Copied' }} />,
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole('button', { name: 'Copy' });

    await userEvent.click(button);

    await waitFor(() =>
      expect(
        getRegion({ container: canvasElement, politeness: 'polite' }),
      ).toHaveTextContent('Copied'),
    );
    await expect(
      getRegion({ container: canvasElement, politeness: 'assertive' }),
    ).toBeEmptyDOMElement();
    await expect(button).toHaveFocus();
  },
});

/**
 * An `assertive` message, for a failure that needs attention now, goes to the
 * assertive region. The polite region stays empty.
 */
export const Assertive = meta.story({
  args: {
    children: (
      <AnnounceButton
        label="Send"
        options={{
          message: 'Your message didn’t send.',
          politeness: 'assertive',
        }}
      />
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));

    await waitFor(() =>
      expect(
        getRegion({ container: canvasElement, politeness: 'assertive' }),
      ).toHaveTextContent('Your message didn’t send.'),
    );
    await expect(
      getRegion({ container: canvasElement, politeness: 'polite' }),
    ).toBeEmptyDOMElement();
  },
});

/**
 * An open modal Drawer whose content has an Announcer of its own. A message
 * from inside it goes to the regions in the dialog, because the root's are
 * inert while it's open, and the root's stay empty.
 */
export const InsideModal = meta.story({
  tags: ['test-only'],
  args: {
    children: (
      <>
        <p>The app’s content</p>
        <Drawer defaultIsOpen mode="temporary" title="Share">
          <Announcer>
            <AnnounceButton
              label="Copy link"
              options={{ message: 'Link copied' }}
            />
          </Announcer>
        </Drawer>
      </>
    ),
  },
  parameters: {
    // Its own frame, so the modal can't make the Documentation page inert.
    docs: { story: { iframeHeight: '320px', inline: false } },
  },
  play: async ({ canvasElement }) => {
    const dialog = await within(document.body).findByRole('dialog', {
      name: 'Share',
    });
    const polite = getRegion({ container: dialog, politeness: 'polite' });
    await expect(dialog.matches(':modal')).toBe(true);
    await expect(polite).toBeEmptyDOMElement();

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Copy link' }),
    );

    await waitFor(() => expect(polite).toHaveTextContent('Link copied'));
    await expect(
      getRegion({ container: canvasElement, politeness: 'polite' }),
    ).toBeEmptyDOMElement();
    await expect(
      getRegion({ container: canvasElement, politeness: 'assertive' }),
    ).toBeEmptyDOMElement();
  },
});

/**
 * Figma's drawing documents the DOM and has no styles to match, so every one
 * of its facts is ignored. Both regions it documents are rendered, and its
 * labels and sample messages aren't.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  play: async ({ canvasElement }) => {
    const failures = await checkConformance({
      canvasElement,
      cases: CONFORMANCE_CASES,
    });

    await expect(failures ?? []).toEqual([]);
    await expect(
      getRegion({ container: canvasElement, politeness: 'polite' }),
    ).toBeEmptyDOMElement();
    await expect(
      getRegion({ container: canvasElement, politeness: 'assertive' }),
    ).toBeEmptyDOMElement();
  },
});
