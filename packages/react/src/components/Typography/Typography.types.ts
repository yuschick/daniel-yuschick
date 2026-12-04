import type {
  SanitizedHTMLAttributes,
  WithChildren,
} from '@package-internal/types/type-helpers';
import type { Intent, Size } from '@package-types/common';

/**
 * The elements a Typography renders, chosen for their meaning and never for
 * their look.
 */
export const TYPOGRAPHY_ELEMENTS = [
  'p',
  'span',
  'dt',
  'dd',
  'figcaption',
  'time',
  'strong',
  'em',
] as const satisfies readonly (keyof HTMLElementTagNameMap)[];
export type TypographyElement = Extract<
  keyof HTMLElementTagNameMap,
  (typeof TYPOGRAPHY_ELEMENTS)[number]
>;

/** The weights of body text, in Figma's order. */
export const TYPOGRAPHY_WEIGHTS = ['default', 'strong', 'light'] as const;
export type TypographyWeight = (typeof TYPOGRAPHY_WEIGHTS)[number];

/** The casings of body text. Uppercase always brings its loose letter spacing. */
export const TYPOGRAPHY_CASINGS = ['default', 'uppercase'] as const;
export type TypographyCasing = (typeof TYPOGRAPHY_CASINGS)[number];

interface TypographyOwnProps {
  /**
   * `uppercase` uppercases the text with CSS and spaces it out; write the text
   * in its natural case. For short labels only, never running text.
   */
  casing?: TypographyCasing;
  /**
   * The text color. `brand` and `highlight` aren't for overlay or brand
   * surfaces.
   */
  intent?: Extract<
    Intent,
    'neutral' | 'subtle' | 'strong' | 'brand' | 'highlight'
  >;
  ref?: React.Ref<HTMLElement>;
  /** The step on the body type scale. */
  size?: Size;
  /**
   * The visual weight; it adds no meaning, so use `as="strong"` for importance.
   * Light suits `l` and `xl` intros.
   */
  weight?: TypographyWeight;
}

type TypographyElementProps =
  | {
      /** The element to render, chosen for its meaning. */
      as?: Exclude<TypographyElement, 'time'>;
      dateTime?: never;
    }
  | {
      as: 'time';
      /** The machine-readable date or time, required on a `<time>` (D7). */
      dateTime: string;
    };

export type TypographyProps = WithChildren<
  SanitizedHTMLAttributes<
    React.HTMLAttributes<HTMLElement>,
    'children' | 'dangerouslySetInnerHTML'
  >
> &
  TypographyOwnProps &
  TypographyElementProps;

type TypographyAttributes = SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLElement>,
  'children' | 'dangerouslySetInnerHTML'
>;

/** The props every element in `TYPOGRAPHY_ELEMENTS` accepts. */
export type TypographyRootProps = React.HTMLAttributes<HTMLElement> &
  Pick<React.TimeHTMLAttributes<HTMLTimeElement>, 'dateTime'>;

export interface GetTypographyPropsOptions {
  casing: NonNullable<TypographyProps['casing']>;
  dateTime: string | undefined;
  htmlAttributes: TypographyAttributes;
  intent: NonNullable<TypographyProps['intent']>;
  size: NonNullable<TypographyProps['size']>;
  weight: NonNullable<TypographyProps['weight']>;
}

export interface GetTypographyPropsReturn {
  // The ref stays in the component: a plain function that's handed one could read it during render.
  rootProps: TypographyRootProps;
}
