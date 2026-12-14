import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';
import type { Intent } from '@package-types/common';

export interface BadgeProps extends SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLSpanElement>,
  | keyof React.DOMAttributes<HTMLSpanElement>
  | 'aria-label'
  | 'aria-labelledby'
  | 'role'
  | 'tabIndex'
> {
  /** The label: one or two words in sentence case, such as "Design systems". */
  children: string;
  /**
   * The label's meaning. Keep `neutral` unless it really is a status, and let
   * the words say the status too: color never carries it alone.
   */
  intent?: Extract<
    Intent,
    'neutral' | 'notice' | 'attention' | 'positive' | 'negative'
  >;
  ref?: React.Ref<HTMLSpanElement>;
}

type BadgeOwnProps = 'children' | 'intent' | 'ref';

export interface GetBadgePropsOptions {
  htmlAttributes: Omit<BadgeProps, BadgeOwnProps>;
  intent: NonNullable<BadgeProps['intent']>;
}

export interface GetBadgePropsReturn {
  // The ref stays in the component: a plain function that's handed one could read it during render.
  rootProps: React.ComponentPropsWithoutRef<'span'>;
}
