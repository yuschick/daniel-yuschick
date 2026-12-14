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
import facts from '@package-specs/field/field.facts.json';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';

import { Field } from './Field';
import type { FieldControlProps, FieldProps } from './Field.types';

const LABEL = 'Email';
const DESCRIPTION = 'Only to write back';
const ERROR = 'Enter your email';

const LONG_TEXT =
  'The address you read every day, so the answer reaches you while the question is still fresh';
const LONG_WORD =
  'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz';

/**
 * An optional control's name. Browsers keep the space before the marker, but
 * Testing Library's name computation trims it, so here it may be missing.
 */
const OPTIONAL_NAME = /^Email ?\(optional\)$/;

const COLOR_SCHEMES = ['light', 'dark'] as const;

/**
 * The text spacing a reader can set, at WCAG 1.4.12's values. It's scoped to
 * one story's container, because every story shares the Documentation page.
 */
const TEXT_SPACING =
  '[data-text-spacing="true"] * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } [data-text-spacing="true"] p { margin-block-end: 2em !important; }';

/** A control that sets every custom property Field's class reads (D4). */
const CONTROL_SIZES = `.sized-control {
  --field-size-block-min: 120px;
  --field-space-padding-block: 20px;
  --field-space-padding-inline-end: 60px;
}`;

/** The simplest control: a plain `<input>` with everything Field gives it. */
const renderInput = (controlProps: FieldControlProps) => (
  <input {...controlProps} />
);

// alignCounter, alignPrimary and layoutMode: auto layout with no CSS value in
// the facts, checked by the Layout story (Anatomy).
// The padding fields: Figma's raw 0 with no token, which is the reset's own
// baseline, checked by the Layout story.
const LAYOUT_FIELDS = [
  'alignCounter',
  'alignPrimary',
  'layoutMode',
  'paddingBottom',
  'paddingLeft',
  'paddingRight',
  'paddingTop',
];

const FILL = { fill: CONFORMANCE_BOX_FIELDS.fill };
const NO_FILL = { fill: CONFORMANCE_BOX_NONE.fill };

// Computed keys, because the naming rule reads a key with "Icon" in it as a name.
const ICON_SLOT_PATH = 'root/2:Error message/0:Icon slot';
const ICON_PATH = `${ICON_SLOT_PATH}/0:Icon (aria-hidden)`;

const HEADER = ':scope > div > div:first-child';
const ERROR_PART = ':scope > div > p';
const ICON_SLOT = `${ERROR_PART} > span:first-child`;

const CONFORMANCE_LAYERS: ConformanceLayers = {
  root: {
    fields: { ...FILL, itemSpacing: 'row-gap' },
    // width: the 360px specimen frame; the field fills its container (D5).
    ignored: [...LAYOUT_FIELDS, 'width'],
    none: NO_FILL,
    part: ':scope > div',
  },
  'root/0:Label and description': {
    fields: { ...FILL, itemSpacing: 'row-gap' },
    ignored: LAYOUT_FIELDS,
    none: NO_FILL,
    part: HEADER,
  },
  'root/0:Label and description/0:Label row': {
    fields: FILL,
    // itemSpacing: the marker is inside the `<label>`, so the gap beside it is
    // a space character (D6).
    ignored: [...LAYOUT_FIELDS, 'itemSpacing'],
    none: NO_FILL,
    part: 'label',
  },
  'root/0:Label and description/0:Label row/0:Label (label)': {
    fields: CONFORMANCE_TEXT_FIELDS,
    // letterSpacing: Figma's unbound 0, which is the inherited default.
    // lineHeight and textStyle: unbound or with no CSS equivalent; the line
    // height's token is checked by the Layout story (D7).
    ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
    part: 'label',
  },
  'root/1:Control': {
    fields: FILL,
    // itemSpacing: a raw 0 in a slot that's a position, not an element
    // (Anatomy).
    ignored: [...LAYOUT_FIELDS, 'itemSpacing'],
    none: NO_FILL,
    part: ':scope > div',
  },
  'root/1:Control/0:Control (input, select or textarea)': {
    fields: { ...CONFORMANCE_BOX_FIELDS, minHeight: 'min-block-size' },
    // alignCounter, alignPrimary and layoutMode: the native control lays out
    // its own text.
    // itemSpacing: an `<input>` has nothing to space (D6).
    ignored: ['alignCounter', 'alignPrimary', 'itemSpacing', 'layoutMode'],
    part: 'input',
  },
  'root/2:Error message': {
    axes: { state: 'invalid' },
    fields: { ...FILL, itemSpacing: 'column-gap' },
    ignored: LAYOUT_FIELDS,
    none: NO_FILL,
    part: ERROR_PART,
  },
  [ICON_SLOT_PATH]: {
    axes: { state: 'invalid' },
    fields: FILL,
    // paddingTop: the slot is one line tall and centers the icon (D8), checked
    // by the LongContent story.
    // itemSpacing: a raw 0 around one child.
    ignored: [...LAYOUT_FIELDS, 'itemSpacing'],
    none: NO_FILL,
    part: ICON_SLOT,
  },
  [ICON_PATH]: {
    axes: { state: 'invalid' },
    fields: { ...FILL, height: 'block-size', width: 'inline-size' },
    none: NO_FILL,
    part: `${ICON_SLOT} > span`,
  },
  [`${ICON_PATH}/0:Glyph`]: {
    axes: { state: 'invalid' },
    fields: FILL,
    // height and width: SVG geometry inside Icon (D8).
    ignored: ['height', 'width'],
    none: NO_FILL,
    part: `${ICON_SLOT} svg`,
  },
  [`${ICON_PATH}/0:Glyph/0:Vector`]: {
    axes: { state: 'invalid' },
    fields: { fill: 'fill', stroke: 'stroke' },
    // height and width: SVG geometry inside Icon (D8).
    ignored: ['height', 'width'],
    none: { fill: 'none' },
    part: `${ICON_SLOT} svg > *`,
  },
  'root/2:Error message/1:Error text': {
    axes: { state: 'invalid' },
    fields: CONFORMANCE_TEXT_FIELDS,
    // letterSpacing, lineHeight and textStyle: as the label's (D7).
    ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
    part: `${ERROR_PART} > span:last-child`,
  },
};

const CONFORMANCE_CASES = deriveConformanceCases({
  // Only the variant axis has a default: the slot property is `children`.
  facts: {
    ...facts.payload,
    properties: { state: facts.payload.properties.state },
  },
  layers: CONFORMANCE_LAYERS,
});

// This only compiles while Field takes no ref and no attribute (D2).
const REJECTS_ATTRIBUTES: Exclude<
  keyof FieldProps,
  'children' | 'description' | 'errorMessage' | 'id' | 'isOptional' | 'label'
> extends never
  ? true
  : false = true;

const readElement = (node: Element | null | undefined): HTMLElement => {
  if (!(node instanceof HTMLElement)) {
    throw new Error('Expected an element.');
  }
  return node;
};

/** Field's parts around one control, found from the control. */
const readParts = (control: HTMLElement) => {
  const root = readElement(control.parentElement);
  return {
    error: root.querySelector<HTMLElement>(`[id="${control.id}-error"]`),
    header: readElement(root.firstElementChild),
    root,
  };
};

const readPixels = ({
  cssProperty,
  element,
}: {
  cssProperty: string;
  element: Element;
}) => Number.parseFloat(readStyle({ cssProperty, element }));

/** The color a token renders as, where the container is. */
const readTokenColor = ({
  container,
  token,
}: {
  container: HTMLElement;
  token: string;
}) => {
  const probe = document.createElement('div');
  probe.style.color = `var(${token})`;
  container.append(probe);
  const color = readStyle({ cssProperty: 'color', element: probe });
  probe.remove();
  return color;
};

const readBorderColor = (element: HTMLElement) =>
  readStyle({ cssProperty: 'border-block-start-color', element });

const meta: Meta<typeof Field> = {
  title: 'Internal/Components/Field',
  component: Field,
  args: {
    children: renderInput,
    label: LABEL,
  },
  argTypes: {
    children: createArgType({
      description:
        'A function that gets the control’s props and returns the native control. The props go last, so nothing overrides them. Required.',
      type: '(controlProps: FieldControlProps) => React.ReactNode',
    }),
    description: createArgType({
      control: 'text',
      description:
        'A short hint. It’s above the control, so neither the keyboard nor autofill covers it. Empty or only spaces counts as left out.',
      type: 'string',
    }),
    errorMessage: createArgType({
      control: 'text',
      description:
        'What’s wrong and how to fix it. Giving one is what makes the field invalid. `null`, `undefined`, a boolean and a string that’s empty or only spaces are no error. Anything else is one, so never pass an element that may render nothing. Use phrasing content, and mostly text, because only its text describes the control.',
      type: 'string | React.ReactNode',
    }),
    id: createArgType({
      control: 'text',
      description: 'The control’s id. One is generated when it’s left out.',
      type: 'string',
    }),
    isOptional: createArgType({
      control: 'boolean',
      defaultValue: 'false',
      description:
        'Adds "(optional)" to the label and removes the native `required`. Fields are required by default.',
      type: 'boolean',
    }),
    label: createArgType({
      control: 'text',
      description:
        'The control’s visible label and its accessible name. Never empty. Required.',
      type: 'string',
    }),
    ...createAdditionalTableGroups({}),
  },
  parameters: {
    docs: {
      description: {
        component: `The label, description and error message of one form control, and the attributes that connect them. It renders no control itself.

Field is internal, so consumers can't import it. In a product, use \`TextField\`, \`Textarea\` or \`Select\`, which render it and take the same \`label\`, \`description\`, \`errorMessage\`, \`isOptional\` and \`id\`.

\`children\` is a function. It gets the control's \`id\`, \`required\`, \`aria-describedby\`, \`aria-invalid\` and a class with the look every control shares. A control joins that class with its own, and sets the rest after the consumer's attributes.

A control that needs another size sets \`--field-size-block-min\`, \`--field-space-padding-block\` or \`--field-space-padding-inline-end\` in its own CSS module, rather than overriding a declaration.

\`useFieldValue\` holds the control's value, controlled or not, and puts back the form reset and the text typed before hydration, which a React value breaks.

Field has no live region. On submit, the app moves focus to the first invalid control. When it sets an error without moving focus, it announces the message with \`useAnnouncer\`.

\`\`\`tsx
import { Field } from '@package-internal/components/Field';

<Field label="Email" description="Only to write back">
  {(controlProps) => <input {...controlProps} />}
</Field>
\`\`\``,
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Field>;

/**
 * Field in its bare minimum use and default state: a label above one required
 * control, with no description and no error. The label is the control's name,
 * and nothing describes it or marks it invalid.
 */
export const Default: Story = {
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });
    const { error, header, root } = readParts(control);

    await expect(REJECTS_ATTRIBUTES).toBe(true);
    await expect(canvas.getByText(LABEL).tagName).toBe('LABEL');
    await expect(control.id).not.toBe('');
    await expect(control).toBeRequired();
    await expect(control).not.toHaveAttribute('aria-describedby');
    await expect(control).not.toHaveAttribute('aria-invalid');
    await expect(error).toBeNull();
    await expect(header.children).toHaveLength(1);
    await expect(root.children).toHaveLength(2);
    await expect(root.tagName).toBe('DIV');
    await expect(root).not.toHaveAttribute('role');
  },
};

/**
 * An optional field says "(optional)" inside its label, so it's part of the
 * control's name, and the control isn't required. The marker is regular weight,
 * in the subtle text color.
 */
export const Optional: Story = {
  args: { isOptional: true },
  play: async ({ canvas, canvasElement }) => {
    const control = canvas.getByRole('textbox', { name: OPTIONAL_NAME });
    const marker = canvas.getByText('(optional)');

    await expect(control).not.toBeRequired();
    const label = readElement(marker.parentElement);

    await expect(label.tagName).toBe('LABEL');
    await expect(label.textContent).toBe('Email (optional)');
    await expect(
      readStyle({ cssProperty: 'font-weight', element: marker }),
    ).toBe('400');
    await expect(readStyle({ cssProperty: 'color', element: marker })).toBe(
      readTokenColor({
        container: canvasElement,
        token: '--dy-color-text-subtle',
      }),
    );
  },
};

/**
 * A description sits between the label and the control, and describes the
 * control to assistive technology. The field is still valid.
 */
export const WithDescription: Story = {
  args: { description: DESCRIPTION },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });
    const description = canvas.getByText(DESCRIPTION);

    await expect(description.tagName).toBe('P');
    await expect(description.id).toBe(`${control.id}-description`);
    await expect(control).toHaveAttribute('aria-describedby', description.id);
    await expect(control).toHaveAccessibleDescription(DESCRIPTION);
    await expect(control).not.toHaveAttribute('aria-invalid');
    await expect(
      description.getBoundingClientRect().bottom,
    ).toBeLessThanOrEqual(control.getBoundingClientRect().top);
  },
};

/**
 * An error message makes the field invalid and describes the control. It's an
 * icon and text, so color never carries it alone, and the icon is hidden from
 * assistive technology.
 */
export const WithError: Story = {
  args: { errorMessage: ERROR },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });
    const error = readElement(readParts(control).error);

    await expect(error.tagName).toBe('P');
    await expect(control).toBeInvalid();
    await expect(control).toHaveAttribute('aria-invalid', 'true');
    await expect(control).toHaveAttribute('aria-describedby', error.id);
    await expect(control).toHaveAccessibleDescription(ERROR);
    await expect(
      error.querySelector('[aria-hidden="true"] svg'),
    ).toBeInTheDocument();
    await expect(error.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      control.getBoundingClientRect().bottom,
    );
  },
};

/**
 * With both, the control's description is the hint first and then the error, in
 * light and dark mode.
 */
export const WithDescriptionAndError: Story = {
  render: (args) => (
    <div style={{ display: 'grid' }}>
      {COLOR_SCHEMES.map((colorScheme) => (
        <div
          key={colorScheme}
          style={{
            backgroundColor: 'var(--dy-color-surface-page)',
            colorScheme,
            padding: 'var(--dy-space-m)',
          }}
        >
          <Field
            {...args}
            isOptional
            description={DESCRIPTION}
            errorMessage={ERROR}
          />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const controls = canvas.getAllByRole('textbox', {
      name: OPTIONAL_NAME,
    });

    await expect(controls).toHaveLength(COLOR_SCHEMES.length);
    for (const control of controls) {
      await expect(control).toHaveAttribute(
        'aria-describedby',
        `${control.id}-description ${control.id}-error`,
      );
      await expect(control).toHaveAccessibleDescription(
        `${DESCRIPTION} ${ERROR}`,
      );
      await expect(control).toBeInvalid();
    }
    await expect(new Set(controls.map(readBorderColor)).size).toBe(
      COLOR_SCHEMES.length,
    );
  },
};

/**
 * An error can hold formatting, such as a `<strong>`. Assistive technology reads
 * its text.
 */
export const FormattedError: Story = {
  args: {
    errorMessage: (
      <>
        Enter an email with an <strong>@</strong> in it
      </>
    ),
  },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });

    await expect(canvas.getByText('@').tagName).toBe('STRONG');
    await expect(control).toBeInvalid();
    await expect(control).toHaveAccessibleDescription(
      'Enter an email with an @ in it',
    );
  },
};

/**
 * A description and an error that are empty, or only spaces, count as left out:
 * neither renders, and the field is valid.
 */
export const EmptyStrings: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      <Field {...args} description="" errorMessage="" label="Empty" />
      <Field {...args} description="   " errorMessage="   " label="Spaces" />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ['Empty', 'Spaces']) {
      const control = canvas.getByRole('textbox', { name });
      const { header, root } = readParts(control);

      await expect(control).not.toHaveAttribute('aria-describedby');
      await expect(control).not.toHaveAttribute('aria-invalid');
      await expect(header.children).toHaveLength(1);
      await expect(root.children).toHaveLength(2);
    }
  },
};

/**
 * A given `id` is the control's, and the description's and the error's ids are
 * based on it.
 */
export const GivenId: Story = {
  args: { description: DESCRIPTION, errorMessage: ERROR, id: 'contact-email' },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });

    await expect(control).toHaveAttribute('id', 'contact-email');
    await expect(canvas.getByText(LABEL)).toHaveAttribute(
      'for',
      'contact-email',
    );
    await expect(canvas.getByText(DESCRIPTION)).toHaveAttribute(
      'id',
      'contact-email-description',
    );
    await expect(readParts(control).error).toHaveTextContent(ERROR);
  },
};

/**
 * A click on the label moves focus to the control.
 */
export const LabelClick: Story = {
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });

    await expect(control).not.toHaveFocus();
    await userEvent.click(canvas.getByText(LABEL));
    await expect(control).toHaveFocus();
  },
};

/**
 * Tab reaches the control and nothing else in the field. Assistive technology is
 * given its role, name, description and invalid state, and the focus ring shows
 * around it. The ring has the same offset as every component's, and changes no
 * border.
 */
export const Keyboard: Story = {
  args: { description: DESCRIPTION, errorMessage: ERROR },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      <button type="button">Before</button>
      <Field {...args} />
      <button type="button">After</button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const control = canvas.getByRole('textbox', {
      description: `${DESCRIPTION} ${ERROR}`,
      name: LABEL,
    });
    const readOutline = () =>
      readStyle({ cssProperty: 'outline-style', element: control });
    const borderColor = readBorderColor(control);

    await expect(readOutline()).toBe('none');
    canvas.getByRole('button', { name: 'Before' }).focus();
    await userEvent.tab();

    await expect(control).toHaveFocus();
    await expect(control).toBeInvalid();
    await expect(control).toBeRequired();
    await expect(readOutline()).toBe('solid');
    await expect(
      readStyle({ cssProperty: 'outline-color', element: control }),
    ).toBe(
      readTokenColor({
        container: canvasElement,
        token: '--dy-color-border-focus',
      }),
    );
    await expect(
      readPixels({ cssProperty: 'outline-width', element: control }),
    ).toBe(
      measureToken({
        container: canvasElement,
        token: '--dy-border-width-focus',
      }),
    );
    await expect(
      readPixels({ cssProperty: 'outline-offset', element: control }),
    ).toBe(measureToken({ container: canvasElement, token: '--dy-space-2xs' }));
    await expect(readBorderColor(control)).toBe(borderColor);

    await userEvent.keyboard('me@example.com');
    await expect(control).toHaveValue('me@example.com');
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
    await expect(readOutline()).toBe('none');
  },
};

/**
 * On hover, the control's border gets stronger. An invalid control keeps its
 * negative border, so hover never hides the error.
 */
export const Hover: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      <Field {...args} id="hover-valid" label="Valid" />
      <Field
        {...args}
        errorMessage={ERROR}
        id="hover-invalid"
        label="Invalid"
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const valid = canvas.getByRole('textbox', { name: 'Valid' });
    const invalid = canvas.getByRole('textbox', { name: 'Invalid' });
    const readToken = (token: string) =>
      readTokenColor({ container: canvasElement, token });

    await expect(readBorderColor(valid)).toBe(
      readToken('--dy-color-border-default'),
    );
    await expect(readBorderColor(invalid)).toBe(
      readToken('--dy-color-border-negative'),
    );

    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    for (const { control, token } of [
      { control: valid, token: '--dy-color-border-strong' },
      { control: invalid, token: '--dy-color-border-negative' },
    ]) {
      const selector = `#${control.id}`;
      await commands.forcePseudoState(selector, ['hover']);
      try {
        await expect(readBorderColor(control)).toBe(readToken(token));
      } finally {
        await commands.forcePseudoState(selector, []);
      }
    }
  },
};

/**
 * In forced colors, the control keeps its border and its focus ring, and the
 * icon has its message's color. The message and icon still show the error when
 * every border is one color.
 */
export const ForcedColors: Story = {
  args: { errorMessage: ERROR },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });
    const error = readElement(readParts(control).error);
    const glyph = error.querySelector('svg > *');
    if (!glyph) {
      throw new Error("There's no glyph.");
    }

    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    await commands.emulateMedia({ forcedColors: 'active' });
    try {
      await userEvent.tab();
      await expect(control).toHaveFocus();
      await expect(
        readStyle({
          cssProperty: 'border-block-start-style',
          element: control,
        }),
      ).toBe('solid');
      await expect(
        readPixels({
          cssProperty: 'border-block-start-width',
          element: control,
        }),
      ).toBeGreaterThan(0);
      await expect(
        readStyle({ cssProperty: 'outline-style', element: control }),
      ).toBe('solid');
      await expect(readStyle({ cssProperty: 'stroke', element: glyph })).toBe(
        readStyle({ cssProperty: 'color', element: error }),
      );
    } finally {
      await commands.emulateMedia({ forcedColors: null });
    }
  },
};

/**
 * The field fills its container, with the reset's zero margins: all the space
 * comes from its gaps and the control's padding. The label and the control have
 * a line height of 1.5, the control's text is 16px or more, and it's at least
 * 44px tall.
 */
export const Layout: Story = {
  args: { description: DESCRIPTION, errorMessage: ERROR },
  render: (args) => (
    <div data-testid="container" style={{ inlineSize: '480px' }}>
      <Field {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });
    const label = canvas.getByText(LABEL);
    const { error, header, root } = readParts(control);
    const errorPart = readElement(error);
    const container = canvas.getByTestId('container');

    for (const { direction, element } of [
      { direction: 'column', element: root },
      { direction: 'column', element: header },
      { direction: 'row', element: errorPart },
    ]) {
      await expect(readStyle({ cssProperty: 'display', element })).toBe('flex');
      await expect(readStyle({ cssProperty: 'flex-direction', element })).toBe(
        direction,
      );
      await expect(readStyle({ cssProperty: 'padding', element })).toBe('0px');
      await expect(readStyle({ cssProperty: 'margin', element })).toBe('0px');
    }
    for (const element of [root, header, control, errorPart]) {
      await expect(element.getBoundingClientRect().width).toBeCloseTo(
        container.getBoundingClientRect().width,
        1,
      );
    }
    for (const element of [label, control, errorPart]) {
      await expect(
        readPixels({ cssProperty: 'line-height', element }) /
          readPixels({ cssProperty: 'font-size', element }),
      ).toBeCloseTo(1.5, 2);
    }
    await expect(
      readPixels({ cssProperty: 'font-size', element: control }),
    ).toBeGreaterThanOrEqual(16);
    await expect(control.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      measureToken({
        container: canvasElement,
        token: '--dy-size-component-m',
      }),
    );
    // Room for the label, two more lines and the gap when focus scrolls (D13).
    await expect(
      readPixels({
        cssProperty: 'scroll-margin-block-start',
        element: control,
      }),
    ).toBeCloseTo(
      3 * readPixels({ cssProperty: 'line-height', element: control }) +
        measureToken({ container: canvasElement, token: '--dy-space-xs' }),
      0,
    );
  },
};

/**
 * In a 320px container, with the WCAG 1.4.12 text-spacing overrides applied, a
 * long label, description and error all wrap, one long word included, at the
 * default text size and at 200%. Nothing is wider than the field, and the icon
 * stays beside the error's first line.
 */
export const LongContent: Story = {
  args: {
    description: `${LONG_TEXT} ${LONG_WORD}`,
    errorMessage: `${LONG_TEXT} ${LONG_WORD}`,
    isOptional: true,
    label: `${LONG_TEXT} ${LONG_WORD}`,
  },
  render: (args) => (
    <div
      data-testid="container"
      data-text-spacing="true"
      style={{ inlineSize: '320px' }}
    >
      <style>{TEXT_SPACING}</style>
      <Field {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox');
    const { error, header, root } = readParts(control);
    const headerParts = [...header.children].map(readElement);
    const errorPart = readElement(error);
    const iconSlot = readElement(errorPart.firstElementChild);
    const icon = readElement(iconSlot.firstElementChild);
    const errorText = readElement(errorPart.lastElementChild);
    const container = canvas.getByTestId('container');
    const rootStyle = document.documentElement.style;
    const originalFontSize = rootStyle.fontSize;

    try {
      for (const fontSize of ['100%', '200%']) {
        rootStyle.fontSize = fontSize;
        const containerRight = container.getBoundingClientRect().right;

        for (const element of [
          root,
          ...headerParts,
          control,
          errorPart,
          errorText,
        ]) {
          await expect(
            element.getBoundingClientRect().right,
          ).toBeLessThanOrEqual(containerRight);
          await expect(element.scrollWidth).toBeLessThanOrEqual(
            element.offsetWidth,
          );
        }
        for (const element of [...headerParts, errorText]) {
          // It wrapped: the text is taller than two of its lines.
          await expect(element.getBoundingClientRect().height).toBeGreaterThan(
            2 * readPixels({ cssProperty: 'line-height', element }),
          );
        }

        const lineHeight = readPixels({
          cssProperty: 'line-height',
          element: errorPart,
        });
        const iconBox = icon.getBoundingClientRect();

        await expect(iconSlot.getBoundingClientRect().height).toBeCloseTo(
          lineHeight,
          1,
        );
        await expect(iconBox.top + iconBox.height / 2).toBeCloseTo(
          errorText.getBoundingClientRect().top + lineHeight / 2,
          0,
        );
      }
    } finally {
      rootStyle.fontSize = originalFontSize;
    }
  },
};

/**
 * A control that differs sets a custom property in its own CSS, and Field's
 * class reads it: the minimum block size, the block padding and the padding at
 * the inline end. The padding at the inline start never changes. These sizes are
 * only for the test.
 */
export const ControlCustomProperties: Story = {
  render: (args) => (
    <>
      <style>{CONTROL_SIZES}</style>
      <Field {...args}>
        {({ className = '', ...controlProps }) => (
          <input {...controlProps} className={`${className} sized-control`} />
        )}
      </Field>
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });
    const read = (cssProperty: string) =>
      readPixels({ cssProperty, element: control });

    await expect(read('min-block-size')).toBe(120);
    await expect(read('padding-block-start')).toBe(20);
    await expect(read('padding-block-end')).toBe(20);
    await expect(read('padding-inline-end')).toBe(60);
    await expect(read('padding-inline-start')).toBe(
      measureToken({ container: canvasElement, token: '--dy-space-m' }),
    );
  },
};

/**
 * Every variant Figma's facts describe, compared with the rendered styles. It
 * proves which tokens render where. Layout, nesting and behavior rest on the
 * other stories.
 */
export const Conformance: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      {getConformanceVariants(CONFORMANCE_CASES).map((axes) => {
        const key = getConformanceKey(axes);
        return (
          <div key={key} data-conformance={key}>
            <Field
              {...args}
              errorMessage={axes.state === 'invalid' ? ERROR : undefined}
            />
          </div>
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
};
