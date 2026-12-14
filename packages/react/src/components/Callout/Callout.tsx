import { Icon } from '../Icon';
import styles from './Callout.module.css';
import type { CalloutProps } from './Callout.types';
import { getCalloutProps } from './getCalloutProps';

/**
 * A message set apart from the text around it: an article update, a note or the
 * result of an action. Keep it to a short title and a sentence or two.
 *
 * The color and the icon reach nobody who can't see them, so the text has to
 * say what kind of message it is: "Your message didn’t send", not "Problem".
 *
 * Callout isn't a live region. Whatever renders one after an action announces
 * it with `useAnnouncer`, or moves focus to it with `ref`, `role="group"`,
 * `aria-labelledby` and `tabIndex={-1}`.
 *
 * @example
 * <Callout intent="positive">
 *   <Typography weight="strong">Your message made it</Typography>
 *   <Typography>I’ll reply within two working days.</Typography>
 * </Callout>
 */
export const Callout = function Callout({
  ref: externalRef,
  children,
  intent = 'notice',
  ...htmlAttributes
}: CalloutProps) {
  const { icon, rootProps } = getCalloutProps({ htmlAttributes, intent });

  return (
    <div ref={externalRef} {...rootProps}>
      <div aria-hidden="true" className={styles.panel} />
      <div aria-hidden="true" className={styles.icon}>
        <Icon icon={icon} size="xl" />
      </div>
      <div className={styles.content}>{children}</div>
    </div>
  );
};
