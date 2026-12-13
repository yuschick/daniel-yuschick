import { Link, linkIcon } from '@portfolio-patterns/Link';

import { Anchor } from '@dy/react';

import styles from './ContactCall.module.css';
import type { ContactCallProps } from './ContactCall.types';

/** The "Rather call?" aside's one action, under PageAside's header (contact, ContactCall). */
export const ContactCall = function ContactCall({
  action: { href, label },
}: ContactCallProps) {
  return (
    <div className={styles['contact-call']}>
      <Anchor
        as={Link}
        href={href}
        iconTrailing={linkIcon({ href })}
        intent="strong"
        size="m"
        variant="outlined"
      >
        {label}
      </Anchor>
    </div>
  );
};
