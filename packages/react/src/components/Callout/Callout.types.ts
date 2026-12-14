import type { SanitizedHTMLAttributes } from '@package-internal/types/type-helpers';
import type { Intent } from '@package-types/common';

import type { IconComponent } from '../Icon';

export interface CalloutProps extends SanitizedHTMLAttributes<
  React.HTMLAttributes<HTMLDivElement>,
  | 'aria-atomic'
  | 'aria-busy'
  | 'aria-live'
  | 'aria-relevant'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'role'
  | 'tabIndex'
> {
  /** The message: a short title and a sentence or two, as Typography, Heading and inline Anchors. */
  children: React.ReactNode;
  /**
   * What kind of message it is, which sets the colors and the icon. Neither
   * reaches everyone, so the text has to say it too: "Your message didn’t
   * send", not "Problem".
   */
  intent?: Extract<Intent, 'notice' | 'attention' | 'positive' | 'negative'>;
  ref?: React.Ref<HTMLDivElement>;
  /**
   * Only for moving focus to the Callout, with `aria-labelledby`,
   * `tabIndex={-1}` and `ref`. It's what lets the Callout have a name. It has no
   * default: left out, the Callout is a plain `<div>` (D8).
   */
  role?: 'group';
  /**
   * Only for moving focus to the Callout, which is never a tab stop. It has no
   * default: left out, the Callout can't be focused (D8).
   */
  tabIndex?: -1;
}

type CalloutOwnProps = 'children' | 'intent' | 'ref';

export interface GetCalloutPropsOptions {
  htmlAttributes: Omit<CalloutProps, CalloutOwnProps>;
  intent: NonNullable<CalloutProps['intent']>;
}

export interface GetCalloutPropsReturn {
  icon: IconComponent;
  // The ref stays in the component: a plain function that's handed one could read it during render.
  rootProps: React.ComponentPropsWithoutRef<'div'>;
}
