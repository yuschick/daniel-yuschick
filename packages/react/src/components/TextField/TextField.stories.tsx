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
  readBorderColor,
  readElement,
  readPixels,
  readStyle,
  readTokenColor,
} from '@package-internal/utils/storybook';
import type { ConformanceLayers } from '@package-internal/utils/storybook';
import facts from '@package-specs/text-field/text-field.facts.json';
import { createRef, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { TextField } from './TextField';
import { TEXT_FIELD_TYPES } from './TextField.types';
import type { TextFieldProps, TextFieldType } from './TextField.types';

/** The type TextField extends, for the props table (TS-01, D5). */
const HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.InputHTMLAttributes<HTMLInputElement>, 'aria-describedby' | 'aria-disabled' | 'aria-invalid' | 'aria-label' | 'aria-labelledby' | 'aria-required' | 'children' | 'dangerouslySetInnerHTML' | 'defaultValue' | 'disabled' | 'id' | 'placeholder' | 'required' | 'role' | 'size' | 'type' | 'value'>";

const LABEL = 'Email';
const DESCRIPTION = 'Only to write back';
const ERROR = 'Enter your email';
const VALUE = 'me@example.com';

const LONG_TEXT =
  'The address you read every day, so the answer reaches you while the question is still fresh';
const LONG_WORD =
  'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz';

/**
 * An optional field's name. Browsers keep the space before the marker, but
 * Testing Library's name computation trims it, so here it may be missing.
 */
const OPTIONAL_NAME = /^Email ?\(optional\)$/;

const COLOR_SCHEMES = ['light', 'dark'] as const;

/** The role each type has in a browser. A password has none. */
const TYPE_ROLES: Record<TextFieldType, null | string> = {
  email: 'textbox',
  password: null,
  search: 'searchbox',
  tel: 'textbox',
  text: 'textbox',
  url: 'textbox',
};

/**
 * The text spacing a reader can set, at WCAG 1.4.12's values. It's scoped to
 * one story's container, because every story shares the Documentation page.
 */
const TEXT_SPACING =
  '[data-text-spacing="true"] * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } [data-text-spacing="true"] p { margin-block-end: 2em !important; }';

// alignCounter, alignPrimary and layoutMode: auto layout with no CSS value in
// the facts, checked in Field's own Layout story.
// The padding fields: Figma's raw 0 with no token, the reset's own baseline.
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

const CONTROL_PATH = 'root/1:Control (input)';
// Computed keys, because the naming rule reads a key with "Icon" in it as a name.
const ICON_SLOT_PATH = 'root/2:Error message/0:Icon slot';
const ICON_PATH = `${ICON_SLOT_PATH}/0:Icon (aria-hidden)`;

const HEADER_PART = ':scope > div > div:first-child';
const ERROR_PART = ':scope > div > p';
const ICON_SLOT_PART = `${ERROR_PART} > span:first-child`;

/** The layers checked on the `<input>`, so hover and focus can be forced on it. */
const CONTROL_LAYERS: ConformanceLayers = {
  [CONTROL_PATH]: {
    fields: { ...CONFORMANCE_BOX_FIELDS, minHeight: 'min-block-size' },
    // alignCounter, alignPrimary and layoutMode: the native control lays out
    // its own text.
    // itemSpacing: an `<input>` has nothing to space (Anatomy).
    ignored: ['alignCounter', 'alignPrimary', 'itemSpacing', 'layoutMode'],
    part: 'root',
  },
  [`${CONTROL_PATH}/2:Spacer`]: {
    fields: {},
    // fill and height: the Spacer is the value's own line box, which no
    // element renders (D20).
    ignored: ['fill', 'height'],
    part: 'root',
  },
  [`${CONTROL_PATH}/4:Focus ring`]: {
    fields: { stroke: 'outline-color', strokeWidth: 'outline-width' },
    // fill: the ring is the control's own outline, which has no fill (D8).
    // radius: the outline follows the control's radius (D8).
    // x and y: the ring's offset, checked by the Keyboard story (D8).
    ignored: ['fill', 'radius', 'x', 'y'],
    part: 'root',
    state: 'focus',
  },
};

/** Every other layer, checked under a `<div>` around the field. */
const FIELD_LAYERS: ConformanceLayers = {
  root: {
    fields: { ...FILL, itemSpacing: 'row-gap' },
    // width: the 360px specimen frame; the field fills its container (D7).
    ignored: [...LAYOUT_FIELDS, 'width'],
    none: NO_FILL,
    part: ':scope > div',
  },
  'root/0:Label and description': {
    fields: { ...FILL, itemSpacing: 'row-gap' },
    ignored: LAYOUT_FIELDS,
    none: NO_FILL,
    part: HEADER_PART,
  },
  'root/0:Label and description/0:Label row': {
    fields: FILL,
    // itemSpacing: the marker is inside the `<label>`, so the gap beside it is
    // a space character (Anatomy).
    ignored: [...LAYOUT_FIELDS, 'itemSpacing'],
    none: NO_FILL,
    part: 'label',
  },
  'root/0:Label and description/0:Label row/0:Label (label)': {
    fields: CONFORMANCE_TEXT_FIELDS,
    // letterSpacing: Figma's unbound 0, which is the inherited default.
    // lineHeight and textStyle: unbound or with no CSS equivalent, so Field
    // decides both (D1).
    ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
    part: 'label',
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
    // height: Figma's fixed 21px is one line of the error's body s, which
    // Field sets as 1lh (D1).
    // paddingTop: Field's slot is one line tall and centers the icon (D1).
    // itemSpacing: a raw 0 around one child.
    ignored: [...LAYOUT_FIELDS, 'height', 'itemSpacing'],
    none: NO_FILL,
    part: ICON_SLOT_PART,
  },
  [ICON_PATH]: {
    axes: { state: 'invalid' },
    fields: { ...FILL, height: 'block-size', width: 'inline-size' },
    none: NO_FILL,
    part: `${ICON_SLOT_PART} > span`,
  },
  [`${ICON_PATH}/0:Glyph`]: {
    axes: { state: 'invalid' },
    fields: FILL,
    // height and width: SVG geometry inside Icon (D1).
    ignored: ['height', 'width'],
    none: NO_FILL,
    part: `${ICON_SLOT_PART} svg`,
  },
  [`${ICON_PATH}/0:Glyph/0:Vector`]: {
    axes: { state: 'invalid' },
    fields: { fill: 'fill', stroke: 'stroke' },
    // height and width: SVG geometry inside Icon (D1).
    ignored: ['height', 'width'],
    none: { fill: 'none' },
    part: `${ICON_SLOT_PART} svg > *`,
  },
  'root/2:Error message/1:Error text': {
    axes: { state: 'invalid' },
    fields: CONFORMANCE_TEXT_FIELDS,
    // letterSpacing, lineHeight and textStyle: as the label's (D1).
    ignored: ['letterSpacing', 'lineHeight', 'textStyle'],
    part: `${ERROR_PART} > span:last-child`,
  },
};

/**
 * The cases for one half of the facts. A control can't be its own label's
 * ancestor, so the control's layers and the others are checked in two parts,
 * and every layer is in exactly one of them.
 */
const deriveCases = ({
  isControl,
  layers,
}: {
  isControl: boolean;
  layers: ConformanceLayers;
}) =>
  deriveConformanceCases({
    facts: {
      ...facts.payload,
      // Only the variant axis: the other defaults are Figma's sample content.
      properties: { state: facts.payload.properties.state },
      summarized: facts.payload.summarized.filter(
        ({ path }) => path.startsWith(CONTROL_PATH) === isControl,
      ),
    },
    layers,
  });

const CONTROL_CASES = deriveCases({ isControl: true, layers: CONTROL_LAYERS });
const FIELD_CASES = deriveCases({ isControl: false, layers: FIELD_LAYERS });

// These only compile while the types reject a field with no label, one that's
// controlled and uncontrolled at once, the attributes Field sets or rules out,
// and the types and the size TextField doesn't have (TS-08, D5, D6, D7, D13).
interface UnlabeledProps {
  name: string;
}
interface BothValuesProps {
  defaultValue: string;
  label: string;
  value: string;
}
/** Every key of every member of a union, so a key one member accepts counts. */
type KeysOfEach<Union> = Union extends unknown ? keyof Union : never;
const REJECTS_UNLABELED: UnlabeledProps extends TextFieldProps ? false : true =
  true;
const REJECTS_BOTH_VALUES: BothValuesProps extends TextFieldProps
  ? false
  : true = true;
const REJECTS_ATTRIBUTES: Extract<
  KeysOfEach<TextFieldProps>,
  | 'aria-describedby'
  | 'aria-disabled'
  | 'aria-invalid'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-required'
  | 'children'
  | 'className'
  | 'dangerouslySetInnerHTML'
  | 'disabled'
  | 'placeholder'
  | 'required'
  | 'role'
  | 'size'
  | 'style'
> extends never
  ? true
  : false = true;
const REJECTS_TYPES: Extract<
  NonNullable<TextFieldProps['type']>,
  'checkbox' | 'number'
> extends never
  ? true
  : false = true;

const meta = preview.meta({
  title: 'Components/TextField',
  component: TextField,
  args: {
    label: LABEL,
  },
  argTypes: {
    defaultValue: createArgType({
      description:
        'The value an uncontrolled field starts with, and goes back to when its form resets. Can’t be set with `value`.',
      type: 'string',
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
    ref: createArgType({
      description: 'A ref to the native `<input>`.',
      type: 'React.Ref<HTMLInputElement>',
    }),
    type: createArgType({
      defaultValue: 'text',
      description:
        'What the field holds, which sets the keyboard a phone shows and what the browser checks. A number that isn’t counted, such as a code, is `text` with `inputMode="numeric"`.',
      options: TEXT_FIELD_TYPES,
      type: 'TextFieldType',
    }),
    value: createArgType({
      description:
        'The value of a controlled field. Update it in `onChange`. Can’t be set with `defaultValue`.',
      type: 'string',
    }),
    ...createAdditionalTableGroups({ htmlAttributes: HTML_ATTRIBUTES }),
  },
  parameters: {
    ...createFigmaParameters({ facts }),
    docs: {
      description: {
        component: `A single-line text field on the native \`<input>\`, with a label, an optional description and an error message. It suits text, email addresses, passwords, phone numbers, URLs and search terms. Use \`Textarea\` for more than one line and \`Select\` to choose from a list.

\`\`\`tsx
import { TextField } from '@dy/react';

<TextField
  autoComplete="email"
  description="Only to write back"
  label="Email"
  name="email"
  type="email"
/>;
\`\`\`

**Help the browser fill it.** Pass \`type\`, \`autoComplete\` and \`inputMode\`, so the browser can fill the field and a phone shows the right keyboard. Set \`autoComplete\` on every field that asks for the person's own details. Never block pasting or password managers. Autofilled content keeps the browser's own colors.

**Required and optional.** A field is required unless \`isOptional\` is set, and then its label says "(optional)". There's no asterisk, so the form says once, in text, that fields are required unless marked optional. There's no placeholder and no disabled state either: put a hint in \`description\`, and leave out a field nobody can use, or explain it.

**The value.** The field holds its own value, starting from \`defaultValue\` if there is one. To control it, pass \`value\` and update it in \`onChange\`, which gets the native event in both modes. Change a controlled field through \`value\`, never by setting it on the element through \`ref\`: the next render would put the old one back.

\`\`\`tsx
// Uncontrolled
<TextField defaultValue="Helsinki" label="City" name="city" />;

// Controlled
const [city, setCity] = useState('Helsinki');

<TextField
  label="City"
  name="city"
  onChange={(event) => setCity(event.currentTarget.value)}
  value={city}
/>;
\`\`\`

**Errors.** TextField validates nothing. The browser's own constraints, such as \`required\`, \`type\` and \`minLength\`, decide what's wrong, and the app puts that into words: \`onInvalid\` reads \`validity\` and sets \`errorMessage\`. Write an error that says how to fix it. \`preventDefault()\` stops the browser's own bubble, which would repeat the error, and the focus move that comes with it, so the handler then focuses the first invalid control. Don't set \`noValidate\` on the form, because then a submit checks nothing.

\`\`\`tsx
const [error, setError] = useState('');

const handleInvalid = (event: React.InvalidEvent<HTMLInputElement>) => {
  const control = event.currentTarget;
  event.preventDefault();
  setError(
    control.validity.valueMissing
      ? 'Enter your email'
      : 'Enter an email with an @ in it, such as me@example.com',
  );
  if (control.form?.querySelector(':invalid') === control) {
    control.focus();
  }
};

<TextField
  autoComplete="email"
  errorMessage={error}
  label="Email"
  name="email"
  onInvalid={handleInvalid}
  type="email"
/>;
\`\`\`

**Announcing an error.** TextField isn't a live region. On submit, show every error and move focus to the first invalid control: focus reads its name, that it's invalid and its description. When you set an error without moving focus, such as on blur or after an async check, announce the message with \`useAnnouncer\`.`,
      },
    },
  },
});

/**
 * TextField in its bare minimum use and default state: a label above one empty,
 * required control of type `text`. The label is the control's name, and nothing
 * describes it or marks it invalid.
 */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });
    const root = readElement({ node: control.parentElement });

    await expect(canvas.getByText(LABEL).tagName).toBe('LABEL');
    await expect(control.tagName).toBe('INPUT');
    await expect(control).toHaveAttribute('type', 'text');
    await expect(control).toHaveValue('');
    await expect(control).toBeRequired();
    await expect(control).not.toHaveAttribute('aria-describedby');
    await expect(control).not.toHaveAttribute('aria-invalid');
    await expect(root.children).toHaveLength(2);
  },
});

/**
 * An optional field says "(optional)" inside its label, so it's part of the
 * control's name, and the control isn't required.
 */
export const Optional = meta.story({
  args: { isOptional: true },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: OPTIONAL_NAME });

    await expect(control).not.toBeRequired();
    await expect(canvas.getByText('(optional)').parentElement?.tagName).toBe(
      'LABEL',
    );
  },
});

/**
 * A description sits between the label and the control, and describes the
 * control to assistive technology. The field is still valid.
 */
export const WithDescription = meta.story({
  args: { description: DESCRIPTION },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });
    const description = canvas.getByText(DESCRIPTION);

    await expect(control).toHaveAttribute('aria-describedby', description.id);
    await expect(control).toHaveAccessibleDescription(DESCRIPTION);
    await expect(control).not.toHaveAttribute('aria-invalid');
    await expect(
      description.getBoundingClientRect().bottom,
    ).toBeLessThanOrEqual(control.getBoundingClientRect().top);
  },
});

/**
 * An error message below the control makes the field invalid and describes it.
 * It's an icon and text, so color never carries it alone, and the icon is hidden
 * from assistive technology.
 */
export const WithError = meta.story({
  args: { errorMessage: ERROR },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });
    const error = readElement({ node: control.nextElementSibling });

    await expect(error.tagName).toBe('P');
    await expect(control).toHaveAttribute('aria-invalid', 'true');
    await expect(control).toHaveAttribute('aria-describedby', error.id);
    await expect(control).toHaveAccessibleDescription(ERROR);
    await expect(
      error.querySelector('[aria-hidden="true"] svg'),
    ).toBeInTheDocument();
  },
});

/**
 * Everything the field can show, in light and dark mode: an optional field with
 * a value, a description and an error. The control's description is the hint
 * first and then the error.
 */
export const WithDescriptionAndError = meta.story({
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
          <TextField
            defaultValue={VALUE}
            description={DESCRIPTION}
            errorMessage={ERROR}
            isOptional
            label={args.label}
          />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const controls = canvas.getAllByRole('textbox', { name: OPTIONAL_NAME });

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
    // Each is drawn in its own mode, so axe measures both.
    await expect(new Set(controls.map(readBorderColor)).size).toBe(
      COLOR_SCHEMES.length,
    );
  },
});

/**
 * An error can hold formatting, such as a `<strong>`. Assistive technology reads
 * its text.
 */
export const FormattedError = meta.story({
  tags: ['test-only'],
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
});

/**
 * A description and an error that are empty, or only spaces, count as left out:
 * neither renders, and the field is valid.
 */
export const EmptyStrings = meta.story({
  tags: ['test-only'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      <TextField description="" errorMessage="" label="Empty" />
      <TextField description="   " errorMessage="   " label="Spaces" />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ['Empty', 'Spaces']) {
      const control = canvas.getByRole('textbox', { name });

      await expect(control).not.toHaveAttribute('aria-describedby');
      await expect(control).not.toHaveAttribute('aria-invalid');
      await expect(
        readElement({ node: control.parentElement }).querySelector('p'),
      ).toBeNull();
    }
  },
});

/**
 * Uncontrolled, the field holds its own value. It starts empty, or with
 * `defaultValue`, and `onChange` reports each change once.
 */
export const Uncontrolled = meta.story({
  args: { onChange: fn() },
  argTypes: {
    onChange: createArgType({
      category: 'HTML Attributes',
      description: 'Called with the native event on every change.',
      type: 'React.ChangeEventHandler<HTMLInputElement>',
    }),
  },
  render: ({ onChange }) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      <TextField label="City" onChange={onChange} />
      <TextField defaultValue="Finland" label="Country" onChange={onChange} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const city = canvas.getByRole('textbox', { name: 'City' });
    const country = canvas.getByRole('textbox', { name: 'Country' });

    await expect(city).toHaveValue('');
    await expect(country).toHaveValue('Finland');

    await userEvent.type(city, 'Oslo');
    await expect(city).toHaveValue('Oslo');
    await expect(args.onChange).toHaveBeenCalledTimes('Oslo'.length);

    await userEvent.type(country, '!');
    await expect(country).toHaveValue('Finland!');
    await expect(args.onChange).toHaveBeenCalledTimes('Oslo'.length + 1);
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ target: country, type: 'change' }),
    );
  },
});

/**
 * Controlled, the field shows `value`, which its parent updates in `onChange`.
 * The text below follows each change, and `onChange` runs once for each.
 */
export const Controlled = meta.story({
  args: { onChange: fn() },
  argTypes: Uncontrolled.input.argTypes,
  render: function Render({ onChange }) {
    const [city, setCity] = useState('Oslo');
    return (
      <>
        <TextField
          label="City"
          onChange={(event) => {
            onChange?.(event);
            setCity(event.currentTarget.value);
          }}
          value={city}
        />
        <output>{city}</output>
      </>
    );
  },
  play: async ({ args, canvas }) => {
    const control = canvas.getByRole('textbox', { name: 'City' });

    await expect(control).toHaveValue('Oslo');
    await userEvent.type(control, '!!');

    await expect(control).toHaveValue('Oslo!!');
    await expect(canvas.getByRole('status')).toHaveTextContent('Oslo!!');
    await expect(args.onChange).toHaveBeenCalledTimes(2);

    await userEvent.clear(control);
    await expect(control).toHaveValue('');
  },
});

/**
 * A controlled field whose parent keeps the old value: typing asks for a change
 * once per character, and the field goes back to `value` each time.
 */
export const ControlledRefusesChange = meta.story({
  tags: ['test-only'],
  args: { onChange: fn() },
  argTypes: Uncontrolled.input.argTypes,
  render: ({ onChange }) => (
    <TextField label="City" onChange={onChange} value="Oslo" />
  ),
  play: async ({ args, canvas }) => {
    const control = canvas.getByRole('textbox', { name: 'City' });

    await userEvent.type(control, '!!');

    await expect(args.onChange).toHaveBeenCalledTimes(2);
    await expect(control).toHaveValue('Oslo');
  },
});

/**
 * Resetting the form puts an uncontrolled field back to its `defaultValue`, as
 * on a native control. A controlled field keeps showing its `value`, because
 * only its parent changes it.
 */
export const FormReset = meta.story({
  tags: ['test-only'],
  render: function Render() {
    const [country, setCountry] = useState('Finland');
    return (
      <form
        aria-label="Address"
        style={{ display: 'grid', gap: 'var(--dy-space-l)' }}
      >
        <TextField defaultValue="Oslo" label="Uncontrolled" />
        <TextField
          label="Controlled"
          onChange={(event) => {
            setCountry(event.currentTarget.value);
          }}
          value={country}
        />
        <button type="reset">Reset</button>
      </form>
    );
  },
  play: async ({ canvas }) => {
    const uncontrolled = canvas.getByRole('textbox', { name: 'Uncontrolled' });
    const controlled = canvas.getByRole('textbox', { name: 'Controlled' });

    await userEvent.type(uncontrolled, '!');
    await userEvent.type(controlled, '!');
    await expect(uncontrolled).toHaveValue('Oslo!');

    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));

    await waitFor(() => expect(uncontrolled).toHaveValue('Oslo'));
    await waitFor(() => expect(controlled).toHaveValue('Finland!'));

    await userEvent.type(uncontrolled, '?');
    await expect(uncontrolled).toHaveValue('Oslo?');
  },
});

/**
 * The browser decides what's wrong, and the app puts it into words. On submit,
 * the `onInvalid` handler stops the browser's own bubble, sets `errorMessage`
 * and moves focus to the first invalid field.
 */
export const NativeValidation = meta.story({
  tags: ['test-only'],
  render: function Render() {
    const [errors, setErrors] = useState({ email: '', name: '' });
    const handleInvalid = (event: React.InvalidEvent<HTMLInputElement>) => {
      const control = event.currentTarget;
      const message = control.validity.valueMissing
        ? `Enter your ${control.name}`
        : 'Enter an email with an @ in it, such as me@example.com';
      event.preventDefault();
      setErrors((current) => ({ ...current, [control.name]: message }));
      if (control.form?.querySelector(':invalid') === control) {
        control.focus();
      }
    };
    return (
      <form
        aria-label="Contact"
        style={{ display: 'grid', gap: 'var(--dy-space-l)' }}
      >
        <TextField
          autoComplete="name"
          errorMessage={errors.name}
          label="Name"
          name="name"
          onInvalid={handleInvalid}
        />
        <TextField
          autoComplete="email"
          defaultValue="me"
          errorMessage={errors.email}
          label="Email"
          name="email"
          onInvalid={handleInvalid}
          type="email"
        />
        <button type="submit">Send</button>
      </form>
    );
  },
  play: async ({ canvas }) => {
    const name = canvas.getByRole('textbox', { name: 'Name' });
    const email = canvas.getByRole('textbox', { name: 'Email' });

    await expect(name).not.toHaveAttribute('aria-invalid');
    await expect(email).not.toHaveAttribute('aria-invalid');
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));

    await waitFor(() =>
      expect(name).toHaveAccessibleDescription('Enter your name'),
    );
    await expect(email).toHaveAccessibleDescription(
      'Enter an email with an @ in it, such as me@example.com',
    );
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(name).toHaveFocus();
  },
});

/**
 * A click on the label moves focus to the control.
 */
export const LabelClick = meta.story({
  tags: ['test-only'],
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });

    await expect(control).not.toHaveFocus();
    await userEvent.click(canvas.getByText(LABEL));
    await expect(control).toHaveFocus();
  },
});

/**
 * Tab reaches the control and nothing else in the field, and it takes typed and
 * pasted text. Assistive technology is given its role, name, description,
 * required and invalid states. The focus ring shows around it, at the same
 * offset as every component's, and the negative border stays.
 */
export const Keyboard = meta.story({
  tags: ['test-only'],
  render: ({ label }) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      <button type="button">Before</button>
      <TextField
        description={DESCRIPTION}
        errorMessage={ERROR}
        label={label}
        type="email"
      />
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

    await expect(readOutline()).toBe('none');
    canvas.getByRole('button', { name: 'Before' }).focus();
    await userEvent.tab();

    await expect(control).toHaveFocus();
    await expect(control).toHaveAttribute('aria-invalid', 'true');
    await expect(control).toBeRequired();
    await expect(readOutline()).toBe('solid');
    await expect(
      readPixels({ cssProperty: 'outline-offset', element: control }),
    ).toBe(measureToken({ container: canvasElement, token: '--dy-space-2xs' }));
    await expect(readBorderColor(control)).toBe(
      readTokenColor({
        container: canvasElement,
        token: '--dy-color-border-negative',
      }),
    );

    await userEvent.keyboard('me@');
    await userEvent.paste('example.com');
    await expect(control).toHaveValue(VALUE);

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
    await expect(readOutline()).toBe('none');
  },
});

/**
 * `readOnly` works as on a native control, with no look of its own: Tab still
 * reaches the field and its value can't be changed.
 */
export const ReadOnly = meta.story({
  render: ({ label }) => (
    <TextField defaultValue={VALUE} label={label} readOnly />
  ),
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });

    await userEvent.tab();
    await expect(control).toHaveFocus();
    await expect(control).toHaveAttribute('readonly');
    await expect(
      readStyle({ cssProperty: 'outline-style', element: control }),
    ).toBe('solid');

    await userEvent.keyboard('!');
    await expect(control).toHaveValue(VALUE);
  },
});

/**
 * On hover, the control's border gets stronger. An invalid field keeps its
 * negative border, so hover never hides the error.
 */
export const Hover = meta.story({
  tags: ['test-only'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      <TextField id="text-field-hover-valid" label="Valid" />
      <TextField
        errorMessage={ERROR}
        id="text-field-hover-invalid"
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
});

/**
 * In forced colors, the control keeps its border and its focus ring, and the
 * error keeps its icon and text, so it still shows when every border is one
 * color.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  args: { errorMessage: ERROR },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });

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
      await expect(canvas.getByText(ERROR)).toBeVisible();
      await expect(
        readElement({ node: control.nextElementSibling }).querySelector('svg'),
      ).toBeVisible();
    } finally {
      await commands.emulateMedia({ forcedColors: null });
    }
  },
});

/**
 * In a 320px container, with the WCAG 1.4.12 text-spacing overrides applied, a
 * long label, description and error all wrap, one long word included, at the
 * default text size and at 200%. The control is exactly as wide as its container
 * and at least 44px tall, and a value longer than it scrolls inside.
 */
export const NarrowWithTextSpacing = meta.story({
  tags: ['test-only'],
  render: () => (
    <div
      data-testid="container"
      data-text-spacing="true"
      style={{ inlineSize: '320px' }}
    >
      <style>{TEXT_SPACING}</style>
      <TextField
        defaultValue={LONG_TEXT}
        description={`${LONG_TEXT} ${LONG_WORD}`}
        errorMessage={`${LONG_TEXT} ${LONG_WORD}`}
        isOptional
        label={`${LONG_TEXT} ${LONG_WORD}`}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const control = canvas.getByRole('textbox');
    const container = canvas.getByTestId('container');
    const root = readElement({ node: control.parentElement });
    const texts = [...root.querySelectorAll('label, p')].map((node) =>
      readElement({ node }),
    );
    const rootStyle = document.documentElement.style;
    const originalFontSize = rootStyle.fontSize;

    await expect(texts).toHaveLength(3);
    try {
      for (const fontSize of ['100%', '200%']) {
        rootStyle.fontSize = fontSize;

        await expect(control.offsetWidth).toBe(container.offsetWidth);
        await expect(control.scrollWidth).toBeGreaterThan(control.clientWidth);
        await expect(control.offsetHeight).toBeGreaterThanOrEqual(
          measureToken({
            container: canvasElement,
            token: '--dy-size-component-m',
          }),
        );
        await expect(root.scrollWidth).toBeLessThanOrEqual(
          container.offsetWidth,
        );
        for (const text of texts) {
          // It wrapped: the text is taller than two of its lines.
          await expect(text.offsetHeight).toBeGreaterThan(
            2 * readPixels({ cssProperty: 'line-height', element: text }),
          );
          await expect(text.scrollWidth).toBeLessThanOrEqual(text.offsetWidth);
        }
      }
    } finally {
      rootStyle.fontSize = originalFontSize;
    }
  },
});

/**
 * Each `type` reaches the `<input>`, with the role the browser gives it. All six
 * have one size and shape, because the browser's own look is off.
 */
export const Types = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      {TEXT_FIELD_TYPES.map((type) => (
        <TextField key={type} label={`A field for ${type}`} type={type} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const shapes = new Set<string>();
    for (const type of TEXT_FIELD_TYPES) {
      const name = `A field for ${type}`;
      const role = TYPE_ROLES[type];
      const control = canvas.getByLabelText(name);

      await expect(control).toHaveAttribute('type', type);
      if (role) {
        await expect(canvas.getByRole(role, { name })).toBe(control);
      }
      await expect(
        readStyle({ cssProperty: 'appearance', element: control }),
      ).toBe('none');
      const { height, width } = control.getBoundingClientRect();
      shapes.add(
        [
          height,
          width,
          ...[
            'background-color',
            'border-block-start-color',
            'border-block-start-width',
            'border-start-start-radius',
            'padding-block-start',
            'padding-inline-start',
          ].map((cssProperty) => readStyle({ cssProperty, element: control })),
        ].join(' '),
      );
    }

    await expect(shapes.size).toBe(1);
  },
});

const inputRef = createRef<HTMLInputElement>();

/**
 * `ref`, `id` and the native attributes reach the `<input>`, not the elements
 * around it.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  render: ({ label }) => (
    <TextField
      ref={inputRef}
      autoComplete="one-time-code"
      data-analytics="code"
      id="sign-in-code"
      inputMode="numeric"
      label={label}
      maxLength={6}
      name="code"
    />
  ),
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });

    await expect(REJECTS_UNLABELED).toBe(true);
    await expect(REJECTS_BOTH_VALUES).toBe(true);
    await expect(REJECTS_ATTRIBUTES).toBe(true);
    await expect(REJECTS_TYPES).toBe(true);

    await expect(inputRef.current).toBe(control);
    await expect(control).toHaveAttribute('autocomplete', 'one-time-code');
    await expect(control).toHaveAttribute('data-analytics', 'code');
    await expect(control).toHaveAttribute('id', 'sign-in-code');
    await expect(control).toHaveAttribute('inputmode', 'numeric');
    await expect(control).toHaveAttribute('maxlength', '6');
    await expect(control).toHaveAttribute('name', 'code');
    await expect(canvas.getByText(LABEL)).toHaveAttribute(
      'for',
      'sign-in-code',
    );
  },
});

/**
 * Every variant Figma's facts describe, compared with the rendered styles. The
 * first group checks the `<input>` in each state, hover and focus included, and
 * the second checks the parts around it. It proves which tokens render where.
 * Layout and behavior rest on the other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: ({ label }) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      <div
        data-testid="controls"
        style={{ display: 'grid', gap: 'var(--dy-space-l)' }}
      >
        {getConformanceVariants(CONTROL_CASES).map((axes) => {
          const key = getConformanceKey(axes);
          return (
            <TextField
              key={key}
              data-conformance={key}
              errorMessage={axes.state === 'invalid' ? ERROR : undefined}
              label={`${label}, ${key}`}
            />
          );
        })}
      </div>
      <div
        data-testid="fields"
        style={{ display: 'grid', gap: 'var(--dy-space-l)' }}
      >
        {getConformanceVariants(FIELD_CASES).map((axes) => {
          const key = getConformanceKey(axes);
          return (
            <div key={key} data-conformance={key}>
              <TextField
                errorMessage={axes.state === 'invalid' ? ERROR : undefined}
                label={label}
              />
            </div>
          );
        })}
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Each group on its own, because both hold a default and an invalid variant.
    const failures = [
      await checkConformance({
        canvasElement: canvas.getByTestId('controls'),
        cases: CONTROL_CASES,
      }),
      await checkConformance({
        canvasElement: canvas.getByTestId('fields'),
        cases: FIELD_CASES,
      }),
    ].flatMap((groupFailures) => groupFailures ?? []);

    await expect(failures).toEqual([]);
  },
});
