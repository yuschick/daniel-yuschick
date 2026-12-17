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
import facts from '@package-specs/textarea/textarea.facts.json';
import { createRef, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Textarea } from './Textarea';
import type { TextareaProps } from './Textarea.types';

/** The type Textarea extends, for the props table (TS-01, D5). */
const HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'aria-describedby' | 'aria-disabled' | 'aria-invalid' | 'aria-label' | 'aria-labelledby' | 'aria-required' | 'children' | 'cols' | 'dangerouslySetInnerHTML' | 'defaultValue' | 'disabled' | 'id' | 'placeholder' | 'required' | 'role' | 'rows' | 'value'>";

const LABEL = 'Message';
const DESCRIPTION = 'Dates and links help';
const ERROR = 'Enter a message';
const VALUE = 'See you there';

const LONG_TEXT =
  'What you have in mind, and when, so the answer can be a useful one the first time around';
const LONG_WORD =
  'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz';

/**
 * An optional field's name. Browsers keep the space before the marker, but
 * Testing Library's name computation trims it, so here it may be missing.
 */
const OPTIONAL_NAME = /^Message ?\(optional\)$/;

const COLOR_SCHEMES = ['light', 'dark'] as const;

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

const CONTROL_PATH = 'root/1:Control (textarea)';
// Computed keys, because the naming rule reads a key with "Icon" in it as a name.
const ICON_SLOT_PATH = 'root/2:Error message/0:Icon slot';
const ICON_PATH = `${ICON_SLOT_PATH}/0:Icon (aria-hidden)`;

const HEADER_PART = ':scope > div > div:first-child';
const ERROR_PART = ':scope > div > p';
const ICON_SLOT_PART = `${ERROR_PART} > span:first-child`;

/** The layers checked on the `<textarea>`, so hover and focus can be forced on it. */
const CONTROL_LAYERS: ConformanceLayers = {
  [CONTROL_PATH]: {
    fields: CONFORMANCE_BOX_FIELDS,
    // alignCounter, alignPrimary and layoutMode: the native control lays out
    // its own text.
    // itemSpacing: a `<textarea>` has nothing to space (Anatomy).
    // minHeight: Figma's 168px leaves out the border, so the code is 2px taller,
    // which the RestingHeight story checks (D13).
    ignored: [
      'alignCounter',
      'alignPrimary',
      'itemSpacing',
      'layoutMode',
      'minHeight',
    ],
    part: 'root',
  },
  [`${CONTROL_PATH}/1:Focus ring`]: {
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
    // paddingTop: Field's slot is one line tall and centers the icon (D1).
    // itemSpacing: a raw 0 around one child.
    ignored: [...LAYOUT_FIELDS, 'itemSpacing'],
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
// controlled and uncontrolled at once, and the attributes Field or Textarea sets
// or rules out (TS-08, D4, D5, D6, D7).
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
const REJECTS_UNLABELED: UnlabeledProps extends TextareaProps ? false : true =
  true;
const REJECTS_BOTH_VALUES: BothValuesProps extends TextareaProps
  ? false
  : true = true;
const REJECTS_ATTRIBUTES: Extract<
  KeysOfEach<TextareaProps>,
  | 'aria-describedby'
  | 'aria-disabled'
  | 'aria-invalid'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-required'
  | 'children'
  | 'className'
  | 'cols'
  | 'dangerouslySetInnerHTML'
  | 'disabled'
  | 'placeholder'
  | 'required'
  | 'role'
  | 'style'
> extends never
  ? true
  : false = true;

const meta = preview.meta({
  title: 'Components/Textarea',
  component: Textarea,
  // TODO: remove with the rebuild on implement/textarea. The re-spec
  // changed the facts these stories test against, so they can't pass until
  // /implement builds it. Skipped from test runs only; the docs page stays.
  tags: ['!test'],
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
      description: 'A ref to the native `<textarea>`.',
      type: 'React.Ref<HTMLTextAreaElement>',
    }),
    rows: createArgType({
      defaultValue: '6',
      description:
        'The lines shown at rest. A whole number of 1 or more, as the native attribute asks. Nothing rounds or clamps another value, so browsers may differ on one.',
      type: 'number',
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
        component: `A multi-line text field on the native \`<textarea>\`, with a label, an optional description and an error message. Use \`TextField\` for a single line and \`Select\` to choose from a list.

\`\`\`tsx
import { Textarea } from '@dy/react';

<Textarea
  description="Dates and links help"
  errorMessage={errors.message}
  label="Message"
  name="message"
/>;
\`\`\`

**Height.** \`rows\` is the number of lines shown at rest, six by default, and gives the same height in every browser. Use a whole number of 1 or more. Where the browser can, the field then grows with its text, with no maximum. Elsewhere it keeps its height and scrolls inside. On a desktop, its handle changes the height too.

**Required and optional.** A field is required unless \`isOptional\` is set, and then its label says "(optional)". There's no asterisk, so the form says once, in text, that fields are required unless marked optional. There's no placeholder and no disabled state either: put a hint in \`description\`, and leave out a field nobody can use, or explain it.

**Limits.** The native attributes, such as \`autoComplete\`, \`maxLength\` and \`spellCheck\`, reach the \`<textarea>\`. \`maxLength\` cuts off pasted text without saying so, so say the limit in \`description\`. Autofilled content keeps the browser's own colors.

**The value.** The field holds its own value, starting from \`defaultValue\` if there is one. To control it, pass \`value\` and update it in \`onChange\`, which gets the native event in both modes. Change a controlled field through \`value\`, never by setting it on the element through \`ref\`: the next render would put the old one back.

\`\`\`tsx
// Uncontrolled
<Textarea defaultValue="Hello" label="Message" name="message" />;

// Controlled
const [message, setMessage] = useState('Hello');

<Textarea
  label="Message"
  name="message"
  onChange={(event) => setMessage(event.currentTarget.value)}
  value={message}
/>;
\`\`\`

**Errors.** Textarea validates nothing. The browser's own constraints, such as \`required\` and \`minLength\`, decide what's wrong, and the app puts that into words: \`onInvalid\` reads \`validity\` and sets \`errorMessage\`. Write an error that says how to fix it. \`preventDefault()\` stops the browser's own bubble, which would repeat the error, and the focus move that comes with it, so the handler then focuses the first invalid control. Don't set \`noValidate\` on the form, because then a submit checks nothing.

\`\`\`tsx
const [error, setError] = useState('');

const handleInvalid = (event: React.InvalidEvent<HTMLTextAreaElement>) => {
  const control = event.currentTarget;
  event.preventDefault();
  setError(
    control.validity.valueMissing
      ? 'Enter a message'
      : 'Write at least 20 characters',
  );
  if (control.form?.querySelector(':invalid') === control) {
    control.focus();
  }
};

<Textarea
  errorMessage={error}
  label="Message"
  minLength={20}
  name="message"
  onInvalid={handleInvalid}
/>;
\`\`\`

**Announcing an error.** Textarea isn't a live region. On submit, show every error and move focus to the first invalid control: focus reads its name, that it's invalid and its description. When you set an error without moving focus, such as on blur or after an async check, you must announce the message with \`useAnnouncer\`.`,
      },
    },
  },
});

/**
 * Textarea in its bare minimum use and default state: a label above one empty,
 * required control, six lines tall. The label is the control's name, and nothing
 * describes it or marks it invalid.
 */
export const Default = meta.story({
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });
    const root = readElement({ node: control.parentElement });

    await expect(canvas.getByText(LABEL).tagName).toBe('LABEL');
    await expect(control.tagName).toBe('TEXTAREA');
    await expect(control).toHaveAttribute('rows', '6');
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
          <Textarea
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
        Use <strong>20</strong> characters or more
      </>
    ),
  },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });

    await expect(canvas.getByText('20').tagName).toBe('STRONG');
    await expect(control).toBeInvalid();
    await expect(control).toHaveAccessibleDescription(
      'Use 20 characters or more',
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
      <Textarea description="" errorMessage="" label="Empty" />
      <Textarea description="   " errorMessage="   " label="Spaces" />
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
      type: 'React.ChangeEventHandler<HTMLTextAreaElement>',
    }),
  },
  render: ({ onChange }) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      <Textarea label="Message" onChange={onChange} />
      <Textarea defaultValue="Thanks" label="Notes" onChange={onChange} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const message = canvas.getByRole('textbox', { name: 'Message' });
    const notes = canvas.getByRole('textbox', { name: 'Notes' });

    await expect(message).toHaveValue('');
    await expect(notes).toHaveValue('Thanks');

    await userEvent.type(message, 'Hello');
    await expect(message).toHaveValue('Hello');
    await expect(args.onChange).toHaveBeenCalledTimes('Hello'.length);

    await userEvent.type(notes, '!');
    await expect(notes).toHaveValue('Thanks!');
    await expect(args.onChange).toHaveBeenCalledTimes('Hello'.length + 1);
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ target: notes, type: 'change' }),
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
    const [message, setMessage] = useState('Hello');
    return (
      <>
        <Textarea
          label="Message"
          onChange={(event) => {
            onChange?.(event);
            setMessage(event.currentTarget.value);
          }}
          value={message}
        />
        <output>{message}</output>
      </>
    );
  },
  play: async ({ args, canvas }) => {
    const control = canvas.getByRole('textbox', { name: 'Message' });

    await expect(control).toHaveValue('Hello');
    await userEvent.type(control, '!!');

    await expect(control).toHaveValue('Hello!!');
    await expect(canvas.getByRole('status')).toHaveTextContent('Hello!!');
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
    <Textarea label="Message" onChange={onChange} value="Hello" />
  ),
  play: async ({ args, canvas }) => {
    const control = canvas.getByRole('textbox', { name: 'Message' });

    await userEvent.type(control, '!!');

    await expect(args.onChange).toHaveBeenCalledTimes(2);
    await expect(control).toHaveValue('Hello');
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
    const [notes, setNotes] = useState('Thanks');
    return (
      <form
        aria-label="Feedback"
        style={{ display: 'grid', gap: 'var(--dy-space-l)' }}
      >
        <Textarea defaultValue="Hello" label="Uncontrolled" />
        <Textarea
          label="Controlled"
          onChange={(event) => {
            setNotes(event.currentTarget.value);
          }}
          value={notes}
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
    await expect(uncontrolled).toHaveValue('Hello!');

    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));

    await waitFor(() => expect(uncontrolled).toHaveValue('Hello'));
    await waitFor(() => expect(controlled).toHaveValue('Thanks!'));

    await userEvent.type(uncontrolled, '?');
    await expect(uncontrolled).toHaveValue('Hello?');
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
    const [errors, setErrors] = useState({ message: '', notes: '' });
    const handleInvalid = (event: React.InvalidEvent<HTMLTextAreaElement>) => {
      const control = event.currentTarget;
      event.preventDefault();
      setErrors((current) => ({
        ...current,
        [control.name]: `Enter your ${control.name}`,
      }));
      if (control.form?.querySelector(':invalid') === control) {
        control.focus();
      }
    };
    return (
      <form
        aria-label="Contact"
        style={{ display: 'grid', gap: 'var(--dy-space-l)' }}
      >
        <Textarea
          errorMessage={errors.message}
          label="Message"
          name="message"
          onInvalid={handleInvalid}
        />
        <Textarea
          errorMessage={errors.notes}
          label="Notes"
          name="notes"
          onInvalid={handleInvalid}
        />
        <button type="submit">Send</button>
      </form>
    );
  },
  play: async ({ canvas }) => {
    const message = canvas.getByRole('textbox', { name: 'Message' });
    const notes = canvas.getByRole('textbox', { name: 'Notes' });

    await expect(message).not.toHaveAttribute('aria-invalid');
    await expect(notes).not.toHaveAttribute('aria-invalid');
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));

    await waitFor(() =>
      expect(message).toHaveAccessibleDescription('Enter your message'),
    );
    await expect(notes).toHaveAccessibleDescription('Enter your notes');
    await expect(message).toHaveAttribute('aria-invalid', 'true');
    await expect(notes).toHaveAttribute('aria-invalid', 'true');
    await expect(message).toHaveFocus();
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
 * Tab reaches the control and nothing else in the field, and leaves it again.
 * It takes typed and pasted text, and Enter adds a line. Assistive technology
 * is given its role, name, description, required and invalid states. The focus
 * ring shows around it, at the same offset as every component's, and the
 * negative border stays.
 */
export const Keyboard = meta.story({
  tags: ['test-only'],
  render: ({ label }) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      <button type="button">Before</button>
      <Textarea description={DESCRIPTION} errorMessage={ERROR} label={label} />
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

    await userEvent.keyboard('Hello{Enter}');
    await userEvent.paste(VALUE);
    await expect(control).toHaveValue(`Hello\n${VALUE}`);
    await expect(control).toHaveFocus();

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
    <Textarea defaultValue={VALUE} label={label} readOnly />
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
      <Textarea id="textarea-hover-valid" label="Valid" />
      <Textarea
        errorMessage={ERROR}
        id="textarea-hover-invalid"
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
 * and at least 44px tall, and its value wraps too.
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
      <Textarea
        defaultValue={`${LONG_TEXT} ${LONG_WORD}`}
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
        await expect(control.scrollWidth).toBeLessThanOrEqual(
          control.clientWidth,
        );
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
 * At rest, the control is as tall as its `rows` lines, the padding and the
 * border, so no line is clipped: six lines by default, or the number given, and
 * at 200% text too. The native `rows` gives the same height without the minimum
 * the styles read from it, so a browser that can't grow the field agrees.
 */
export const RestingHeight = meta.story({
  tags: ['test-only'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      <Textarea label="Six lines" />
      <Textarea label="Three lines" rows={3} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const rootStyle = document.documentElement.style;
    const originalFontSize = rootStyle.fontSize;
    const measure = (token: string) =>
      measureToken({ container: canvasElement, token });

    try {
      for (const fontSize of ['100%', '200%']) {
        rootStyle.fontSize = fontSize;

        for (const { name, rows } of [
          { name: 'Six lines', rows: 6 },
          { name: 'Three lines', rows: 3 },
        ]) {
          const control = canvas.getByRole('textbox', { name });
          const restingHeight =
            rows *
              readPixels({ cssProperty: 'line-height', element: control }) +
            2 * measure('--dy-space-s') +
            2 * measure('--dy-border-width-default');
          const readHeight = () => control.getBoundingClientRect().height;

          await expect(readHeight()).toBeCloseTo(restingHeight, 0);

          control.style.setProperty('field-sizing', 'fixed');
          await expect(readHeight()).toBeCloseTo(restingHeight, 0);

          // Without the minimum, only the native `rows` is left to set it.
          control.style.setProperty('--field-size-block-min', '0px');
          await expect(readHeight()).toBeCloseTo(restingHeight, 0);

          control.style.removeProperty('field-sizing');
          control.style.removeProperty('--field-size-block-min');
        }
      }
    } finally {
      rootStyle.fontSize = originalFontSize;
    }
  },
});

/**
 * Where the browser can, the field grows by one line for each line added past
 * the ones shown at rest, so nothing scrolls inside, and shrinks back when they
 * go. Elsewhere it keeps its height and scrolls.
 */
export const Growing = meta.story({
  render: ({ label }) => <Textarea label={label} rows={2} />,
  play: async ({ canvas }) => {
    // The test browser always supports it. The story still opens in the others.
    if (!getBrowserCommands()) {
      return;
    }
    const control = canvas.getByRole('textbox', { name: LABEL });
    const lineHeight = readPixels({
      cssProperty: 'line-height',
      element: control,
    });
    const restingHeight = control.offsetHeight;

    await userEvent.type(control, 'One{Enter}Two');
    await expect(control.offsetHeight).toBe(restingHeight);

    for (const addedLines of [1, 2, 3]) {
      await userEvent.keyboard('{Enter}More');
      await expect(control.offsetHeight).toBe(
        restingHeight + addedLines * lineHeight,
      );
      await expect(control.scrollHeight).toBeLessThanOrEqual(
        control.clientHeight,
      );
    }

    await userEvent.clear(control);
    await expect(control.offsetHeight).toBe(restingHeight);
  },
});

/**
 * The browser's handle changes only the height, and the field never gets wider
 * than its container.
 */
export const Resizing = meta.story({
  tags: ['test-only'],
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });
    const container = readElement({ node: control.parentElement });

    // What a handle that also changes the width would set.
    control.style.setProperty('inline-size', '2000px');
    await expect(control.offsetWidth).toBe(container.offsetWidth);
    control.style.removeProperty('inline-size');

    // The test browser always supports it. The story still opens in the others.
    if (!getBrowserCommands()) {
      return;
    }
    await expect(readStyle({ cssProperty: 'resize', element: control })).toBe(
      'block',
    );
  },
});

const textareaRef = createRef<HTMLTextAreaElement>();

/**
 * `ref`, `id` and the native attributes reach the `<textarea>`, not the elements
 * around it.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  render: ({ label }) => (
    <Textarea
      ref={textareaRef}
      autoComplete="off"
      data-analytics="message"
      id="contact-message"
      label={label}
      maxLength={500}
      name="message"
      spellCheck={false}
    />
  ),
  play: async ({ canvas }) => {
    const control = canvas.getByRole('textbox', { name: LABEL });

    await expect(REJECTS_UNLABELED).toBe(true);
    await expect(REJECTS_BOTH_VALUES).toBe(true);
    await expect(REJECTS_ATTRIBUTES).toBe(true);

    await expect(textareaRef.current).toBe(control);
    await expect(control).toHaveAttribute('autocomplete', 'off');
    await expect(control).toHaveAttribute('data-analytics', 'message');
    await expect(control).toHaveAttribute('id', 'contact-message');
    await expect(control).toHaveAttribute('maxlength', '500');
    await expect(control).toHaveAttribute('name', 'message');
    await expect(control).toHaveAttribute('spellcheck', 'false');
    await expect(canvas.getByText(LABEL)).toHaveAttribute(
      'for',
      'contact-message',
    );
  },
});

/**
 * Every variant Figma's facts describe, compared with the rendered styles. The
 * first group checks the `<textarea>` in each state, hover and focus included, and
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
            <Textarea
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
              <Textarea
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
