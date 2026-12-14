import type { BadgeProps } from './Badge.types';
import { getBadgeProps } from './getBadgeProps';

/**
 * A short static label on a filled pill, such as an article's topic or an
 * item's status. Use one or two words in sentence case, and keep the `neutral`
 * intent unless the label really is a status.
 *
 * Color never carries the status alone, so the words have to say it:
 * "Cancelled", not a red "Event". Badge isn't a control: use Anchor for
 * anything that navigates and Button for anything that acts. Render a group of
 * badges as a list.
 *
 * @example
 * <Badge intent="negative">Cancelled</Badge>
 */
export const Badge = function Badge({
  ref: externalRef,
  children,
  intent = 'neutral',
  ...htmlAttributes
}: BadgeProps) {
  const { rootProps } = getBadgeProps({ htmlAttributes, intent });

  return (
    <span ref={externalRef} {...rootProps}>
      {children}
    </span>
  );
};
