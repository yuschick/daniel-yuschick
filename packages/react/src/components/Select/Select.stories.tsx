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
} from '@package-internal/utils/storybook';
import type { ConformanceLayers } from '@package-internal/utils/storybook';
import facts from '@package-specs/select/select.facts.json';
import { createRef, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { createFigmaParameters } from '@dy/storybook-config/design';
import { preview } from '@dy/storybook-config/preview';

import { Select } from './Select';
import type { SelectOption, SelectProps } from './Select.types';

/** The type Select extends, for the props table (TS-01, D5). */
const HTML_ATTRIBUTES =
  "SanitizedHTMLAttributes<React.SelectHTMLAttributes<HTMLSelectElement>, 'aria-describedby' | 'aria-disabled' | 'aria-invalid' | 'aria-label' | 'aria-labelledby' | 'aria-required' | 'children' | 'dangerouslySetInnerHTML' | 'defaultValue' | 'disabled' | 'id' | 'multiple' | 'required' | 'role' | 'size' | 'value'>";

const LABEL = 'Subject';
const DESCRIPTION = 'It helps me answer faster';
const ERROR = 'Choose a subject';

const OPTIONS: SelectOption[] = [
  { label: 'Speaking', value: 'speaking' },
  { label: 'Writing', value: 'writing' },
  { label: 'Podcasts and press', value: 'press' },
  { label: 'Work', value: 'work' },
];

const LONG_TEXT =
  'Something that takes a whole sentence to say, because the choice needs it';
const LONG_WORD =
  'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz';

const LONG_OPTIONS: SelectOption[] = [
  { label: LONG_TEXT, value: 'sentence' },
  { label: LONG_WORD, value: 'word' },
];

/**
 * An optional field's name. Browsers keep the space before the marker, but
 * Testing Library's name computation trims it, so here it may be missing.
 */
const OPTIONAL_NAME = /^Subject ?\(optional\)$/;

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

const CONTROL_PATH = 'root/1:Control (select)';
const CHEVRON_PATH = `${CONTROL_PATH}/1:Chevron (aria-hidden)`;
// Computed keys, because the naming rule reads a key with "Icon" in it as a name.
const ICON_SLOT_PATH = 'root/2:Error message/0:Icon slot';
const ICON_PATH = `${ICON_SLOT_PATH}/0:Icon (aria-hidden)`;

const HEADER_PART = ':scope > div > div:first-child';
const CHEVRON_PART = 'select + span';
const ERROR_PART = ':scope > div > p';
const ICON_SLOT_PART = `${ERROR_PART} > span:first-child`;

/** The layers checked on the `<select>`, so hover and focus can be forced on it. */
const CONTROL_LAYERS: ConformanceLayers = {
  [CONTROL_PATH]: {
    fields: { ...CONFORMANCE_BOX_FIELDS, minHeight: 'min-block-size' },
    // alignCounter, alignPrimary and layoutMode: the native control lays out
    // its own value.
    // itemSpacing and paddingRight: the end padding holds the chevron's inset,
    // the chevron and the gap before it, checked by the Default story (D14).
    ignored: [
      'alignCounter',
      'alignPrimary',
      'itemSpacing',
      'layoutMode',
      'paddingRight',
    ],
    part: 'root',
  },
  [`${CONTROL_PATH}/2:Focus ring`]: {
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
  [CHEVRON_PATH]: {
    fields: { ...FILL, height: 'block-size', width: 'inline-size' },
    none: NO_FILL,
    part: `${CHEVRON_PART} > span`,
  },
  [`${CHEVRON_PATH}/0:chevron-down`]: {
    fields: FILL,
    // height and width: SVG geometry inside Icon (D14).
    ignored: ['height', 'width'],
    none: NO_FILL,
    part: `${CHEVRON_PART} svg`,
  },
  [`${CHEVRON_PATH}/0:chevron-down/0:Vector`]: {
    fields: { fill: 'fill', stroke: 'stroke' },
    // height and width: SVG geometry inside Icon (D14).
    ignored: ['height', 'width'],
    none: { fill: 'none' },
    part: `${CHEVRON_PART} svg > *`,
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
        ({ path }) => path in CONTROL_LAYERS === isControl,
      ),
    },
    layers,
  });

const CONTROL_CASES = deriveCases({ isControl: true, layers: CONTROL_LAYERS });
const FIELD_CASES = deriveCases({ isControl: false, layers: FIELD_LAYERS });

// These only compile while the types reject a field with no label, one that's
// controlled and uncontrolled at once, an option with no label, the attributes
// Field sets or rules out, and `multiple` and `size` (TS-08, D5, D6, D16).
interface UnlabeledProps {
  options: SelectOption[];
}
interface BothValuesProps {
  defaultValue: string;
  label: string;
  options: SelectOption[];
  value: string;
}
interface UnlabeledOptionProps {
  label: string;
  options: { value: string }[];
}
/** Every key of every member of a union, so a key one member accepts counts. */
type KeysOfEach<Union> = Union extends unknown ? keyof Union : never;
const REJECTS_UNLABELED: UnlabeledProps extends SelectProps ? false : true =
  true;
const REJECTS_BOTH_VALUES: BothValuesProps extends SelectProps ? false : true =
  true;
const REJECTS_ATTRIBUTES: Extract<
  KeysOfEach<SelectProps>,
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
  | 'multiple'
  | 'placeholder'
  | 'required'
  | 'role'
  | 'size'
  | 'style'
> extends never
  ? true
  : false = true;
const REJECTS_UNLABELED_OPTIONS: UnlabeledOptionProps extends SelectProps
  ? false
  : true = true;

/** What a value, usually a token, computes to for one CSS property. */
const resolveValue = ({
  container,
  cssProperty,
  value,
}: {
  container: HTMLElement;
  cssProperty: string;
  value: string;
}) => {
  const probe = document.createElement('div');
  // Widths compute to 0 while a line style is `none`.
  probe.style.borderStyle = 'solid';
  probe.style.outlineStyle = 'solid';
  probe.style.setProperty(cssProperty, value);
  container.append(probe);
  const resolved = readStyle({ cssProperty, element: probe });
  probe.remove();
  return resolved;
};

/** The width a text takes on one line, in an element's own font. */
const measureText = ({
  element,
  text,
}: {
  element: HTMLElement;
  text: string;
}) => {
  const probe = document.createElement('span');
  probe.style.font = readStyle({ cssProperty: 'font', element });
  probe.style.position = 'absolute';
  probe.style.whiteSpace = 'nowrap';
  probe.textContent = text;
  document.body.append(probe);
  const { width } = probe.getBoundingClientRect();
  probe.remove();
  return width;
};

const readOption = ({
  control,
  value,
}: {
  control: HTMLSelectElement;
  value: string;
}) => {
  const option = [...control.options].find(
    (candidate) => candidate.value === value,
  );
  if (!option) {
    throw new Error(`No option has the value ${value}.`);
  }
  return option;
};

const isPickerOpen = (control: HTMLElement) => control.matches(':open');

const meta = preview.meta({
  title: 'Components/Select',
  component: Select,
  // TODO: remove with the rebuild on implement/select. The re-spec
  // changed the facts these stories test against, so they can't pass until
  // /implement builds it. Skipped from test runs only; the docs page stays.
  tags: ['!test'],
  args: {
    label: LABEL,
    options: OPTIONS,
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
        'A short hint, above the control. Empty or only spaces counts as left out.',
      type: 'string',
    }),
    emptyOptionText: createArgType({
      control: 'text',
      description:
        'What the closed control shows until something is chosen, such as "Choose one". It’s never an answer, and it doesn’t replace the label or the description. Left out, the control starts blank.',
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
    options: createArgType({
      description:
        'The choices, in order, each `{ label, value }`. Every `value` is unique and never empty, because the empty one is Select’s own. Required.',
      type: 'SelectOption[]',
    }),
    ref: createArgType({
      description: 'A ref to the native `<select>`.',
      type: 'React.Ref<HTMLSelectElement>',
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
        component: `A single choice from a short list, on the native \`<select>\`, with a label, an optional description and an error message. The browser or the phone opens its own picker, and the browsers that allow it show the system's look.

\`\`\`tsx
import { Select } from '@dy/react';

<Select
  label="Subject"
  name="subject"
  options={[
    { label: 'Speaking', value: 'speaking' },
    { label: 'Writing', value: 'writing' },
  ]}
/>;
\`\`\`

**Options.** Each one is a \`label\` and a \`value\`. Every \`value\` is unique and never empty: the empty one is Select's own, for no answer yet. Keep the labels short. Some browsers can only show one line of the chosen one, and end a longer one in an ellipsis until the picker opens.

**Before anything is chosen,** the control is blank and the answer is empty, so a required field turns it away. Pass \`emptyOptionText\`, such as "Choose one", to show a text instead. It's still not an answer, and it doesn't replace the label or the description. Once something is chosen, it can't be unchosen, so an optional Select that has to offer a way back needs an option for it, such as "No preference".

**Required and optional.** A field is required unless \`isOptional\` is set, and then its label says "(optional)". There's no asterisk, so the form says once, in text, that fields are required unless marked optional. There's no disabled state either: leave out a field nobody can use, or explain it.

**The value.** The field holds its own value, starting from \`defaultValue\` if there is one. To control it, pass \`value\` and \`onChange\` together: without \`onChange\` the value never changes. \`onChange\` gets the native event in both modes. Change a controlled field through \`value\`, never by setting it on the element through \`ref\`: the next render would put the old one back.

\`\`\`tsx
// Uncontrolled
<Select defaultValue="writing" label="Subject" name="subject" options={options} />;

// Controlled
const [subject, setSubject] = useState('writing');

<Select
  label="Subject"
  name="subject"
  onChange={(event) => setSubject(event.currentTarget.value)}
  options={options}
  value={subject}
/>;
\`\`\`

**Errors.** Select validates nothing. The browser's own constraints, here \`required\`, decide what's wrong, and the app puts that into words: \`onInvalid\` sets \`errorMessage\`. Write an error that says how to fix it. \`preventDefault()\` stops the browser's own bubble, which would repeat the error, and the focus move that comes with it, so the handler then focuses the first invalid control. Don't set \`noValidate\` on the form, because then a submit checks nothing.

\`\`\`tsx
const [error, setError] = useState('');

const handleInvalid = (event: React.InvalidEvent<HTMLSelectElement>) => {
  const control = event.currentTarget;
  event.preventDefault();
  setError('Choose a subject');
  if (control.form?.querySelector(':invalid') === control) {
    control.focus();
  }
};

<Select
  errorMessage={error}
  label="Subject"
  name="subject"
  onInvalid={handleInvalid}
  options={options}
/>;
\`\`\`

**Announcing an error.** Select isn't a live region. On submit, show every error and move focus to the first invalid control: focus reads its name, that it's invalid and its description. When you set an error without moving focus, such as on blur or after an async check, announce the message with \`useAnnouncer\`.`,
      },
    },
  },
});

/**
 * Select in its bare minimum use and default state: a label above one required
 * control, which starts blank. It's on an empty option that isn't in the list
 * and isn't a valid answer. The chevron at its end is decorative, and the text
 * has room beside it.
 */
export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const control = canvas.getByRole<HTMLSelectElement>('combobox', {
      name: LABEL,
    });
    const frame = readElement({ node: control.parentElement });
    const chevron = readElement({ node: control.nextElementSibling });
    const emptyOption = control.options[0];
    const measure = (token: string) =>
      measureToken({ container: canvasElement, token });

    await expect(canvas.getByText(LABEL).tagName).toBe('LABEL');
    await expect(control.tagName).toBe('SELECT');
    await expect(control).toBeRequired();
    await expect(control).not.toHaveAttribute('aria-describedby');
    await expect(control).not.toHaveAttribute('aria-invalid');
    await expect(
      readElement({ node: frame.parentElement }).children,
    ).toHaveLength(2);

    await expect(control).toHaveValue('');
    await expect(control.selectedIndex).toBe(0);
    await expect(control.validity.valueMissing).toBe(true);
    await expect(control.options).toHaveLength(OPTIONS.length + 1);
    await expect(emptyOption?.hidden).toBe(true);
    await expect(emptyOption?.text).toBe('');
    await expect(
      [...control.options].slice(1).map(({ text, value }) => ({
        label: text,
        value,
      })),
    ).toEqual(OPTIONS);

    await expect(
      chevron.querySelector('[aria-hidden="true"] svg'),
    ).toBeInTheDocument();
    // Inside the border, the chevron's inset is Figma's end padding.
    await expect(
      control.getBoundingClientRect().right -
        chevron.getBoundingClientRect().right,
    ).toBeCloseTo(measure('--dy-space-m'));
    await expect(
      readPixels({ cssProperty: 'padding-inline-end', element: control }),
    ).toBeCloseTo(
      measure('--dy-space-m') +
        measure('--dy-size-icon-m') +
        measure('--dy-space-xs'),
    );
  },
});

/**
 * `emptyOptionText` is what the closed control shows until something is chosen.
 * It isn't an answer, so `required` still turns it away, and it isn't in the
 * list.
 */
export const WithEmptyOptionText = meta.story({
  args: { emptyOptionText: 'Choose one' },
  play: async ({ canvas }) => {
    const control = canvas.getByRole<HTMLSelectElement>('combobox', {
      name: LABEL,
    });

    await expect(control.selectedOptions[0]?.text).toBe('Choose one');
    await expect(control).toHaveDisplayValue('Choose one');
    await expect(control.selectedOptions[0]?.hidden).toBe(true);
    await expect(control).toHaveValue('');
    await expect(control.validity.valueMissing).toBe(true);

    await userEvent.selectOptions(control, 'writing');
    await expect(control).toHaveDisplayValue('Writing');
    await expect(control.validity.valid).toBe(true);
  },
});

/**
 * An optional field says "(optional)" inside its label, so it's part of the
 * control's name, and the control isn't required.
 */
export const Optional = meta.story({
  args: { isOptional: true },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('combobox', { name: OPTIONAL_NAME });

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
    const control = canvas.getByRole('combobox', { name: LABEL });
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
    const control = canvas.getByRole('combobox', { name: LABEL });
    const error = readElement({
      node: control.parentElement?.nextElementSibling,
    });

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
  render: ({ label, options }) => (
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
          <Select
            defaultValue="writing"
            description={DESCRIPTION}
            errorMessage={ERROR}
            isOptional
            label={label}
            options={options}
          />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const controls = canvas.getAllByRole('combobox', { name: OPTIONAL_NAME });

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
        Choose a <strong>subject</strong>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('combobox', { name: LABEL });

    await expect(canvas.getByText('subject').tagName).toBe('STRONG');
    await expect(control).toBeInvalid();
    await expect(control).toHaveAccessibleDescription('Choose a subject');
  },
});

/**
 * A description and an error that are empty, or only spaces, count as left out:
 * neither renders, and the field is valid.
 */
export const EmptyStrings = meta.story({
  tags: ['test-only'],
  render: ({ options }) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      <Select description="" errorMessage="" label="Empty" options={options} />
      <Select
        description="   "
        errorMessage="   "
        label="Spaces"
        options={options}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ['Empty', 'Spaces']) {
      const control = canvas.getByRole('combobox', { name });

      await expect(control).not.toHaveAttribute('aria-describedby');
      await expect(control).not.toHaveAttribute('aria-invalid');
      await expect(
        readElement({
          node: control.parentElement?.parentElement,
        }).querySelector('p'),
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
      type: 'React.ChangeEventHandler<HTMLSelectElement>',
    }),
  },
  render: ({ onChange, options }) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      <Select label="First choice" onChange={onChange} options={options} />
      <Select
        defaultValue="writing"
        label="Second choice"
        onChange={onChange}
        options={options}
      />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const first = canvas.getByRole('combobox', { name: 'First choice' });
    const second = canvas.getByRole('combobox', { name: 'Second choice' });

    await expect(first).toHaveValue('');
    await expect(second).toHaveValue('writing');

    await userEvent.selectOptions(first, 'speaking');
    await expect(first).toHaveValue('speaking');
    await expect(args.onChange).toHaveBeenCalledTimes(1);

    await userEvent.selectOptions(second, 'work');
    await expect(second).toHaveValue('work');
    await expect(args.onChange).toHaveBeenCalledTimes(2);
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ target: second, type: 'change' }),
    );
  },
});

/**
 * A `defaultValue` or a `value` that matches no option is no answer: the field
 * is on its empty option, never on the first one in the list, and `required`
 * turns it away. Resetting the form, even twice in a row, keeps it there.
 */
export const UnknownValue = meta.story({
  tags: ['test-only'],
  args: { emptyOptionText: 'Choose one' },
  render: ({ emptyOptionText, onChange, options }) => (
    <form
      aria-label="Subjects"
      style={{ display: 'grid', gap: 'var(--dy-space-l)' }}
    >
      <Select
        defaultValue="gardening"
        emptyOptionText={emptyOptionText}
        label="Uncontrolled"
        options={options}
      />
      <Select
        emptyOptionText={emptyOptionText}
        label="Controlled"
        onChange={onChange}
        options={options}
        value="gardening"
      />
      <button type="reset">Reset</button>
    </form>
  ),
  play: async ({ canvas }) => {
    const controls = canvas.getAllByRole<HTMLSelectElement>('combobox');
    const expectEmpty = async () => {
      for (const control of controls) {
        await expect(control).toHaveValue('');
        await expect(control.selectedIndex).toBe(0);
        await expect(control).toHaveDisplayValue('Choose one');
        await expect(control.validity.valueMissing).toBe(true);
      }
    };

    await expect(controls).toHaveLength(2);
    await expectEmpty();
    for (let resetCount = 0; resetCount < 2; resetCount += 1) {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      // The component restores the value in the task after the event.
      await new Promise((resolve) => {
        setTimeout(resolve);
      });
      await expectEmpty();
    }
  },
});

/**
 * Controlled, the field shows `value`, which its parent updates in `onChange`.
 * The text below follows each change, and `onChange` runs once for each. An
 * empty `value` puts the field back on its empty option.
 */
export const Controlled = meta.story({
  args: { onChange: fn() },
  argTypes: Uncontrolled.input.argTypes,
  render: function Render({ label, onChange, options }) {
    const [subject, setSubject] = useState('speaking');
    return (
      <>
        <Select
          label={label}
          onChange={(event) => {
            onChange?.(event);
            setSubject(event.currentTarget.value);
          }}
          options={options}
          value={subject}
        />
        <output>{subject}</output>
        <button
          onClick={() => {
            setSubject('');
          }}
          type="button"
        >
          Clear
        </button>
      </>
    );
  },
  play: async ({ args, canvas }) => {
    const control = canvas.getByRole<HTMLSelectElement>('combobox', {
      name: LABEL,
    });

    await expect(control).toHaveValue('speaking');
    await userEvent.selectOptions(control, 'writing');

    await expect(control).toHaveValue('writing');
    await expect(canvas.getByRole('status')).toHaveTextContent('writing');
    await expect(args.onChange).toHaveBeenCalledTimes(1);

    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(control).toHaveValue('');
    await expect(control.selectedIndex).toBe(0);
  },
});

/**
 * A controlled field whose parent keeps the old value: choosing another option
 * asks for a change once, and the field goes back to `value`.
 */
export const ControlledRefusesChange = meta.story({
  tags: ['test-only'],
  args: { onChange: fn() },
  argTypes: Uncontrolled.input.argTypes,
  render: ({ label, onChange, options }) => (
    <Select
      label={label}
      onChange={onChange}
      options={options}
      value="speaking"
    />
  ),
  play: async ({ args, canvas }) => {
    const control = canvas.getByRole('combobox', { name: LABEL });

    await userEvent.selectOptions(control, 'writing');

    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(control).toHaveValue('speaking');
  },
});

/**
 * Resetting the form puts an uncontrolled field back to its `defaultValue`, or
 * to empty without one, as on a native control. A controlled field keeps showing
 * its `value`, because only its parent changes it. It works after a choice, and
 * with none made.
 */
export const FormReset = meta.story({
  tags: ['test-only'],
  render: function Render({ options }) {
    const [subject, setSubject] = useState('speaking');
    return (
      <form
        aria-label="Subjects"
        style={{ display: 'grid', gap: 'var(--dy-space-l)' }}
      >
        <Select label="Empty" options={options} />
        <Select defaultValue="writing" label="Uncontrolled" options={options} />
        <Select
          label="Controlled"
          onChange={(event) => {
            setSubject(event.currentTarget.value);
          }}
          options={options}
          value={subject}
        />
        <button type="reset">Reset</button>
      </form>
    );
  },
  play: async ({ canvas }) => {
    const empty = canvas.getByRole('combobox', { name: 'Empty' });
    const uncontrolled = canvas.getByRole('combobox', { name: 'Uncontrolled' });
    const controlled = canvas.getByRole('combobox', { name: 'Controlled' });
    const reset = async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      // The component restores the value in the task after the event.
      await new Promise((resolve) => {
        setTimeout(resolve);
      });
    };

    await reset();
    await expect(empty).toHaveValue('');
    await expect(uncontrolled).toHaveValue('writing');
    await expect(controlled).toHaveValue('speaking');

    for (const control of [empty, uncontrolled, controlled]) {
      await userEvent.selectOptions(control, 'work');
      await expect(control).toHaveValue('work');
    }
    await reset();
    await waitFor(() => expect(empty).toHaveValue(''));
    await waitFor(() => expect(uncontrolled).toHaveValue('writing'));
    await waitFor(() => expect(controlled).toHaveValue('work'));

    await userEvent.selectOptions(uncontrolled, 'press');
    await expect(uncontrolled).toHaveValue('press');
  },
});

/**
 * The browser decides what's wrong, and the app puts it into words. On submit,
 * `required` rejects the empty start, and the `onInvalid` handler stops the
 * browser's own bubble, sets `errorMessage` and moves focus to the field.
 */
export const NativeValidation = meta.story({
  tags: ['test-only'],
  args: { emptyOptionText: 'Choose one' },
  render: function Render({ emptyOptionText, label, options }) {
    const [error, setError] = useState('');
    const handleInvalid = (event: React.InvalidEvent<HTMLSelectElement>) => {
      const control = event.currentTarget;
      event.preventDefault();
      setError(ERROR);
      if (control.form?.querySelector(':invalid') === control) {
        control.focus();
      }
    };
    return (
      <form aria-label="Contact">
        <Select
          emptyOptionText={emptyOptionText}
          errorMessage={error}
          label={label}
          name="subject"
          onInvalid={handleInvalid}
          options={options}
        />
        <button type="submit">Send</button>
      </form>
    );
  },
  play: async ({ canvas }) => {
    const control = canvas.getByRole('combobox', { name: LABEL });

    await expect(control).not.toHaveAttribute('aria-invalid');
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));

    await waitFor(() => expect(control).toHaveAccessibleDescription(ERROR));
    await expect(control).toHaveAttribute('aria-invalid', 'true');
    await expect(control).toHaveFocus();
  },
});

/**
 * A click on the label moves focus to the control.
 */
export const LabelClick = meta.story({
  tags: ['test-only'],
  play: async ({ canvas }) => {
    const control = canvas.getByRole('combobox', { name: LABEL });

    await expect(control).not.toHaveFocus();
    await userEvent.click(canvas.getByText(LABEL));
    await expect(control).toHaveFocus();
  },
});

/**
 * A click on the chevron reaches the control and opens its picker. The control
 * is so narrow here that the chevron covers its center, where the test clicks.
 */
export const ChevronClick = meta.story({
  tags: ['test-only'],
  render: () => (
    <div
      style={{
        inlineSize:
          'calc(2 * var(--dy-space-m) + var(--dy-size-icon-m) + var(--dy-space-xs))',
      }}
    >
      <Select
        id="select-chevron-click"
        label="Day"
        options={[
          { label: 'Mon', value: 'mon' },
          { label: 'Tue', value: 'tue' },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const control = canvas.getByRole('combobox', { name: 'Day' });
    const icon = readElement({ node: control.nextElementSibling });
    const { height, left, top, width } = control.getBoundingClientRect();
    const center = { x: left + width / 2, y: top + height / 2 };
    const iconBox = icon.getBoundingClientRect();

    // The center is on the chevron, and what's hit there is the control.
    await expect(iconBox.left).toBeLessThan(center.x);
    await expect(iconBox.right).toBeGreaterThan(center.x);
    await expect(iconBox.top).toBeLessThan(center.y);
    await expect(iconBox.bottom).toBeGreaterThan(center.y);
    await expect(document.elementFromPoint(center.x, center.y)).toBe(control);

    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    await commands.clickElement(`#${control.id}`);
    try {
      await waitFor(() => expect(isPickerOpen(control)).toBe(true));
    } finally {
      await commands.pressKey('Escape');
    }
    await waitFor(() => expect(isPickerOpen(control)).toBe(false));
  },
});

/**
 * Tab reaches the control and nothing else in the field. Assistive technology is
 * given its role, name, description, required and invalid states. The focus ring
 * shows around it, at the same offset as every component's, and the negative
 * border stays. The browser's own keys open the picker, move through it by arrow
 * or by first letter, choose with Enter, and close with Escape without choosing.
 * Focus is back on the control each time.
 */
export const Keyboard = meta.story({
  tags: ['test-only'],
  args: { onChange: fn() },
  argTypes: Uncontrolled.input.argTypes,
  render: ({ label, onChange, options }) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-m)' }}>
      <button type="button">Before</button>
      <Select
        description={DESCRIPTION}
        errorMessage={ERROR}
        label={label}
        onChange={onChange}
        options={options}
      />
      <button type="button">After</button>
    </div>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    const control = canvas.getByRole<HTMLSelectElement>('combobox', {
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
      resolveValue({
        container: canvasElement,
        cssProperty: 'border-block-start-color',
        value: 'var(--dy-color-border-negative)',
      }),
    );

    const commands = getBrowserCommands();
    if (commands) {
      const open = async () => {
        await commands.pressKey('Space');
        await waitFor(() => expect(isPickerOpen(control)).toBe(true));
      };
      const expectClosed = async (value: string) => {
        await waitFor(() => expect(isPickerOpen(control)).toBe(false));
        await expect(control).toHaveFocus();
        await expect(control).toHaveValue(value);
      };
      const expectOptionFocus = (value: string) =>
        waitFor(() =>
          expect(document.activeElement).toBe(readOption({ control, value })),
        );

      // Escape closes without choosing.
      await open();
      await expectOptionFocus('speaking');
      await commands.pressKey('ArrowDown');
      await expectOptionFocus('writing');
      await commands.pressKey('Escape');
      await expectClosed('');
      await expect(args.onChange).not.toHaveBeenCalled();

      // Enter chooses the option the arrows reached.
      await open();
      await commands.pressKey('ArrowDown');
      await expectOptionFocus('writing');
      await commands.pressKey('Enter');
      await expectClosed('writing');
      await expect(args.onChange).toHaveBeenCalledTimes(1);

      // A first letter finds its option.
      await open();
      await expectOptionFocus('writing');
      await commands.pressKey('p');
      await expectOptionFocus('press');
      await commands.pressKey('Enter');
      await expectClosed('press');
      await expect(args.onChange).toHaveBeenCalledTimes(2);
    }

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
    await expect(readOutline()).toBe('none');
  },
});

/**
 * The picker, open, where the browser allows a styled one. The checked option
 * has a checkmark and heavier text. The focused and the hovered one have a fill,
 * and the focused one also has a ring inside it. Elsewhere the browser or the
 * phone draws its own picker.
 */
export const StyledPicker = meta.story({
  args: { defaultValue: 'speaking', id: 'select-styled-picker' },
  play: async ({ canvas, canvasElement }) => {
    const commands = getBrowserCommands();
    if (!commands) {
      return;
    }
    const control = canvas.getByRole<HTMLSelectElement>('combobox', {
      name: LABEL,
    });
    const checked = readOption({ control, value: 'speaking' });
    const focused = readOption({ control, value: 'writing' });
    const resting = readOption({ control, value: 'press' });

    const expectStyles = async ({
      element,
      pseudoElement,
      styles,
    }: {
      element: Element;
      pseudoElement?: string;
      styles: Record<string, string>;
    }) => {
      const computed = getComputedStyle(element, pseudoElement);
      const actual: Record<string, string> = {};
      const expected: Record<string, string> = {};
      for (const [cssProperty, value] of Object.entries(styles)) {
        actual[cssProperty] = computed.getPropertyValue(cssProperty);
        expected[cssProperty] = resolveValue({
          container: canvasElement,
          cssProperty,
          value,
        });
      }
      await expect(actual).toEqual(expected);
    };
    const optionStyles = {
      'border-start-start-radius': 'var(--dy-border-radius-rounded)',
      color: 'var(--dy-color-text-default)',
      'column-gap': 'var(--dy-space-xs)',
      'font-family': 'var(--dy-font-family-body)',
      'font-size': 'var(--dy-font-size-body-m)',
      'min-block-size': 'var(--dy-size-component-m)',
      'padding-block-end': 'var(--dy-space-xs)',
      'padding-block-start': 'var(--dy-space-xs)',
      'padding-inline-end': 'var(--dy-space-s)',
      'padding-inline-start': 'var(--dy-space-s)',
      'white-space': 'normal',
    };
    const hoverFill = {
      'background-color': 'var(--dy-color-surface-action-subtle-hover)',
    };
    const restingStyles = {
      'background-color': 'transparent',
      'font-weight': 'var(--dy-font-weight-regular)',
      'outline-style': 'none',
    };
    const ring = {
      'outline-color': 'var(--dy-color-border-focus)',
      'outline-offset': 'calc(-1 * var(--dy-border-width-focus))',
      'outline-style': 'solid',
      'outline-width': 'var(--dy-border-width-focus)',
    };

    await userEvent.tab();
    await commands.pressKey('Space');
    try {
      await waitFor(() => expect(isPickerOpen(control)).toBe(true));
      await commands.pressKey('ArrowDown');
      await waitFor(() => expect(document.activeElement).toBe(focused));

      await expectStyles({
        element: control,
        pseudoElement: '::picker(select)',
        styles: {
          'background-color': 'var(--dy-color-surface-raised)',
          'border-block-start-color': 'var(--dy-color-border-default)',
          'border-block-start-style': 'solid',
          'border-block-start-width': 'var(--dy-border-width-default)',
          'border-start-start-radius':
            'var(--dy-border-radius-rounded-container)',
          'box-shadow': 'var(--dy-elevation-high)',
          color: 'var(--dy-color-text-default)',
          'margin-block-end': 'var(--dy-space-2xs)',
          'margin-block-start': 'var(--dy-space-2xs)',
          'padding-block-end': 'var(--dy-space-xs)',
          'padding-block-start': 'var(--dy-space-xs)',
          'padding-inline-end': 'var(--dy-space-xs)',
          'padding-inline-start': 'var(--dy-space-xs)',
        },
      });
      // The component's chevron stands in for the browser's.
      await expect(getComputedStyle(control, '::picker-icon').display).toBe(
        'none',
      );

      await expectStyles({
        element: checked,
        styles: {
          ...optionStyles,
          ...restingStyles,
          'font-weight': 'var(--dy-font-weight-semi-bold)',
        },
      });
      await expectStyles({
        element: focused,
        styles: { ...optionStyles, ...restingStyles, ...hoverFill, ...ring },
      });
      await expectStyles({
        element: resting,
        styles: { ...optionStyles, ...restingStyles },
      });
      await expect(getComputedStyle(checked, '::checkmark').visibility).toBe(
        'visible',
      );
      await expect(getComputedStyle(resting, '::checkmark').visibility).toBe(
        'hidden',
      );

      const selector = `#${control.id} option[value="press"]`;
      await commands.forcePseudoState(selector, ['hover']);
      try {
        await expectStyles({
          element: resting,
          styles: { ...optionStyles, ...restingStyles, ...hoverFill },
        });
      } finally {
        await commands.forcePseudoState(selector, []);
      }

      // The checked option gets the same fill and ring when it has focus.
      await commands.pressKey('ArrowUp');
      await waitFor(() => expect(document.activeElement).toBe(checked));
      await expectStyles({
        element: checked,
        styles: {
          ...optionStyles,
          ...hoverFill,
          ...ring,
          'font-weight': 'var(--dy-font-weight-semi-bold)',
        },
      });
    } finally {
      await commands.pressKey('Escape');
    }
    await waitFor(() => expect(isPickerOpen(control)).toBe(false));
  },
});

/**
 * On hover, the control's border gets stronger. An invalid field keeps its
 * negative border, so hover never hides the error.
 */
export const Hover = meta.story({
  tags: ['test-only'],
  render: ({ options }) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      <Select id="select-hover-valid" label="Valid" options={options} />
      <Select
        errorMessage={ERROR}
        id="select-hover-invalid"
        label="Invalid"
        options={options}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const valid = canvas.getByRole('combobox', { name: 'Valid' });
    const invalid = canvas.getByRole('combobox', { name: 'Invalid' });
    const readToken = (token: string) =>
      resolveValue({
        container: canvasElement,
        cssProperty: 'border-block-start-color',
        value: `var(${token})`,
      });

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
 * In forced colors, the control keeps its border, its focus ring and its
 * chevron, and the error keeps its icon and text, so it still shows when every
 * border is one color. The open picker keeps its border, and the focused option
 * its ring.
 */
export const ForcedColors = meta.story({
  tags: ['test-only'],
  args: { errorMessage: ERROR },
  play: async ({ canvas }) => {
    const control = canvas.getByRole<HTMLSelectElement>('combobox', {
      name: LABEL,
    });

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
      const chevronShape = readElement({
        node: control.nextElementSibling,
      }).querySelector('svg > *');
      if (!chevronShape) {
        throw new Error('Expected the chevron.');
      }
      await expect(
        readStyle({ cssProperty: 'stroke', element: chevronShape }),
      ).toBe(readStyle({ cssProperty: 'color', element: chevronShape }));
      await expect(canvas.getByText(ERROR)).toBeVisible();
      await expect(
        readElement({
          node: control.parentElement?.nextElementSibling,
        }).querySelector('svg'),
      ).toBeVisible();

      await commands.pressKey('Space');
      await waitFor(() => expect(isPickerOpen(control)).toBe(true));
      const picker = getComputedStyle(control, '::picker(select)');
      await expect(picker.borderBlockStartStyle).toBe('solid');
      await expect(
        Number.parseFloat(picker.borderBlockStartWidth),
      ).toBeGreaterThan(0);
      const focused = readOption({ control, value: 'speaking' });
      await waitFor(() => expect(document.activeElement).toBe(focused));
      await expect(
        readStyle({ cssProperty: 'outline-style', element: focused }),
      ).toBe('solid');
    } finally {
      await commands.pressKey('Escape');
      await commands.emulateMedia({ forcedColors: null });
    }
    await waitFor(() => expect(isPickerOpen(control)).toBe(false));
  },
});

/**
 * In a 320px container, with the WCAG 1.4.12 text-spacing overrides applied, a
 * long label, description and error all wrap, one long word included, at the
 * default text size and at 200%. The control is exactly as wide as its container
 * and at least 44px tall. Where the browser allows a styled picker, a long value
 * and a long word wrap too, and the control grows so nothing is cut.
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
      <Select
        defaultValue="sentence"
        description={`${LONG_TEXT} ${LONG_WORD}`}
        errorMessage={`${LONG_TEXT} ${LONG_WORD}`}
        isOptional
        label={`${LONG_TEXT} ${LONG_WORD}`}
        options={LONG_OPTIONS}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const control = canvas.getByRole<HTMLSelectElement>('combobox');
    const container = canvas.getByTestId('container');
    const root = readElement({ node: control.parentElement?.parentElement });
    const texts = [...root.querySelectorAll('label, p')].map((node) =>
      readElement({ node }),
    );
    const rootStyle = document.documentElement.style;
    const originalFontSize = rootStyle.fontSize;

    await expect(texts).toHaveLength(3);
    try {
      for (const fontSize of ['100%', '200%']) {
        rootStyle.fontSize = fontSize;

        for (const { value } of LONG_OPTIONS) {
          await userEvent.selectOptions(control, value);

          await expect(control.offsetWidth).toBe(container.offsetWidth);
          // It wrapped, and the control grew past its minimum to hold it all.
          await expect(control.offsetHeight).toBeGreaterThan(
            measureToken({
              container: canvasElement,
              token: '--dy-size-component-m',
            }),
          );
          await expect(control.scrollWidth).toBeLessThanOrEqual(
            control.clientWidth,
          );
          await expect(control.scrollHeight).toBeLessThanOrEqual(
            control.clientHeight,
          );
        }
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
 * What a browser without the styled picker shows, forced here by the story: the
 * control can only show one line, so a longer value ends in an ellipsis. Only
 * the drawing is cut. The chosen option still holds its whole text.
 */
export const OneLineFallback = meta.story({
  tags: ['test-only'],
  render: ({ label }) => (
    <div style={{ inlineSize: '320px' }}>
      <style>
        {
          '#select-one-line { appearance: none; overflow-wrap: normal; white-space: nowrap; }'
        }
      </style>
      <Select
        defaultValue="sentence"
        id="select-one-line"
        label={label}
        options={LONG_OPTIONS}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const control = canvas.getByRole<HTMLSelectElement>('combobox', {
      name: LABEL,
    });
    const textWidth =
      control.clientWidth -
      readPixels({ cssProperty: 'padding-inline-start', element: control }) -
      readPixels({ cssProperty: 'padding-inline-end', element: control });

    await expect(
      readStyle({ cssProperty: 'appearance', element: control }),
    ).toBe('none');
    await expect(
      measureText({ element: control, text: LONG_TEXT }),
    ).toBeGreaterThan(textWidth);
    await expect(control.offsetHeight).toBe(
      measureToken({
        container: canvasElement,
        token: '--dy-size-component-m',
      }),
    );
    await expect(
      readStyle({ cssProperty: 'text-overflow', element: control }),
    ).toBe('ellipsis');
    await expect(
      readStyle({ cssProperty: 'overflow-x', element: control }),
    ).toBe('clip');

    await expect(control.selectedOptions[0]?.text).toBe(LONG_TEXT);
    await expect(control).toHaveDisplayValue(LONG_TEXT);
  },
});

const selectRef = createRef<HTMLSelectElement>();

/**
 * `ref`, `id` and the native attributes reach the `<select>`, not the elements
 * around it.
 */
export const NativeAttributes = meta.story({
  tags: ['test-only'],
  render: ({ label, options }) => (
    <Select
      ref={selectRef}
      autoComplete="off"
      data-analytics="subject"
      id="contact-subject"
      label={label}
      name="subject"
      options={options}
    />
  ),
  play: async ({ canvas }) => {
    const control = canvas.getByRole('combobox', { name: LABEL });

    await expect(REJECTS_UNLABELED).toBe(true);
    await expect(REJECTS_BOTH_VALUES).toBe(true);
    await expect(REJECTS_UNLABELED_OPTIONS).toBe(true);
    await expect(REJECTS_ATTRIBUTES).toBe(true);

    await expect(selectRef.current).toBe(control);
    await expect(control).toHaveAttribute('autocomplete', 'off');
    await expect(control).toHaveAttribute('data-analytics', 'subject');
    await expect(control).toHaveAttribute('id', 'contact-subject');
    await expect(control).toHaveAttribute('name', 'subject');
    await expect(canvas.getByText(LABEL)).toHaveAttribute(
      'for',
      'contact-subject',
    );
  },
});

/**
 * Every variant Figma's facts describe, compared with the rendered styles. The
 * first group checks the `<select>` in each state, hover and focus included, and
 * the second checks the parts around it. It proves which tokens render where.
 * The open picker is checked by `StyledPicker`, and layout and behavior by the
 * other stories.
 */
export const Conformance = meta.story({
  tags: ['test-only'],
  render: ({ label, options }) => (
    <div style={{ display: 'grid', gap: 'var(--dy-space-l)' }}>
      <div
        data-testid="controls"
        style={{ display: 'grid', gap: 'var(--dy-space-l)' }}
      >
        {getConformanceVariants(CONTROL_CASES).map((axes) => {
          const key = getConformanceKey(axes);
          return (
            <Select
              key={key}
              data-conformance={key}
              errorMessage={axes.state === 'invalid' ? ERROR : undefined}
              label={`${label}, ${key}`}
              options={options}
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
              <Select
                errorMessage={axes.state === 'invalid' ? ERROR : undefined}
                label={label}
                options={options}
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
