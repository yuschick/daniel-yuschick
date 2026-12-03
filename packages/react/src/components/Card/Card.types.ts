import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';

/**
 * The native attributes every Card part accepts. A part has no role, so it
 * can't be named, given a role or made a focus stop (D2, D20), and `className`
 * and `style` are removed so a card can't be restyled off its tokens (D12).
 */
type CardHTMLAttributes = SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLDivElement>,
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-roledescription'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'tabIndex'
>;

/**
 * How Card.Media fits its media child into its 16 / 9 frame. Named after the
 * CSS property, so it doesn't clash with the registry's `Fit` (D9).
 * @default 'cover'
 */
export const CARD_MEDIA_OBJECT_FITS = [
  'cover',
  'contain',
] as const satisfies readonly NonNullable<React.CSSProperties['objectFit']>[];
export type CardMediaObjectFit = (typeof CARD_MEDIA_OBJECT_FITS)[number];

export interface CardMediaProps extends CardHTMLAttributes {
  /** The media: one `<img>`, `<picture>` or `<video>`. Its `alt`, captions and controls are the consumer's. */
  children: React.ReactNode;
  /** How the media fills the 16 / 9 frame: `cover` crops it, `contain` shows all of it on the card's surface. */
  objectFit?: CardMediaObjectFit;
  ref?: React.Ref<HTMLDivElement>;
}

export interface CardTitleProps extends CardHTMLAttributes {
  /** The eyebrow, heading and subtitle, in a Stack when there are several. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
}

export interface CardContentProps extends CardHTMLAttributes {
  /** The card's body. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
}

export interface CardActionsProps extends CardHTMLAttributes {
  /** The card's links and buttons. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
}

export interface CardProps extends CardHTMLAttributes {
  /** The parts, in this order: an optional `Card.Media`, then `Card.Title`, `Card.Content` and `Card.Actions`. */
  children: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
}

/** The parts that share one shape: a block in its grid area, holding its children. */
export type CardPart = 'title' | 'content' | 'actions';

type CardPartOwnProps = 'children' | 'ref';

export interface GetCardPropsOptions {
  /** The children to validate: Card renders them as they are. */
  children: React.ReactNode;
  htmlAttributes: Omit<CardProps, CardPartOwnProps>;
}

export interface GetCardPropsReturn {
  // The ref stays in the component: a plain function that's handed one could read it during render.
  rootProps: React.ComponentPropsWithoutRef<'div'>;
}

export interface GetCardMediaPropsOptions {
  htmlAttributes: Omit<CardMediaProps, CardPartOwnProps | 'objectFit'>;
  objectFit: CardMediaObjectFit;
}

export interface GetCardMediaPropsReturn {
  // The ref stays in the component: a plain function that's handed one could read it during render.
  rootProps: React.ComponentPropsWithoutRef<'div'>;
}

export interface GetCardPartPropsOptions {
  htmlAttributes: Omit<
    CardTitleProps | CardContentProps | CardActionsProps,
    CardPartOwnProps
  >;
  part: CardPart;
}

export interface GetCardPartPropsReturn {
  // The ref stays in the component: a plain function that's handed one could read it during render.
  rootProps: React.ComponentPropsWithoutRef<'div'>;
}
