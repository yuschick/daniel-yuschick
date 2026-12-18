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
  matchScreenshot,
  measureToken,
  readStyle,
} from '@package-internal/utils/storybook';
import facts from '@package-specs/card/card.facts.json';
import { expect, userEvent } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Anchor } from '../Anchor';
import { Button } from '../Button';
import { Heading } from '../Heading';
import { Card } from './Card';
import { CARD_MEDIA_OBJECT_FITS } from './Card.types';

const CARD_HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.HTMLAttributes<HTMLDivElement>, 'aria-label' | 'aria-labelledby' | 'aria-roledescription' | 'children' | 'dangerouslySetInnerHTML' | 'role' | 'tabIndex'>";

// Figma's `media` axis: whether a Card.Media child is present (D5).
const MEDIA_AXIS = ['false', 'true'] as const;

// Every landmark role, none of which a Card or its parts may expose (D2).
const LANDMARK_ROLES = [
  'banner',
  'complementary',
  'contentinfo',
  'form',
  'main',
  'navigation',
  'region',
  'search',
] as const;

// The parts, in their fixed order (D1).
const PART_NAMES = ['media', 'title', 'content', 'actions'] as const;

// A 2:1 image, wider than the 16 / 9 frame, so `cover` crops it and `contain`
// letterboxes it.
const WIDE_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='400' viewBox='0 0 800 400'><rect width='800' height='400' fill-opacity='0.15'/><circle cx='400' cy='200' r='120' fill-opacity='0.4'/></svg>",
)}`;
const IMAGE_ALT = 'A circle centered on a wide gray field';
const TITLE = 'Building better components';
const BODY =
  'A design system talk on component APIs that are hard to misuse, built for every reader and every screen.';
const LONG_WORD = 'Pneumonoultramicroscopicsilicovolcanoconiosis';

const CONFORMANCE_CASES = deriveConformanceCases({
  // Only the variant axis has a default: the slot properties are the parts (D1).
  facts: {
    ...facts.payload,
    properties: { media: facts.payload.properties.media },
  },
  layers: {
    root: {
      fields: { ...CONFORMANCE_BOX_FIELDS, itemSpacing: 'row-gap' },
      // alignCounter, alignPrimary and layoutMode: Figma's vertical auto layout
      // becomes the root's named-area grid, checked by the Layout story (D4).
      // height and width: Figma's 400 × 420 root is a specimen frame (D14).
      ignored: [
        'alignCounter',
        'alignPrimary',
        'height',
        'layoutMode',
        'width',
      ],
      none: CONFORMANCE_BOX_NONE,
      part: 'root',
    },
    // Without Media: Title, Content and Actions are the first three children.
    'root/0:Title': {
      axes: { media: 'false' },
      fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
      // alignCounter, alignPrimary and layoutMode: each part is a block in its
      // grid area, and spacing inside it comes from the consumer's Stack (D16).
      // itemSpacing and padding*: Figma's raw 0, so the part has no padding
      // without Media (D6), checked by the Padding story.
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
      part: ':scope > :nth-child(1)',
    },
    'root/1:Content': {
      axes: { media: 'false' },
      fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
      // alignCounter, alignPrimary and layoutMode: a block in its grid area (D16).
      // itemSpacing and padding*: Figma's raw 0 without Media (D6), checked by
      // the Padding story.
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
      part: ':scope > :nth-child(2)',
    },
    'root/2:Actions': {
      axes: { media: 'false' },
      fields: { fill: CONFORMANCE_BOX_FIELDS.fill },
      // alignCounter, alignPrimary and layoutMode: a block in its grid area (D16).
      // itemSpacing and padding*: Figma's raw 0 without Media (D6), checked by
      // the Padding story.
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
      part: ':scope > :nth-child(3)',
    },
    // With Media: Media, Title, Content and Actions are the four children.
    'root/0:Media': {
      axes: { media: 'true' },
      fields: {
        fill: CONFORMANCE_BOX_FIELDS.fill,
        radius: CONFORMANCE_BOX_FIELDS.radius,
      },
      // alignCounter, alignPrimary and layoutMode: Media is a frame sized by
      // its 16 / 9 aspect ratio (D10), checked by the Media story.
      // itemSpacing and padding*: Figma's raw 0; the inset is the root's
      // padding (D6), checked by the Padding story.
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
      part: ':scope > :nth-child(1)',
    },
    'root/1:Title': {
      axes: { media: 'true' },
      fields: {
        fill: CONFORMANCE_BOX_FIELDS.fill,
        paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
        paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
      },
      // alignCounter, alignPrimary and layoutMode: a block in its grid area (D16).
      // itemSpacing, paddingBottom and paddingTop: Figma's raw 0; Title adds
      // inline padding only (D6), checked by the Padding story.
      ignored: [
        'alignCounter',
        'alignPrimary',
        'itemSpacing',
        'layoutMode',
        'paddingBottom',
        'paddingTop',
      ],
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: ':scope > :nth-child(2)',
    },
    'root/2:Content': {
      axes: { media: 'true' },
      fields: {
        fill: CONFORMANCE_BOX_FIELDS.fill,
        paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
        paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
      },
      // alignCounter, alignPrimary and layoutMode: a block in its grid area (D16).
      // itemSpacing, paddingBottom and paddingTop: Figma's raw 0; Content adds
      // inline padding only (D6), checked by the Padding story.
      ignored: [
        'alignCounter',
        'alignPrimary',
        'itemSpacing',
        'layoutMode',
        'paddingBottom',
        'paddingTop',
      ],
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: ':scope > :nth-child(3)',
    },
    'root/3:Actions': {
      axes: { media: 'true' },
      fields: {
        fill: CONFORMANCE_BOX_FIELDS.fill,
        paddingBottom: CONFORMANCE_BOX_FIELDS.paddingBottom,
        paddingLeft: CONFORMANCE_BOX_FIELDS.paddingLeft,
        paddingRight: CONFORMANCE_BOX_FIELDS.paddingRight,
      },
      // alignCounter, alignPrimary and layoutMode: a block in its grid area (D16).
      // itemSpacing and paddingTop: Figma's raw 0; Actions adds inline and
      // block-end padding only (D6), checked by the Padding story.
      ignored: [
        'alignCounter',
        'alignPrimary',
        'itemSpacing',
        'layoutMode',
        'paddingTop',
      ],
      none: { fill: CONFORMANCE_BOX_NONE.fill },
      part: ':scope > :nth-child(4)',
    },
    // Slot scaffolding: every field below is Figma-only and never reaches code (D12).
    ...Object.fromEntries(
      [
        'root/0:Title/0:Placeholder',
        'root/1:Content/0:Placeholder',
        'root/2:Actions/0:Placeholder',
        'root/1:Title/0:Placeholder',
        'root/2:Content/0:Placeholder',
        'root/3:Actions/0:Placeholder',
      ].map((path) => [
        path,
        {
          fields: {},
          // Every field: the Placeholder frame is slot scaffolding (D12).
          ignored: [
            'alignCounter',
            'alignPrimary',
            'fill',
            'height',
            'itemSpacing',
            'layoutMode',
            'paddingBottom',
            'paddingLeft',
            'paddingRight',
            'paddingTop',
            'radius',
          ],
          part: 'root',
        },
      ]),
    ),
    ...Object.fromEntries(
      [
        'root/0:Title/0:Placeholder/0:Title',
        'root/1:Content/0:Placeholder/0:Content',
        'root/2:Actions/0:Placeholder/0:Actions',
        'root/1:Title/0:Placeholder/0:Title',
        'root/2:Content/0:Placeholder/0:Content',
        'root/3:Actions/0:Placeholder/0:Actions',
      ].map((path) => [
        path,
        {
          fields: {},
          // Every field, textStyle included: the placeholder's text layer is slot scaffolding, and
          // Card never styles its content (D7, D12).
          ignored: [
            'fill',
            'fontFamily',
            'fontSize',
            'fontStyle',
            'letterSpacing',
            'lineHeight',
            'textStyle',
          ],
          part: 'root',
        },
      ]),
    ),
    'root/0:Media/0:Image': {
      fields: {},
      // Every field: the Image rectangle stands in for the consumer's media.
      // Its 200px height becomes the 16 / 9 ratio (D10), and its radius and
      // fill are scaffolding (D12).
      ignored: ['fill', 'height', 'radius'],
      part: 'root',
    },
  },
});

/** The media used across the stories: one image with a real text alternative. */
function MediaImage() {
  return <img alt={IMAGE_ALT} src={WIDE_IMAGE} />;
}

/**
 * The standard parts with real content, as a case study card would hold them.
 * It returns an array, not a wrapper component or a Fragment, because Card
 * accepts its parts only as direct children.
 */
function renderParts({ body = BODY }: { body?: string } = {}) {
  return [
    <Card.Title key="title">
      <Heading as="h3" size="xs">
        {TITLE}
      </Heading>
    </Card.Title>,
    <Card.Content key="content">
      <p>{body}</p>
    </Card.Content>,
    <Card.Actions key="actions">
      <Anchor href="#talk">Watch the talk</Anchor>
    </Card.Actions>,
  ];
}

/** The four part roots of a rendered Card, in DOM order. */
function readParts(root: HTMLElement) {
  return [...root.children].filter(
    (child): child is HTMLElement => child instanceof HTMLElement,
  );
}

/** The named grid area each part sits in, in DOM order (D4). */
function readAreas(root: HTMLElement) {
  return readParts(root).map((part) =>
    readStyle({ cssProperty: 'grid-row-start', element: part }),
  );
}

/** An element's padding box edges, inside its border. */
function readInnerEdges(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  return {
    blockEnd: rect.bottom - element.clientTop,
    blockStart: rect.top + element.clientTop,
    inlineEnd: rect.right - element.clientLeft,
    inlineStart: rect.left + element.clientLeft,
  };
}

/**
 * The parts' props, one `[Part] Props` category each (D16). They aren't Card's
 * own props, so they're spread in like the native attribute groups.
 */
const PART_ARG_TYPES = {
  mediaChildren: createArgType({
    category: 'Card.Media Props',
    description:
      'The media: one `<img>`, `<picture>` or `<video>`. It carries its own `alt`, captions and controls.',
    type: 'React.ReactNode',
  }),
  mediaObjectFit: createArgType({
    category: 'Card.Media Props',
    control: false,
    defaultValue: 'cover',
    description:
      'How the media fills the 16 / 9 frame: `cover` crops it, and `contain` shows all of it on the card surface.',
    options: CARD_MEDIA_OBJECT_FITS,
    type: 'CardMediaObjectFit',
  }),
  mediaRef: createArgType({
    category: 'Card.Media Props',
    description: "A ref to Card.Media's `<div>`.",
    type: 'React.Ref<HTMLDivElement>',
  }),
  mediaHtmlAttributes: createArgType({
    category: 'Card.Media Props',
    description: "The native attributes merged onto Card.Media's `<div>`.",
    type: CARD_HTML_ATTRIBUTES,
  }),
  titleChildren: createArgType({
    category: 'Card.Title Props',
    description:
      'The eyebrow, heading and subtitle, in a Stack when there are several.',
    type: 'React.ReactNode',
  }),
  titleRef: createArgType({
    category: 'Card.Title Props',
    description: "A ref to Card.Title's `<div>`.",
    type: 'React.Ref<HTMLDivElement>',
  }),
  titleHtmlAttributes: createArgType({
    category: 'Card.Title Props',
    description: "The native attributes merged onto Card.Title's `<div>`.",
    type: CARD_HTML_ATTRIBUTES,
  }),
  contentChildren: createArgType({
    category: 'Card.Content Props',
    description: "The card's body.",
    type: 'React.ReactNode',
  }),
  contentRef: createArgType({
    category: 'Card.Content Props',
    description: "A ref to Card.Content's `<div>`.",
    type: 'React.Ref<HTMLDivElement>',
  }),
  contentHtmlAttributes: createArgType({
    category: 'Card.Content Props',
    description: "The native attributes merged onto Card.Content's `<div>`.",
    type: CARD_HTML_ATTRIBUTES,
  }),
  actionsChildren: createArgType({
    category: 'Card.Actions Props',
    description: "The card's links and buttons.",
    type: 'React.ReactNode',
  }),
  actionsRef: createArgType({
    category: 'Card.Actions Props',
    description: "A ref to Card.Actions' `<div>`.",
    type: 'React.Ref<HTMLDivElement>',
  }),
  actionsHtmlAttributes: createArgType({
    category: 'Card.Actions Props',
    description: "The native attributes merged onto Card.Actions' `<div>`.",
    type: CARD_HTML_ATTRIBUTES,
  }),
};

const meta = preview.meta({
  title: 'Components/Card',
  component: Card,
  // Each part gets its own tab in the props table.
  subcomponents: {
    'Card.Media': Card.Media,
    'Card.Title': Card.Title,
    'Card.Content': Card.Content,
    'Card.Actions': Card.Actions,
  },
  args: {
    children: renderParts(),
  },
  argTypes: {
    children: createArgType({
      description:
        'The parts, as direct children in this order: an optional `Card.Media`, then `Card.Title`, `Card.Content` and `Card.Actions`, all three required. Anything else throws in development.',
      type: 'React.ReactNode',
    }),
    ref: createArgType({
      description: "A ref to the Card's root `<div>`.",
      type: 'React.Ref<HTMLDivElement>',
    }),
    ...createAdditionalTableGroups({ htmlAttributes: CARD_HTML_ATTRIBUTES }),
    ...PART_ARG_TYPES,
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `A surface container for one self-contained piece of content, such as a case study, a plugin, an article or a contact route. It's a compound component: \`Card\` with an optional \`Card.Media\`, then the required \`Card.Title\`, \`Card.Content\` and \`Card.Actions\`, in that fixed order. Any other child, a missing or repeated part, or parts out of order throw in development. Card is static and non-interactive, and a Server Component.

Card owns only its boxes: the sunken surface, the border, the radius, the grid and the spacing, and Media's frame. Everything inside a part comes from the app's own components.

- **Card.Title** holds the eyebrow, heading and subtitle. Use a Heading at the level the page outline needs.
- **Card.Content** holds the body.
- **Card.Actions** holds the card's links and buttons.
- When a part holds several units, such as an eyebrow, a heading and a subtitle, put them in a Stack: the reset zeroes margins, so the spacing comes from the Stack.

Every part renders a \`<div>\` with no role, so Card adds nothing to the accessibility tree. Its semantics come from its content and its parent: a list of cards belongs in a list (the future \`List\`), which gives them their grouping.

**Media.** \`Card.Media\` frames one \`<img>\`, \`<picture>\` or \`<video>\` at a fixed 16 / 9, so media lines up across a row. \`objectFit\` is \`cover\` (default) or \`contain\`. Card.Media adds no text alternative: give an \`<img>\` an \`alt\` that describes it when it adds meaning, or \`alt=""\` when it's decorative. A \`<video>\` needs captions and controls, and one that plays automatically for more than 5 seconds needs a pause control.

**Contrast.** The surface is \`--dy-color-surface-sunken\`. Text on a Card uses the tokens with contrast pairs on it: \`--dy-color-text-default\`, \`--dy-color-text-subtle\` and \`--dy-color-text-strong\`, and the brand, strong and subtle action text tokens.

**Layout.** Card sets no width or height. It fills its container's inline size, and stretches to its row in a grid or flex parent, so the actions of cards in a row line up.

**Not a Card.** A list of rows, such as recent posts, is a \`List\`. The event ticket is an \`EventTicket\` pattern.

\`\`\`tsx
import { Anchor, Card, Heading } from '@dy/react';

<Card>
  <Card.Title>
    <Heading as="h3" size="xs">Building better components</Heading>
  </Card.Title>
  <Card.Content>
    <p>A design system talk on component APIs.</p>
  </Card.Content>
  <Card.Actions>
    <Anchor href="/talks/building-better-components">Watch the talk</Anchor>
  </Card.Actions>
</Card>;
\`\`\``,
      },
    },
  },
});

/**
 * The Card in its bare minimum use: `Card.Title`, `Card.Content` and
 * `Card.Actions`, with no Media. It renders a root `<div>` holding the three
 * part `<div>`s in order, each in its named grid area, with no role and no
 * `tabindex`.
 */
export const Default = meta.story({
  render: (args) => <Card {...args} data-testid="card" />,
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('card');
    const parts = readParts(root);

    await expect(root.tagName).toBe('DIV');
    await expect(parts.map((part) => part.tagName)).toEqual([
      'DIV',
      'DIV',
      'DIV',
    ]);
    await expect(readAreas(root)).toEqual(['title', 'content', 'actions']);
    await expect(root).not.toHaveAttribute('role');
    await expect(root).not.toHaveAttribute('tabindex');
    await expect(
      canvas.getByRole('heading', { level: 3, name: TITLE }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('link', { name: 'Watch the talk' }),
    ).toBeVisible();
  },
});

/**
 * A Card with every part, rendered directly in the story root, outside any
 * `<main>`. Every element is a `<div>` with no role, so Card exposes no
 * landmark, article or group of its own: only its content's heading, text and
 * link reach the accessibility tree.
 */
export const Semantics = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <Card {...args} data-testid="card">
      <Card.Media>
        <MediaImage />
      </Card.Media>
      {renderParts()}
    </Card>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('card');
    const elements = [root, ...readParts(root)];

    await expect(elements).toHaveLength(5);
    await expect(readAreas(root)).toEqual([
      'media',
      'title',
      'content',
      'actions',
    ]);
    for (const element of elements) {
      await expect(element.tagName).toBe('DIV');
      await expect(element).not.toHaveAttribute('role');
      await expect(element).not.toHaveAttribute('aria-label');
      await expect(element).not.toHaveAttribute('aria-labelledby');
      await expect(element).not.toHaveAttribute('aria-roledescription');
      await expect(element).not.toHaveAttribute('tabindex');
      await expect(element).toHaveRole('generic');
    }
    for (const role of [...LANDMARK_ROLES, 'article', 'group']) {
      await expect(canvas.queryByRole(role)).toBeNull();
    }
  },
});

/**
 * A Card with `Card.Media` holding an `<img>` with a real text alternative.
 * The frame is 16 / 9 at any width, its corners are rounded and clipped, and
 * the image fills it with the default `cover`.
 */
export const WithMedia = meta.story({
  render: (args) => (
    <div style={{ inlineSize: '400px' }}>
      <Card {...args} data-testid="card">
        <Card.Media data-testid="media">
          <MediaImage />
        </Card.Media>
        {renderParts()}
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    const media = canvas.getByTestId('media');
    const image = canvas.getByRole('img', { name: IMAGE_ALT });
    const frame = media.getBoundingClientRect();
    const imageBox = image.getBoundingClientRect();

    await expect(frame.width / frame.height).toBeCloseTo(16 / 9, 1);
    await expect(imageBox.width).toBeCloseTo(frame.width, 0);
    await expect(imageBox.height).toBeCloseTo(frame.height, 0);
    await expect(readStyle({ cssProperty: 'object-fit', element: image })).toBe(
      'cover',
    );
    await expect(readStyle({ cssProperty: 'overflow', element: media })).toBe(
      'clip',
    );
    await expect(media).not.toHaveAttribute('style');
  },
});

/**
 * Both `objectFit` values on the same wide image. `cover` fills the frame and
 * crops the image; `contain` shows all of it, with the card's surface around
 * it because Media has no fill. The `contain` image is decorative, so its
 * `alt` is empty and it leaves the accessibility tree.
 */
export const MediaObjectFit = meta.story({
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gap: 'var(--dy-space-m)',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        inlineSize: '800px',
      }}
    >
      {CARD_MEDIA_OBJECT_FITS.map((objectFit) => (
        <Card key={objectFit} {...args}>
          <Card.Media data-testid={objectFit} objectFit={objectFit}>
            {objectFit === 'cover' ? (
              <MediaImage />
            ) : (
              <img alt="" src={WIDE_IMAGE} />
            )}
          </Card.Media>
          {renderParts()}
        </Card>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const objectFit of CARD_MEDIA_OBJECT_FITS) {
      const media = canvas.getByTestId(objectFit);
      const image = media.querySelector('img');
      if (!image) {
        throw new Error(`Expected an image in the ${objectFit} media.`);
      }

      await expect(
        readStyle({ cssProperty: 'object-fit', element: image }),
      ).toBe(objectFit);
      await expect(
        readStyle({ cssProperty: 'background-color', element: media }),
      ).toBe('rgba(0, 0, 0, 0)');
      await expect(image.getBoundingClientRect().height).toBeCloseTo(
        media.getBoundingClientRect().height,
        0,
      );
    }
    await expect(canvas.getAllByRole('img')).toHaveLength(1);
  },
});

/**
 * Card.Media accepts an `<img>`, a `<picture>` or a captioned `<video>`. Each
 * fills the 16 / 9 frame: the `<picture>` becomes a block, and its `<img>`
 * takes the frame's size and `object-fit`.
 */
export const MediaElements = meta.story({
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gap: 'var(--dy-space-m)',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        inlineSize: '960px',
      }}
    >
      <Card {...args}>
        <Card.Media data-testid="img">
          <MediaImage />
        </Card.Media>
        {renderParts()}
      </Card>
      <Card {...args}>
        <Card.Media data-testid="picture" objectFit="contain">
          <picture>
            <source srcSet={WIDE_IMAGE} type="image/svg+xml" />
            <img alt={IMAGE_ALT} src={WIDE_IMAGE} />
          </picture>
        </Card.Media>
        {renderParts()}
      </Card>
      <Card {...args}>
        <Card.Media data-testid="video">
          <video aria-label="A short demo" controls>
            <track
              kind="captions"
              label="English"
              src="data:text/vtt,WEBVTT"
              srcLang="en"
            />
          </video>
        </Card.Media>
        {renderParts()}
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    const expectations = [
      { media: 'img', objectFit: 'cover', selector: ':scope > img' },
      {
        media: 'picture',
        objectFit: 'contain',
        selector: ':scope > picture > img',
      },
      { media: 'video', objectFit: 'cover', selector: ':scope > video' },
    ];

    for (const { media: name, objectFit, selector } of expectations) {
      const media = canvas.getByTestId(name);
      const element = media.querySelector(selector);
      if (!(element instanceof HTMLElement)) {
        throw new Error(`Expected ${selector} in the ${name} media.`);
      }
      const frame = media.getBoundingClientRect();
      const box = element.getBoundingClientRect();

      await expect(frame.width / frame.height).toBeCloseTo(16 / 9, 1);
      await expect(box.width).toBeCloseTo(frame.width, 0);
      await expect(box.height).toBeCloseTo(frame.height, 0);
      await expect(readStyle({ cssProperty: 'object-fit', element })).toBe(
        objectFit,
      );
    }
    const picture = canvas.getByTestId('picture').querySelector('picture');
    if (!picture) {
      throw new Error('Expected a picture in the picture media.');
    }
    await expect(readStyle({ cssProperty: 'display', element: picture })).toBe(
      'block',
    );
  },
});

/**
 * A `Card.Title` holding an eyebrow, a Heading and a subtitle, stacked with a
 * gap the way a Stack would. The heading's role and level come from the
 * Heading, and the card's text reads in source order.
 */
export const TitleComposition = meta.story({
  render: (args) => (
    <Card {...args} data-testid="card">
      <Card.Title>
        <div style={{ display: 'grid', gap: 'var(--dy-space-xs)' }}>
          <p>Case study</p>
          <Heading as="h3" size="xs">
            {TITLE}
          </Heading>
          <p>Design systems, 2026</p>
        </div>
      </Card.Title>
      <Card.Content>
        <p>{BODY}</p>
      </Card.Content>
      <Card.Actions>
        <Anchor href="#talk">Watch the talk</Anchor>
      </Card.Actions>
    </Card>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('card');
    const heading = canvas.getByRole('heading', { level: 3, name: TITLE });
    const text = root.textContent;
    const order = [
      'Case study',
      TITLE,
      'Design systems, 2026',
      BODY,
      'Watch the talk',
    ].map((fragment) => text.indexOf(fragment));

    await expect(heading.tagName).toBe('H3');
    await expect(order.every((index) => index >= 0)).toBe(true);
    await expect([...order].sort((first, second) => first - second)).toEqual(
      order,
    );
  },
});

/**
 * Card isn't focusable. With an Anchor in `Card.Title` and a Button in
 * `Card.Actions`, Tab moves from the control before the card to the Anchor,
 * then the Button, then the control after it, and never stops on the Card or
 * a part.
 */
export const FocusOrder = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      <button type="button">Before</button>
      <Card {...args} data-testid="card">
        <Card.Title>
          <Anchor href="#case-study" variant="inline">
            {TITLE}
          </Anchor>
        </Card.Title>
        <Card.Content>
          <p>{BODY}</p>
        </Card.Content>
        <Card.Actions>
          <Button>Save for later</Button>
        </Card.Actions>
      </Card>
      <button type="button">After</button>
    </div>
  ),
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('card');
    const focusOrder = [
      canvas.getByRole('button', { name: 'Before' }),
      canvas.getByRole('link', { name: TITLE }),
      canvas.getByRole('button', { name: 'Save for later' }),
      canvas.getByRole('button', { name: 'After' }),
    ];

    for (const element of focusOrder) {
      await userEvent.tab();
      await expect(element).toHaveFocus();
      await expect(root).not.toHaveFocus();
    }
    for (const element of [root, ...readParts(root)]) {
      await expect(element).not.toHaveAttribute('tabindex');
    }
  },
});

/**
 * Padding sits only against the card's edge. Without Media, the content is
 * `--dy-space-xl` (32px) from every edge. With Media, the media is inset by
 * `--dy-space-xs` (8px), and the content sits `xs` + `--dy-space-l` (32px)
 * from the edge, so it lines up either way. Areas are spaced by the gap only.
 */
export const Padding = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gap: 'var(--dy-space-m)',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        inlineSize: '800px',
      }}
    >
      <Card {...args} data-testid="without-media">
        {renderParts()}
      </Card>
      <Card {...args} data-testid="with-media">
        <Card.Media>
          <MediaImage />
        </Card.Media>
        {renderParts()}
      </Card>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const measure = (token: string) =>
      measureToken({ container: canvasElement, token });
    const inset = measure('--dy-space-xs');
    const edgeOffset = measure('--dy-space-xl');
    const partOffset = inset + measure('--dy-space-l');

    const withoutMedia = canvas.getByTestId('without-media');
    const withoutEdges = readInnerEdges(withoutMedia);
    const [title, content, actions] = readParts(withoutMedia);
    if (!title || !content || !actions) {
      throw new Error('Expected Title, Content and Actions.');
    }
    const contentText = content.firstElementChild;
    if (!contentText) {
      throw new Error('Expected the body inside Content.');
    }

    await expect(
      title.getBoundingClientRect().top - withoutEdges.blockStart,
    ).toBeCloseTo(edgeOffset, 0);
    await expect(
      contentText.getBoundingClientRect().left - withoutEdges.inlineStart,
    ).toBeCloseTo(edgeOffset, 0);
    await expect(
      withoutEdges.inlineEnd - contentText.getBoundingClientRect().right,
    ).toBeCloseTo(edgeOffset, 0);
    await expect(
      withoutEdges.blockEnd - actions.getBoundingClientRect().bottom,
    ).toBeCloseTo(edgeOffset, 0);
    for (const part of [title, content, actions]) {
      await expect(readStyle({ cssProperty: 'padding', element: part })).toBe(
        '0px',
      );
      await expect(readStyle({ cssProperty: 'margin', element: part })).toBe(
        '0px',
      );
    }

    const withMedia = canvas.getByTestId('with-media');
    const withEdges = readInnerEdges(withMedia);
    const [media, mediaTitle, mediaContent, mediaActions] =
      readParts(withMedia);
    const mediaContentText = mediaContent?.firstElementChild;
    const actionsLink = mediaActions?.firstElementChild;
    if (!media || !mediaTitle || !mediaContentText || !actionsLink) {
      throw new Error('Expected Media, Title, Content and Actions.');
    }
    const mediaBox = media.getBoundingClientRect();

    await expect(mediaBox.top - withEdges.blockStart).toBeCloseTo(inset, 0);
    await expect(mediaBox.left - withEdges.inlineStart).toBeCloseTo(inset, 0);
    await expect(withEdges.inlineEnd - mediaBox.right).toBeCloseTo(inset, 0);
    await expect(
      mediaContentText.getBoundingClientRect().left - withEdges.inlineStart,
    ).toBeCloseTo(partOffset, 0);
    await expect(
      withEdges.inlineEnd - mediaContentText.getBoundingClientRect().right,
    ).toBeCloseTo(partOffset, 0);
    await expect(
      withEdges.blockEnd - actionsLink.getBoundingClientRect().bottom,
    ).toBeCloseTo(partOffset, 0);
    for (const part of readParts(withMedia)) {
      await expect(readStyle({ cssProperty: 'margin', element: part })).toBe(
        '0px',
      );
    }
  },
});

/**
 * Three cards with content of different lengths, in a grid row. They stretch
 * to the row's height, and Content's `1fr` row pins each card's Actions to its
 * block end, so their actions line up. The row is compared with a reference
 * screenshot from CI's Linux runner, where one is committed.
 */
export const Layout = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div
      data-testid="layout"
      style={{
        display: 'grid',
        gap: 'var(--dy-space-m)',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        inlineSize: '960px',
      }}
    >
      {['A short body.', BODY, `${BODY} ${BODY} ${BODY}`].map((body, index) => (
        <Card key={body} {...args} data-testid={`card-${String(index)}`}>
          {renderParts({ body })}
        </Card>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const cards = [0, 1, 2].map((index) =>
      canvas.getByTestId(`card-${String(index)}`),
    );
    const heights = cards.map((card) => card.getBoundingClientRect().height);
    const actionsEnds = cards.map(
      (card) => readParts(card)[2]?.getBoundingClientRect().bottom ?? 0,
    );

    for (const card of cards) {
      await expect(readStyle({ cssProperty: 'display', element: card })).toBe(
        'grid',
      );
    }
    for (const height of heights) {
      await expect(height).toBeCloseTo(heights[0] ?? 0, 0);
    }
    for (const actionsEnd of actionsEnds) {
      await expect(actionsEnd).toBeCloseTo(actionsEnds[0] ?? 0, 0);
    }
    // The short card's Content row takes the extra block size, past its text.
    const shortContent = readParts(cards[0] ?? document.body)[1];
    const shortBody = shortContent?.firstElementChild;
    if (!shortContent || !shortBody) {
      throw new Error('Expected the short card to hold its body.');
    }
    await expect(shortContent.getBoundingClientRect().height).toBeGreaterThan(
      shortBody.getBoundingClientRect().height,
    );
    await matchScreenshot({
      element: canvas.getByTestId('layout'),
      name: 'layout',
    });
  },
});

/**
 * At 320px wide, with the WCAG 1.4.12 text-spacing overrides applied, a card
 * with Media and one without each hold a long single word in a plain `<p>`.
 * The root's inherited `overflow-wrap` wraps it, and nothing overflows the
 * card or its container.
 */
export const Reflow = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div
      data-testid="container"
      data-text-spacing="true"
      style={{
        display: 'grid',
        gap: 'var(--dy-space-m)',
        inlineSize: '320px',
      }}
    >
      <Card {...args} data-testid="without-media">
        {renderParts({ body: LONG_WORD })}
      </Card>
      <Card {...args} data-testid="with-media">
        <Card.Media>
          <MediaImage />
        </Card.Media>
        {renderParts({ body: LONG_WORD })}
      </Card>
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
      for (const name of ['without-media', 'with-media']) {
        const card = canvas.getByTestId(name);
        const word = canvas
          .getAllByText(LONG_WORD)
          .find((element) => card.contains(element));
        if (!word) {
          throw new Error(`Expected the long word in ${name}.`);
        }

        await expect(
          readStyle({ cssProperty: 'overflow-wrap', element: word }),
        ).toBe('break-word');
        await expect(word.scrollWidth).toBeLessThanOrEqual(word.clientWidth);
        await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
        await expect(card.getBoundingClientRect().right).toBeLessThanOrEqual(
          container.getBoundingClientRect().right,
        );
        await expect(container.scrollWidth).toBeLessThanOrEqual(
          container.clientWidth,
        );
      }
    } finally {
      textSpacing.remove();
    }
  },
});

/**
 * Other native attributes, such as `id`, `title`, `data-*` and
 * `aria-describedby`, merge onto the root of the Card and of every part, which
 * keeps its own grid area.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <>
      <Card
        {...args}
        aria-describedby="card-description"
        data-testid="card"
        id="card"
        title="Card"
      >
        {PART_NAMES.map((part) => {
          const attributes = {
            'aria-describedby': 'card-description',
            'data-testid': part,
            id: part,
            title: part,
          };
          if (part === 'media') {
            return (
              <Card.Media key={part} {...attributes}>
                <MediaImage />
              </Card.Media>
            );
          }
          if (part === 'title') {
            return (
              <Card.Title key={part} {...attributes}>
                <Heading as="h3" size="xs">
                  {TITLE}
                </Heading>
              </Card.Title>
            );
          }
          if (part === 'content') {
            return (
              <Card.Content key={part} {...attributes}>
                <p>{BODY}</p>
              </Card.Content>
            );
          }
          return (
            <Card.Actions key={part} {...attributes}>
              <Anchor href="#talk">Watch the talk</Anchor>
            </Card.Actions>
          );
        })}
      </Card>
      <p id="card-description">A talk from 2026</p>
    </>
  ),
  play: async ({ canvas }) => {
    // The merged attributes keep each part's own class, and with it its area.
    await expect(readAreas(canvas.getByTestId('card'))).toEqual([
      'media',
      'title',
      'content',
      'actions',
    ]);
    for (const name of ['card', 'media', 'title', 'content', 'actions']) {
      const element = canvas.getByTestId(name);

      await expect(element).toHaveAttribute('id', name);
      await expect(element).toHaveAttribute(
        'title',
        name === 'card' ? 'Card' : name,
      );
      await expect(element).toHaveAttribute(
        'aria-describedby',
        'card-description',
      );
    }
  },
});

/**
 * A ref given to the Card or to any part reaches that part's rendered `<div>`.
 */
export const ForwardedRef = meta.story({
  tags: ['test-only'],
  render: (args) => {
    const attach = (element: HTMLDivElement | null) => {
      element?.setAttribute('data-ref-attached', 'true');
    };
    return (
      <Card {...args} ref={attach} data-testid="card">
        <Card.Media ref={attach}>
          <MediaImage />
        </Card.Media>
        <Card.Title ref={attach}>
          <Heading as="h3" size="xs">
            {TITLE}
          </Heading>
        </Card.Title>
        <Card.Content ref={attach}>
          <p>{BODY}</p>
        </Card.Content>
        <Card.Actions ref={attach}>
          <Anchor href="#talk">Watch the talk</Anchor>
        </Card.Actions>
      </Card>
    );
  },
  play: async ({ canvas }) => {
    const root = canvas.getByTestId('card');

    for (const element of [root, ...readParts(root)]) {
      await expect(element.tagName).toBe('DIV');
      await expect(element).toHaveAttribute('data-ref-attached', 'true');
    }
  },
});

/**
 * In forced-colors mode, Card sets no system colors, and its border keeps its
 * `solid` style and 1px width, so the card's edge stays visible when its
 * background is forced to `Canvas`.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  render: (args) => <Card {...args} data-testid="card" />,
  play: async ({ canvas }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const root = canvas.getByTestId('card');

    await commands.emulateMedia({ forcedColors: 'active' });
    try {
      await expect(
        readStyle({ cssProperty: 'border-style', element: root }),
      ).toBe('solid');
      await expect(
        readStyle({ cssProperty: 'border-width', element: root }),
      ).toBe('1px');
    } finally {
      await commands.emulateMedia({ forcedColors: null });
    }
  },
});

/**
 * Every variant Figma's facts describe, without and with Media, compared with
 * the rendered styles. It proves which tokens render where. Layout and
 * behavior rest on the other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gap: 'var(--dy-space-m)',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        inlineSize: '800px',
      }}
    >
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        const hasMedia =
          getConformanceAxis({ axes, name: 'media', options: MEDIA_AXIS }) ===
          'true';
        return (
          <Card key={key} {...args} data-conformance={key}>
            {hasMedia ? (
              <Card.Media>
                <MediaImage />
              </Card.Media>
            ) : null}
            {renderParts()}
          </Card>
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
